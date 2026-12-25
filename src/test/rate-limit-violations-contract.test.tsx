import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { useRateLimitAlerts, useRateLimitStats } from "@/hooks/useRateLimitLogs";

// Colunas reais de rate_limit_violations, a tabela que o limitador de fato grava
// (rateLimitTiered.ts -> log_rate_limit_violation). rate_limit_alerts nao tem gravador.
const COLUNAS = "id, bucket_key, endpoint, plan, hits, limit_max, window_seconds, created_at";

const estouros = [
  {
    id: "a1",
    bucket_key: "company:11111111-1111-1111-1111-111111111111",
    endpoint: "geofence-check",
    plan: "free",
    hits: 120,
    limit_max: 100,
    window_seconds: 60,
    created_at: "2026-11-28T12:00:00.000Z",
  },
];

const selectMock = vi.fn();
const orderMock = vi.fn();
const limitMock = vi.fn();
// O retorno e declarado largo de proposito: o caso de `useRateLimitStats` troca a
// implementacao por uma que devolve `{ select: () => ({ gte }) }`, e com o tipo
// estreito (`{ select: Mock }`) o `mockImplementation` nao compila (TS2345).
type ConsultaFalsa = { select: (...args: unknown[]) => unknown };
const fromMock = vi.fn((_: string): ConsultaFalsa => ({ select: selectMock }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (t: string) => fromMock(t) },
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("rate_limit_violations - contrato com o banco", () => {
  beforeEach(() => {
    fromMock.mockClear();
    limitMock.mockResolvedValue({ data: estouros, error: null });
    orderMock.mockReturnValue({ limit: limitMock });
    selectMock.mockReturnValue({ order: orderMock });
  });

  it("le a tabela rate_limit_violations com as colunas que existem", async () => {
    const { result } = renderHook(() => useRateLimitAlerts(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(fromMock).toHaveBeenCalledWith("rate_limit_violations");
    expect(selectMock).toHaveBeenCalledWith(COLUNAS);
    expect(orderMock).toHaveBeenCalledWith("created_at", { ascending: false });
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].hits).toBe(120);
  });

  it("propaga erro do banco em vez de devolver lista vazia", async () => {
    limitMock.mockResolvedValue({ data: null, error: { message: "permissao negada" } });
    const { result } = renderHook(() => useRateLimitAlerts(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

// O tile "Requisicoes bloqueadas" vinha de rate_limit_alerts, que nenhuma edge grava,
// entao marcava 0 mesmo com o limitador barrando. Este teste prende a fonte viva.
describe("useRateLimitStats - fonte dos bloqueios", () => {
  it("conta bloqueios em rate_limit_violations, nao em rate_limit_alerts", async () => {
    const lidas: string[] = [];
    const gteViolations = vi.fn().mockResolvedValue({
      data: [{ bucket_key: "user:1" }, { bucket_key: "user:2" }],
      error: null,
    });
    const gteLogs = vi.fn().mockResolvedValue({
      data: [
        {
          endpoint: "geofence-check",
          identifier: "1.2.3.4",
          identifier_type: "ip",
          request_count: 7,
        },
      ],
      error: null,
    });
    fromMock.mockImplementation((tabela: string) => {
      lidas.push(tabela);
      return {
        select: () => ({ gte: tabela === "rate_limit_violations" ? gteViolations : gteLogs }),
      };
    });

    const { result } = renderHook(() => useRateLimitStats(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(lidas).toContain("rate_limit_violations");
    expect(lidas).not.toContain("rate_limit_alerts");
    expect(result.current.data?.blocked_requests).toBe(2);
    expect(result.current.data?.total_requests).toBe(7);
  });
});
