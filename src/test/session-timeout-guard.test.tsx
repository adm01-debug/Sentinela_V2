import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

const signOut = vi.fn().mockResolvedValue(undefined);

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "u1" }, session: {}, logout: signOut }),
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: vi.fn(), getUser: vi.fn().mockResolvedValue({ data: { user: { id: "u1" } } }) },
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    from: vi.fn(() => {
      const b: Record<string, unknown> = {};
      for (const m of ["select", "eq", "is", "order", "limit", "maybeSingle"]) b[m] = vi.fn(() => b);
      b.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: null, error: null }).then(ok);
      return b;
    }),
  },
}));

function queryWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity, staleTime: Infinity } } });
  return function QueryWrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe("useSecurity - inatividade", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    signOut.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("avisa faltando 5 min e nao desloga cedo demais", async () => {
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity(), { wrapper: queryWrapper() });

    await act(async () => {
      vi.advanceTimersByTime(10 * 60 * 1000 + 15_000);
    });

    expect(result.current.showIdleWarning).toBe(true);
    expect(signOut).not.toHaveBeenCalled();
  });

  it("desloga uma unica vez ao expirar (antes chamava signOut duas vezes)", async () => {
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity(), { wrapper: queryWrapper() });

    await act(async () => {
      vi.advanceTimersByTime(16 * 60 * 1000);
    });

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(result.current.securityState.isIdle).toBe(true);
    expect(result.current.showIdleWarning).toBe(false);
  });

  // O timeout salvo vinha de uma query: o teste mede o valor de forma direta
  // (sem relogio falso, que nao combina com promessa pendente) e depois cobre a
  // regra real do hook, a partir do valor que o banco entrega.
  it("obedece ao session_timeout salvo (30 min em vez de 15)", async () => {
    const { supabase } = await import("@/integrations/supabase/client");
    vi.mocked(supabase.from).mockImplementation((() => {
      const b: Record<string, unknown> = {};
      for (const m of ["select", "eq", "is", "order", "limit", "maybeSingle"]) b[m] = vi.fn(() => b);
      b.then = (ok: (v: unknown) => unknown) =>
        Promise.resolve({ data: { session_timeout: 1800 }, error: null }).then(ok);
      return b;
    }) as never);

    const { useSecurity, minutosDeInatividade } = await import("@/hooks/useSecurity");
    vi.useRealTimers();
    const { result } = renderHook(() => useSecurity(), { wrapper: queryWrapper() });

    await waitFor(() => expect(result.current.sessionMinutes).toBe(30), {
      interval: 10,
      timeout: 2000,
    });
    expect(minutosDeInatividade(1800)).toBe(30);
  });

  it("atividade do usuario desfaz o aviso", async () => {
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity(), { wrapper: queryWrapper() });

    await act(async () => {
      vi.advanceTimersByTime(11 * 60 * 1000);
    });
    expect(result.current.showIdleWarning).toBe(true);

    await act(async () => {
      window.dispatchEvent(new Event("mousedown"));
    });

    expect(result.current.showIdleWarning).toBe(false);
    expect(result.current.securityState.isIdle).toBe(false);
  });
});
