import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const from = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (...a: unknown[]) => from(...a) },
}));

import { useRealtimeActivity, useEmployeeActivity } from "@/hooks/useRealtimeActivity";
import { useEmployeeDetailPage } from "@/hooks/useEmployeeDetailPage";

function wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return createElement(QueryClientProvider, { client: qc }, children);
}

function queryVazia() {
  const q: Record<string, unknown> = {};
  for (const m of ["select", "eq", "gte", "lte", "order", "limit", "maybeSingle"]) {
    q[m] = vi.fn(() => q);
  }
  q.then = (ok: (v: unknown) => unknown, fail?: (e: unknown) => unknown) =>
    Promise.resolve({ data: [], error: null }).then(ok, fail);
  from.mockReturnValue(q);
  return q;
}

describe("trilha de auditoria oficial", () => {
  beforeEach(() => from.mockReset());

  it("useRealtimeActivity nao le a tabela obsoleta activity_logs", async () => {
    queryVazia();
    const { result } = renderHook(() => useRealtimeActivity(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(from).not.toHaveBeenCalledWith("activity_logs");
    expect(from).toHaveBeenCalledWith("settings_audit_log");
  });

  it("useEmployeeActivity nao le a tabela obsoleta activity_logs", async () => {
    queryVazia();
    const { result } = renderHook(() => useEmployeeActivity("emp-1"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(from).not.toHaveBeenCalledWith("activity_logs");
  });

  it("useEmployeeDetailPage usa entity_type plural como o trigger grava", async () => {
    const q = queryVazia();
    renderHook(() => useEmployeeDetailPage(), {
      wrapper: ({ children }) =>
        createElement(
          QueryClientProvider,
          { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) },
          createElement(
            MemoryRouter,
            { initialEntries: ["/employees/emp-1"] },
            createElement(
              Routes,
              null,
              createElement(Route, { path: "/employees/:id", element: children as never })
            )
          )
        ),
    });
    await waitFor(() => expect(from).toHaveBeenCalled());
    expect(from).not.toHaveBeenCalledWith("activity_logs");
    expect(q.eq).not.toHaveBeenCalledWith("entity_type", "employee");
  });
});
