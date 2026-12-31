import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";

const rpc = vi.fn();
const loggerError = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: (...args: unknown[]) => rpc(...args) },
}));
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "u-1" } }),
}));
vi.mock("@/lib/logger", () => ({
  logger: { error: (...args: unknown[]) => loggerError(...args) },
}));

import { usePermissions } from "@/hooks/usePermissions";

function wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

describe("usePermissions (E041)", () => {
  beforeEach(() => {
    rpc.mockReset();
    loggerError.mockReset();
  });

  it("le as permissoes pela funcao get_user_permissions do banco", async () => {
    rpc.mockResolvedValue({ data: ["dashboard.view", "roles.view"], error: null });
    const { result } = renderHook(() => usePermissions(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(rpc).toHaveBeenCalledWith("get_user_permissions", { _user_id: "u-1" });
    expect(result.current.permissions).toEqual(["dashboard.view", "roles.view"]);
    expect(result.current.hasPermission("roles.view")).toBe(true);
  });

  it("em erro devolve lista vazia, registra no logger e nao libera a tela", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "permission denied" } });
    const { result } = renderHook(() => usePermissions(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.permissions).toEqual([]);
    expect(result.current.hasPermission("roles.view")).toBe(false);
    expect(loggerError).toHaveBeenCalled();
  });
});
