// Permiss?es da tela v?m da mesma fun??o do banco que a RLS usa:
// get_user_permissions. Se a fun??o falhar, a lista fica vazia (a tela fecha).
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { usePermissions } from "@/hooks/usePermissions";

const loggerError = vi.fn();

vi.mock("@/lib/logger", () => ({
  logger: { error: (...args: unknown[]) => loggerError(...args), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "user-1" } }),
}));

const rpc = vi.fn();
(supabase as unknown as { rpc: typeof rpc }).rpc = rpc;

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("usePermissions", () => {
  beforeEach(() => {
    rpc.mockReset();
    loggerError.mockReset();
  });

  it("l? as permiss?es pela fun??o do banco, sem consultar as tabelas", async () => {
    rpc.mockResolvedValue({ data: ["admin_roles", "reports_view"], error: null });

    const { result } = renderHook(() => usePermissions(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(rpc).toHaveBeenCalledWith("get_user_permissions", { _user_id: "user-1" });
    expect(result.current.permissions).toEqual(["admin_roles", "reports_view"]);
    expect(result.current.hasPermission("admin_roles")).toBe(true);
    expect(result.current.hasPermission("billing_manage")).toBe(false);
  });

  it("em erro da fun??o devolve lista vazia e registra no log", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "permission denied" } });

    const { result } = renderHook(() => usePermissions(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.permissions).toEqual([]);
    expect(result.current.hasAnyPermission(["admin_roles", "reports_view"])).toBe(false);
    expect(loggerError).toHaveBeenCalled();
  });
});
