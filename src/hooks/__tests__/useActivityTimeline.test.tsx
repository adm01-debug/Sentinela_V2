import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";

const from = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (...args: unknown[]) => from(...args) },
}));

import { useActivityTimeline } from "@/hooks/useActivityTimeline";

function wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return createElement(QueryClientProvider, { client: qc }, children);
}

/** Encadeia os metodos usados pelo hook e devolve a resposta final. */
function montarQuery(retorno: { data: unknown; error: unknown }) {
  const q: Record<string, unknown> = {};
  const encadeavel = ["select", "eq", "gte", "lte", "order", "limit"];
  for (const m of encadeavel) {
    q[m] = vi.fn(() => q);
  }
  // O hook faz await no ultimo elo; torna o objeto "thenable".
  q.then = (ok: (v: unknown) => unknown, fail?: (e: unknown) => unknown) =>
    Promise.resolve(retorno).then(ok, fail);
  from.mockReturnValue(q);
  return q;
}

describe("useActivityTimeline", () => {
  beforeEach(() => from.mockReset());

  it("le do settings_audit_log, nao do activity_logs obsoleto", async () => {
    montarQuery({ data: [], error: null });
    const { result } = renderHook(() => useActivityTimeline("emp-1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(from).toHaveBeenCalledWith("settings_audit_log");
    expect(from).not.toHaveBeenCalledWith("activity_logs");
  });

  it("filtra pelo colaborador e por entity_type employees", async () => {
    const q = montarQuery({ data: [], error: null });
    const { result } = renderHook(() => useActivityTimeline("emp-1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(q.eq).toHaveBeenCalledWith("entity_type", "employees");
    expect(q.eq).toHaveBeenCalledWith("entity_id", "emp-1");
    expect(q.gte).not.toHaveBeenCalled();
  });

  it("com data, recorta o dia inteiro no fuso de Sao Paulo", async () => {
    const q = montarQuery({ data: [], error: null });
    const { result } = renderHook(() => useActivityTimeline("emp-1", "2026-12-06"), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(q.gte).toHaveBeenCalledWith("created_at", "2026-12-06T03:00:00.000Z");
    expect(q.lte).toHaveBeenCalledWith("created_at", "2026-12-07T02:59:59.999Z");
  });

  it("sem employeeId nao consulta", () => {
    renderHook(() => useActivityTimeline(""), { wrapper });
    expect(from).not.toHaveBeenCalled();
  });
});
