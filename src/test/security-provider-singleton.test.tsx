import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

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

const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
const QueryWrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);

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
      <QueryWrapper>
        <SecurityProvider>
          <SecurityBadge />
          <SessionTimeoutGuard />
        </SecurityProvider>
      </QueryWrapper>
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
      <QueryWrapper>
        <SecurityProvider>
          <Probe />
        </SecurityProvider>
      </QueryWrapper>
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
