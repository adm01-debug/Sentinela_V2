import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const signOut = vi.fn().mockResolvedValue(undefined);

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "u1" }, session: {}, logout: signOut }),
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: vi.fn() } },
}));

// O prazo de inatividade vem de app_config.session_timeout (minutos em segundos).
const { appConfig } = vi.hoisted(() => ({
  appConfig: { current: { sessionTimeout: 900 } as { sessionTimeout: number } | null },
}));

vi.mock("@/hooks/useAppConfig", () => ({
  useAppConfig: () => ({ config: appConfig.current, isLoading: false, error: null }),
}));

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

describe("useSecurity - inatividade", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    signOut.mockClear();
    appConfig.current = { sessionTimeout: 900 };
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("avisa faltando 5 min e nao desloga cedo demais", async () => {
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity(), { wrapper });

    await act(async () => {
      vi.advanceTimersByTime(10 * 60 * 1000 + 15_000);
    });

    expect(result.current.showIdleWarning).toBe(true);
    expect(signOut).not.toHaveBeenCalled();
  });

  it("desloga uma unica vez ao expirar (antes chamava signOut duas vezes)", async () => {
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity(), { wrapper });

    await act(async () => {
      vi.advanceTimersByTime(16 * 60 * 1000);
    });

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(result.current.securityState.isIdle).toBe(true);
    expect(result.current.showIdleWarning).toBe(false);
  });

  it("usa o prazo salvo em app_config (5 min em vez dos 15 padrao)", async () => {
    appConfig.current = { sessionTimeout: 300 };
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity(), { wrapper });

    expect(result.current.idleTimeoutMinutes).toBe(5);

    await act(async () => {
      vi.advanceTimersByTime(4 * 60 * 1000);
    });
    expect(signOut).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(3 * 60 * 1000);
    });
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("sem configuracao salva mantem o padrao de 15 min", async () => {
    appConfig.current = null;
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity(), { wrapper });

    expect(result.current.idleTimeoutMinutes).toBe(15);
  });

  it("atividade do usuario desfaz o aviso", async () => {
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity(), { wrapper });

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
