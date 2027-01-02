import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";

const toast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/integrations/supabase/client", () => ({
  get supabase() {
    return mockSupabase;
  },
}));

type Row = {
  id: string;
  setting_key: string;
  description?: string;
  setting_value: Record<string, unknown>;
};
let rows: Row[] = [];
let lastUpdate: { payload: unknown; id: string } | null = null;
let lastInsert: unknown = null;

const table = {
  select: () => table,
  // E014 (main): a leitura filtra .in("setting_key", [screen_capture, keystroke_monitoring])
  // antes do .order(). O mock devolve as linhas e o hook aplica o filtro E064.
  in: () => table,
  order: async () => ({ data: rows, error: null }),
  eq: (col: string, val: string) => {
    if (col !== "id") return table;
    const found = rows.find((r) => r.id === val) ?? null;
    return {
      maybeSingle: async () => ({
        data: found ? { setting_value: found.setting_value } : null,
        error: null,
      }),
    };
  },
  insert: async (payload: unknown) => {
    lastInsert = payload;
    return { error: null };
  },
  update: (payload: unknown) => ({
    eq: async (_col: string, id: string) => {
      lastUpdate = { payload, id };
      return { error: null };
    },
  }),
};
const mockSupabase = { from: () => table };

import { useMonitoringPoliciesPage } from "@/hooks/useMonitoringPoliciesPage";

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter>{children}</MemoryRouter>
  </QueryClientProvider>
);

beforeEach(() => {
  rows = [];
  lastUpdate = null;
  lastInsert = null;
  toast.mockClear();
});

describe("useMonitoringPoliciesPage ? chaves do sistema", () => {
  it("nao lista chaves do sistema como politicas", async () => {
    rows = [
      {
        id: "s1",
        setting_key: "screen_capture",
        setting_value: { enabled: true, blur_sensitive: true, interval_minutes: 5 },
      },
      { id: "s2", setting_key: "mfa_required", setting_value: { enabled: true } },
      { id: "s3", setting_key: "keystroke_monitoring", setting_value: { enabled: true } },
      { id: "p1", setting_key: "Comercial", setting_value: { screenshot_interval: 120 } },
    ];
    const { result } = renderHook(() => useMonitoringPoliciesPage(), { wrapper });
    await waitFor(() => expect(result.current.policies.length).toBe(1));
    expect(result.current.policies.map((p) => p.name)).toEqual(["Comercial"]);
    expect(result.current.stats.total).toBe(1);
  });

  it("salvar a politica preserva chaves desconhecidas do setting_value", async () => {
    rows = [
      {
        id: "s1",
        setting_key: "Comercial",
        setting_value: {
          blur_sensitive: true,
          enabled: false,
          interval_minutes: 10,
          screenshot_interval: 60,
        },
      },
    ];
    const { result } = renderHook(() => useMonitoringPoliciesPage(), { wrapper });
    await waitFor(() => expect(result.current.policies.length).toBe(1));
    act(() => result.current.handleOpenEdit(result.current.policies[0]));
    act(() => result.current.setFormData((f) => ({ ...f, screenshot_interval: 600 })));
    act(() => result.current.handleSubmit());
    await waitFor(() => expect(lastUpdate).not.toBeNull());
    const payload = lastUpdate!.payload as { setting_value: Record<string, unknown> };
    expect(payload.setting_value.blur_sensitive).toBe(true);
    expect(payload.setting_value.enabled).toBe(false);
    expect(payload.setting_value.interval_minutes).toBe(10);
    expect(payload.setting_value.screenshot_interval).toBe(600);
  });

  it("recusa criar politica com nome de chave do sistema", async () => {
    rows = [];
    const { result } = renderHook(() => useMonitoringPoliciesPage(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.handleOpenCreate());
    act(() => result.current.setFormData((f) => ({ ...f, name: "screen_capture" })));
    act(() => result.current.handleSubmit());
    await waitFor(() => expect(toast).toHaveBeenCalled());
    expect(lastInsert).toBeNull();
    expect(toast.mock.calls[0][0].variant).toBe("destructive");
  });
});
