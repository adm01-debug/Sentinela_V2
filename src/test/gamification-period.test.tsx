import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import { useGamificationPage } from "@/hooks/useGamificationPage";

const from = vi.fn();
const chains = new Map<string, Chain>();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (...args: unknown[]) => from(...args) },
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

interface Chain extends Record<string, unknown> {
  select: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  gte: ReturnType<typeof vi.fn>;
  order: ReturnType<typeof vi.fn>;
  limit: ReturnType<typeof vi.fn>;
}

function chain(result: { data: unknown; error: unknown }): Chain {
  const obj: Record<string, unknown> = {};
  for (const metodo of ["select", "eq", "gte", "order", "limit"]) {
    obj[metodo] = vi.fn(() => obj);
  }
  obj.then = (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject);
  return obj as Chain;
}

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

const pontosAcumulados = [
  {
    employee_id: "e1",
    total_points: 100,
    level: 3,
    employee: { name: "Ana", avatar_url: null },
  },
  {
    employee_id: "e2",
    total_points: 50,
    level: 2,
    employee: { name: "Bia", avatar_url: null },
  },
];

describe("useGamificationPage -- recorte por periodo", () => {
  beforeEach(() => {
    chains.clear();
    from.mockReset();
    from.mockImplementation((tabela: string) => {
      const existente = chains.get(tabela);
      if (existente) return existente;
      if (tabela === "employee_points") {
        const c = chain({ data: pontosAcumulados, error: null });
        chains.set(tabela, c);
        return c;
      }
      if (tabela === "points_history") {
        const c = chain({ data: [{ employee_id: "e2", points: 40 }], error: null });
        chains.set(tabela, c);
        return c;
      }
      const c = chain({ data: [], error: null });
      chains.set(tabela, c);
      return c;
    });
  });

  it("semana e mes somam points_history e reordenam o ranking", async () => {
    const { result } = renderHook(() => useGamificationPage(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const historico = chains.get("points_history");
    expect(historico).toBeDefined();
    expect(historico?.gte).toHaveBeenCalledWith("created_at", expect.any(String));

    // e2 ganhou 40 no periodo, e1 ganhou 0 -> e2 assume a lideranca.
    expect(result.current.leaderboard[0].employee_id).toBe("e2");
    expect(result.current.leaderboard[0].points).toBe(40);
    expect(result.current.leaderboard[0].rank).toBe(1);
    expect(result.current.leaderboard[1].employee_id).toBe("e1");
    expect(result.current.leaderboard[1].points).toBe(0);
  });

  it("periodo Geral usa total_points acumulado e nao consulta points_history", async () => {
    const { result } = renderHook(() => useGamificationPage(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const consultasAntes = from.mock.calls.filter(([t]) => t === "points_history").length;

    act(() => result.current.handlePeriodChange("all"));

    await waitFor(() => expect(result.current.period).toBe("all"));
    await waitFor(() => expect(result.current.leaderboard[0].employee_id).toBe("e1"));
    expect(result.current.leaderboard[0].points).toBe(100);
    expect(result.current.leaderboard[1].points).toBe(50);

    const consultasDepois = from.mock.calls.filter(([t]) => t === "points_history").length;
    expect(consultasDepois).toBe(consultasAntes);
  });
});
