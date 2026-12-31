import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import { useAwardBadge } from "@/hooks/useGamification";
import { useGamificationPage } from "@/hooks/useGamificationPage";

const from = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (...args: unknown[]) => from(...args),
    functions: { invoke: vi.fn() },
  },
}));

const toast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));

function chain(result: { data: unknown; error: unknown }) {
  const obj: Record<string, unknown> = {};
  for (const metodo of ["select", "eq", "order", "limit", "insert", "maybeSingle"]) {
    obj[metodo] = vi.fn(() => obj);
  }
  obj.then = (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
    Promise.resolve(result).then(resolve, reject);
  return obj;
}

const Wrapper = ({ children }: { children: React.ReactNode }) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
};

beforeEach(() => {
  from.mockReset();
  toast.mockReset();
});

describe("gamificação - conceder medalha", () => {
  it("bloqueia medalha repetida para o mesmo colaborador", async () => {
    from.mockImplementation(() => chain({ data: { id: "badge-existente" }, error: null }));

    const { result } = renderHook(() => useAwardBadge(), { wrapper: Wrapper });

    await act(async () => {
      await result.current
        .mutateAsync({ employeeId: "emp-1", badgeId: "badge-1" })
        .catch(() => undefined);
    });

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Erro ao conceder badge", variant: "destructive" })
      );
    });
  });

  it("concede a medalha quando o colaborador ainda não tem", async () => {
    from.mockImplementationOnce(() => chain({ data: null, error: null }));
    from.mockImplementationOnce(() =>
      chain({ data: { id: "novo", badge: { name: "Guardião" } }, error: null })
    );

    const { result } = renderHook(() => useAwardBadge(), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync({ employeeId: "emp-1", badgeId: "badge-1" });
    });

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: "🏆 Badge concedido!" }));
    });
  });
});

describe("gamificação - contador de medalhas", () => {
  it("mostra quantos colaboradores já desbloquearam cada medalha", async () => {
    from.mockImplementation((table: string) => {
      if (table === "employee_points") {
        return chain({
          data: [
            {
              employee_id: "emp-1",
              total_points: 500,
              level: 1,
              employee: { name: "Ana Souza", avatar_url: null },
            },
          ],
          error: null,
        });
      }
      if (table === "badges") {
        return chain({
          data: [{ id: "b1", name: "Guardião", description: "", icon: null, points_required: 100 }],
          error: null,
        });
      }
      return chain({ data: [{ badge_id: "b1" }, { badge_id: "b1" }], error: null });
    });

    const { result } = renderHook(() => useGamificationPage(), { wrapper: Wrapper });

    await waitFor(() => {
      expect(result.current.achievements).toHaveLength(1);
    });

    expect(result.current.achievements[0].unlocked_count).toBe(2);
  });
});
