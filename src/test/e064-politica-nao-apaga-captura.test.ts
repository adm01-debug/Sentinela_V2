import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

const calls: { op: string; table?: string; payload?: unknown; id?: string }[] = [];
let rows: Record<string, unknown>[] = [];

const makeQuery = (op: string) => {
  const q: Record<string, unknown> = {};
  let lastId: string | undefined;
  q.select = () => q;
  q.order = () => q;
  q.eq = (_col: string, val: string) => {
    lastId = val;
    return q;
  };
  q.maybeSingle = async () => ({ data: rows.find((r) => r.id === lastId) ?? null, error: null });
  q.insert = (p: unknown) => {
    calls.push({ op: "insert", payload: p });
    return q;
  };
  q.update = (p: unknown) => {
    calls.push({ op: "update", payload: p });
    return q;
  };
  Object.defineProperty(q, "then", {
    value: (resolve: (v: unknown) => void) => {
      resolve(op === "select" ? { data: rows, error: null } : { data: null, error: null });
    },
  });
  return q;
};

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: makeQuery("select").select, insert: makeQuery("insert").insert, update: makeQuery("update").update }) },
}));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("react-router-dom", async (orig) => ({
  ...(await orig<typeof import("react-router-dom")>()),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
}));

import { useMonitoringPoliciesPage, SYSTEM_SETTING_KEYS, isSystemSettingKey } from "@/hooks/useMonitoringPoliciesPage";

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }, children);

describe("E064 politica nao apaga captura", () => {
  beforeEach(() => {
    calls.length = 0;
    rows = [
      { id: "s1", setting_key: "screen_capture", description: "captura", setting_value: { enabled: false, blur_sensitive: true }, created_at: "2026-01-01T00:00:00Z" },
      { id: "p1", setting_key: "Comercial", description: "Jornada", setting_value: { screenshot_interval: 300, is_active: true }, created_at: "2026-01-01T00:00:00Z" },
    ];
  });

  it("nao lista chave do sistema como politica", async () => {
    const { result } = renderHook(() => useMonitoringPoliciesPage(), { wrapper });
    await waitFor(() => expect(result.current.policies.length).toBe(1));
    expect(result.current.policies.map((p) => p.name)).toEqual(["Comercial"]);
    expect(SYSTEM_SETTING_KEYS).toContain("screen_capture");
    expect(isSystemSettingKey("screen_capture")).toBe(true);
  });

  it("update mescla setting_value e preserva chaves desconhecidas", async () => {
    rows[1].setting_value = { screenshot_interval: 300, is_active: true, blur_sensitive: true, enabled: false };
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const w = ({ children }: { children: React.ReactNode }) => React.createElement(QueryClientProvider, { client }, children);
    const { result } = renderHook(() => useMonitoringPoliciesPage(), { wrapper: w });
    await waitFor(() => expect(result.current.policies.length).toBe(1));
    act(() => result.current.handleOpenEdit(result.current.policies[0]));
    act(() => result.current.handleSubmit());
    await waitFor(() => expect(calls.some((c) => c.op === "update")).toBe(true));
    const upd = calls.find((c) => c.op === "update")!.payload as { setting_value: Record<string, unknown> };
    expect(upd.setting_value).toMatchObject({ blur_sensitive: true, enabled: false, screenshot_interval: 300 });
  });

  it("recusa criar politica com nome de chave do sistema", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
    const w = ({ children }: { children: React.ReactNode }) => React.createElement(QueryClientProvider, { client }, children);
    const { result } = renderHook(() => useMonitoringPoliciesPage(), { wrapper: w });
    await waitFor(() => expect(result.current.policies.length).toBe(1));
    act(() => result.current.setFormData({ ...result.current.formData, name: "screen_capture" }));
    act(() => result.current.handleSubmit());
    await waitFor(() => expect(result.current.isCreating || client.getMutationCache().getAll().length > 0).toBe(true));
    await waitFor(() => expect(client.getMutationCache().getAll()[0]?.state.status).toBe("error"));
    expect(calls.some((c) => c.op === "insert")).toBe(false);
  });
});
