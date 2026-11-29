import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { useRateLimitAlerts } from "@/hooks/useRateLimitLogs";

// Colunas reais de rate_limit_alerts (migration que cria a tabela).
const COLUNAS = "id, ip, endpoint, request_count, threshold, window_seconds, alerted_at";

const alertas = [
  {
    id: "a1",
    ip: "203.0.113.9",
    endpoint: "/functions/v1/geofence-check",
    request_count: 120,
    threshold: 100,
    window_seconds: 60,
    alerted_at: "2026-11-28T12:00:00.000Z",
  },
];

const selectMock = vi.fn();
const orderMock = vi.fn();
const limitMock = vi.fn();
const fromMock = vi.fn((_: string) => ({ select: selectMock }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (t: string) => fromMock(t) },
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("rate_limit_alerts - contrato com o banco", () => {
  beforeEach(() => {
    fromMock.mockClear();
    limitMock.mockResolvedValue({ data: alertas, error: null });
    orderMock.mockReturnValue({ limit: limitMock });
    selectMock.mockReturnValue({ order: orderMock });
  });

  it("le a tabela rate_limit_alerts com as colunas que existem", async () => {
    const { result } = renderHook(() => useRateLimitAlerts(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(fromMock).toHaveBeenCalledWith("rate_limit_alerts");
    expect(selectMock).toHaveBeenCalledWith(COLUNAS);
    expect(orderMock).toHaveBeenCalledWith("alerted_at", { ascending: false });
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].request_count).toBe(120);
  });

  it("propaga erro do banco em vez de devolver lista vazia", async () => {
    limitMock.mockResolvedValue({ data: null, error: { message: "permissao negada" } });
    const { result } = renderHook(() => useRateLimitAlerts(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
