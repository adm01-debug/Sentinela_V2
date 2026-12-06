import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";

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
    const { result } = renderHook(() => useSecurity());

    await act(async () => {
      vi.advanceTimersByTime(10 * 60 * 1000 + 15_000);
    });

    expect(result.current.showIdleWarning).toBe(true);
    expect(signOut).not.toHaveBeenCalled();
  });

  it("desloga uma unica vez ao expirar (antes chamava signOut duas vezes)", async () => {
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity());

    await act(async () => {
      vi.advanceTimersByTime(16 * 60 * 1000);
    });

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(result.current.securityState.isIdle).toBe(true);
    expect(result.current.showIdleWarning).toBe(false);
  });

  it("atividade do usuario desfaz o aviso", async () => {
    const { useSecurity } = await import("@/hooks/useSecurity");
    const { result } = renderHook(() => useSecurity());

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
