import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";

const signOut = vi.fn().mockResolvedValue(undefined);
const toast = vi.fn();

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: "u1", email: "u1@example.com" },
    session: {},
    isAuthenticated: true,
    logout: signOut,
  }),
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: vi.fn() } },
}));

// useSecurity le o prazo de inatividade de app_config (padrao 15 min).
vi.mock("@/hooks/useAppConfig", () => ({
  useAppConfig: () => ({ config: { sessionTimeout: 900 }, isLoading: false, error: null }),
}));

describe("SecurityProvider - instancia unica do useSecurity", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    signOut.mockClear();
    toast.mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("desloga e avisa uma unica vez com aviso e badge consumindo o mesmo estado", async () => {
    const { SecurityProvider } = await import("@/providers/SecurityProvider");
    const { SessionTimeoutGuard } = await import("@/providers/SessionTimeoutGuard");
    const { SecurityBadge } = await import("@/components/security/SecurityBadge");

    render(
      <SecurityProvider>
        <SecurityBadge />
        <SessionTimeoutGuard />
      </SecurityProvider>
    );

    await act(async () => {
      vi.advanceTimersByTime(16 * 60 * 1000);
    });

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it("expoe o mesmo estado (mesma referencia) para todos os consumidores", async () => {
    const { SecurityProvider, useSecurityContext } = await import("@/providers/SecurityProvider");

    let first: ReturnType<typeof useSecurityContext> | null = null;
    let second: ReturnType<typeof useSecurityContext> | null = null;

    const Probe = () => {
      first = useSecurityContext();
      second = useSecurityContext();
      return null;
    };

    render(
      <SecurityProvider>
        <Probe />
      </SecurityProvider>
    );

    await act(async () => {
      vi.advanceTimersByTime(10 * 60 * 1000 + 15_000);
    });

    expect(first).not.toBeNull();
    expect(second).toBe(first);
    expect(first!.showIdleWarning).toBe(true);
    expect(signOut).not.toHaveBeenCalled();
  });
});
