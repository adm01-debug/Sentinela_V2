import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { liberado, toRateLimitState, useRateLimit } from "@/hooks/useRateLimit";

const { getSessionMock, rpcMock } = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
  rpcMock: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getSession: getSessionMock },
    rpc: rpcMock,
  },
}));
vi.mock("@/lib/logger", () => ({
  logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

function sessao(userId: string | null) {
  getSessionMock.mockResolvedValue({
    data: { session: userId ? { user: { id: userId } } : null },
    error: null,
  });
}

beforeEach(() => {
  getSessionMock.mockReset();
  rpcMock.mockReset();
  sessao("user-1");
});

describe("toRateLimitState", () => {
  it("le a linha devolvida por consume_rate_limit (TABLE vem como array)", () => {
    const estado = toRateLimitState([
      {
        allowed: false,
        hits: 11,
        max_requests: 10,
        remaining: 0,
        reset_at: "2026-12-14T14:00:00.000Z",
        retry_after: 42,
        plan: "free",
        source: "plan",
      },
    ]);

    expect(estado).toMatchObject({
      allowed: false,
      hits: 11,
      maxRequests: 10,
      remaining: 0,
      retryAfter: 42,
      plan: "free",
      degraded: false,
    });
  });

  it("linha vazia nao bloqueia: sem controle, libera degradado", () => {
    expect(toRateLimitState([])).toMatchObject({ allowed: true, degraded: true });
    expect(toRateLimitState(null)).toMatchObject({ allowed: true, degraded: true });
  });

  it("liberado() nunca bloqueia", () => {
    expect(liberado()).toMatchObject({ allowed: true, degraded: false });
  });
});

describe("useRateLimit.consume", () => {
  it("consome com a chave do usuario e a empresa dele", async () => {
    rpcMock.mockImplementation((fn: string) => {
      if (fn === "get_user_company_id") {
        return Promise.resolve({ data: "empresa-1", error: null });
      }
      return Promise.resolve({
        data: [
          {
            allowed: true,
            hits: 1,
            max_requests: 10,
            remaining: 9,
            reset_at: "2026-12-14T14:00:00.000Z",
            retry_after: null,
            plan: "free",
            source: "plan",
          },
        ],
        error: null,
      });
    });

    const { result } = renderHook(() => useRateLimit());
    const estado = await result.current.consume({ endpoint: "ocr-screenshot" });

    expect(estado.allowed).toBe(true);
    expect(rpcMock).toHaveBeenCalledWith("consume_rate_limit", {
      p_bucket_key: "user:user-1",
      p_endpoint: "ocr-screenshot",
      p_company_id: "empresa-1",
      p_max_override: undefined,
      p_window_override: undefined,
    });
  });

  it("devolve bloqueio com retryAfter quando o servidor nega", async () => {
    rpcMock.mockImplementation((fn: string) => {
      if (fn === "get_user_company_id") {
        return Promise.resolve({ data: "empresa-1", error: null });
      }
      return Promise.resolve({
        data: [
          {
            allowed: false,
            hits: 10,
            max_requests: 10,
            remaining: 0,
            reset_at: "2026-12-14T14:00:00.000Z",
            retry_after: 60,
            plan: "free",
            source: "plan",
          },
        ],
        error: null,
      });
    });

    const { result } = renderHook(() => useRateLimit());
    const estado = await result.current.consume({ endpoint: "ocr-screenshot" });

    expect(estado).toMatchObject({ allowed: false, retryAfter: 60, maxRequests: 10 });
  });

  it("fail-open quando o banco de limite falha", async () => {
    rpcMock.mockImplementation((fn: string) => {
      if (fn === "get_user_company_id") {
        return Promise.resolve({ data: "empresa-1", error: null });
      }
      return Promise.resolve({ data: null, error: { message: "boom" } });
    });

    const { result } = renderHook(() => useRateLimit());
    const estado = await result.current.consume({ endpoint: "ocr-screenshot" });

    expect(estado).toMatchObject({ allowed: true, degraded: true });
  });

  it("cacheia a empresa entre consumos do mesmo hook", async () => {
    rpcMock.mockImplementation((fn: string) => {
      if (fn === "get_user_company_id") {
        return Promise.resolve({ data: "empresa-1", error: null });
      }
      return Promise.resolve({ data: null, error: { message: "boom" } });
    });

    const { result } = renderHook(() => useRateLimit());
    await result.current.consume({ endpoint: "ocr-screenshot" });
    await result.current.consume({ endpoint: "report" });

    const chamadasEmpresa = rpcMock.mock.calls.filter(([fn]) => fn === "get_user_company_id");
    expect(chamadasEmpresa).toHaveLength(1);
  });
});
