import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  planChangeRequestKeys,
  useAdminPlanChangeRequests,
  usePlanChangeRequests,
  type PlanChangeRequest,
} from "@/hooks/usePlanChangeRequests";
import { supabase } from "@/integrations/supabase/client";

const { toastMock, authUserId } = vi.hoisted(() => ({
  toastMock: vi.fn(),
  authUserId: { current: "user-1" as string | null },
}));

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: toastMock }) }));
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: authUserId.current ? { id: authUserId.current } : null }),
}));

type Write = { table: string; method: string; args: unknown[] };

function makeBuilder(result: unknown, table: string, calls: Write[]) {
  const builder: Record<string, unknown> = {};
  for (const method of [
    "select",
    "insert",
    "update",
    "delete",
    "eq",
    "order",
    "limit",
    "single",
    "maybeSingle",
  ]) {
    builder[method] = vi.fn((...args: unknown[]) => {
      calls.push({ table, method, args });
      return builder;
    });
  }
  builder.then = (onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) =>
    Promise.resolve(result).then(onFulfilled, onRejected);
  return builder;
}

function request(over: Partial<PlanChangeRequest> = {}): PlanChangeRequest {
  return {
    id: "req-1",
    user_id: "user-1",
    company_id: "company-1",
    requested_plan: "professional",
    current_plan: "free",
    notes: null,
    status: "pending",
    admin_notes: null,
    reviewed_at: null,
    created_at: "2026-11-28T10:00:00Z",
    updated_at: "2026-11-28T10:00:00Z",
    ...over,
  };
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

describe("usePlanChangeRequests", () => {
  let calls: Write[] = [];
  let results: Record<string, unknown> = {};

  beforeEach(() => {
    calls = [];
    results = {};
    toastMock.mockReset();
    authUserId.current = "user-1";
    vi.mocked(supabase.from).mockImplementation(((table: string) => {
      const planned = results[table];
      const next = Array.isArray(planned) ? planned.shift() : planned;
      return makeBuilder(next ?? { data: null, error: null }, table, calls);
    }) as never);
  });

  it("expõe o pedido pendente do usuário", async () => {
    results.plan_change_requests = [
      { data: [request({ status: "cancelled" }), request()], error: null },
    ];
    const { result } = renderHook(() => usePlanChangeRequests(), { wrapper });
    await waitFor(() => expect(result.current.pendingRequest?.id).toBe("req-1"));
    expect(calls.find((c) => c.method === "eq")?.args).toEqual(["user_id", "user-1"]);
  });

  it("grava o pedido com empresa, plano atual e status padrão do banco", async () => {
    // O vinculo do usuario com a empresa mora em `user_companies`
    // (`profiles` nao tem `company_id`).
    results.user_companies = [{ data: { company_id: "company-9" }, error: null }];
    results.plan_change_requests = [
      { data: [request()], error: null },
      { data: request({ id: "req-2", company_id: "company-9" }), error: null },
    ];
    const { result } = renderHook(() => usePlanChangeRequests(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await result.current.requestPlanChange({
      plan: "enterprise",
      currentPlan: "free",
      notes: "  urgente ",
    });

    const insert = calls.find((c) => c.method === "insert");
    expect(insert?.args[0]).toEqual({
      user_id: "user-1",
      company_id: "company-9",
      requested_plan: "enterprise",
      current_plan: "free",
      notes: "urgente",
    });
    expect(toastMock).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Solicitacao registrada" })
    );
  });

  it("não duplica pedido pendente: 23505 vira aviso, não erro", async () => {
    results.plan_change_requests = [
      { data: [request()], error: null },
      { data: null, error: { code: "23505", message: "duplicate key" } },
    ];
    const { result } = renderHook(() => usePlanChangeRequests(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await result.current
      .requestPlanChange({ plan: "starter", currentPlan: null })
      .catch(() => undefined);

    expect(toastMock).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Solicitacao ja registrada" })
    );
    expect(toastMock).not.toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
  });

  it("cancela apenas pedido pendente", async () => {
    results.plan_change_requests = [
      { data: [request()], error: null },
      { data: [{ id: "req-1" }], error: null },
    ];
    const { result } = renderHook(() => usePlanChangeRequests(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await result.current.cancelRequest("req-1");

    const update = calls.find((c) => c.method === "update");
    expect(update?.args[0]).toEqual({ status: "cancelled" });
    expect(
      calls.some((c) => c.method === "eq" && c.args[0] === "status" && c.args[1] === "pending")
    ).toBe(true);
  });
});

describe("useAdminPlanChangeRequests", () => {
  let calls: Write[] = [];

  beforeEach(() => {
    calls = [];
    vi.mocked(supabase.from).mockImplementation(((table: string) =>
      makeBuilder({ data: [request()], error: null }, table, calls)) as never);
  });

  it("filtra por status quando não pede todos", async () => {
    const { result } = renderHook(() => useAdminPlanChangeRequests("pending"), { wrapper });
    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(calls.some((c) => c.method === "eq" && c.args[0] === "status")).toBe(true);
  });

  it("sem filtro não aplica eq de status", async () => {
    const { result } = renderHook(() => useAdminPlanChangeRequests("all"), { wrapper });
    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(calls.filter((c) => c.method === "eq")).toHaveLength(0);
  });

  it("mantém chaves de cache separadas por status", () => {
    expect(planChangeRequestKeys.admin("pending")).not.toEqual(planChangeRequestKeys.admin("all"));
  });
});
