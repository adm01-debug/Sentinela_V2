import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";

const updates: Array<Record<string, unknown>> = [];
const inCalls: string[][] = [];
let updateError: { message: string } | null = null;

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: { id: "user-1" } } }) },
    from: () => ({
      select: () => ({ order: async () => ({ data: [] }), eq: () => ({}) }),
      update: (payload: Record<string, unknown>) => {
        updates.push(payload);
        return {
          in: (_col: string, ids: string[]) => {
            inCalls.push(ids);
            return {
              select: async () =>
                updateError
                  ? { data: null, error: updateError }
                  : { data: ids.map((id) => ({ id })), error: null },
            };
          },
        };
      },
      delete: () => ({ eq: async () => ({ error: null }) }),
    }),
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: () => {},
  },
}));

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { useViolationsPage } from "@/hooks/useViolationsPage";

const createWrapper = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </MemoryRouter>
  );
  return Wrapper;
};

describe("useViolationsPage - resolução em lote", () => {
  beforeEach(() => {
    updates.length = 0;
    inCalls.length = 0;
    updateError = null;
  });

  it("resolve todas as violações selecionadas em uma única chamada", async () => {
    const { result } = renderHook(() => useViolationsPage(), { wrapper: createWrapper() });

    act(() => {
      result.current.handleBulkResolve(["v1", "v2", "v3"], "resolved", "tratado em lote");
    });

    await waitFor(() => expect(inCalls.length).toBe(1));

    expect(inCalls[0]).toEqual(["v1", "v2", "v3"]);
    expect(updates[0]).toMatchObject({
      status: "resolved",
      resolution_notes: "tratado em lote",
      resolved_by: "user-1",
      read: true,
    });
    expect(updates[0].resolved_at).toEqual(expect.any(String));
  });

  it("descarta sem preencher resolved_at quando o status é dismissed", async () => {
    const { result } = renderHook(() => useViolationsPage(), { wrapper: createWrapper() });

    act(() => {
      result.current.handleBulkResolve(["v9"], "dismissed");
    });

    await waitFor(() => expect(inCalls.length).toBe(1));
    expect(updates[0].status).toBe("dismissed");
    expect(updates[0].resolution_notes).toBeNull();
  });
});
