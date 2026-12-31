import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";

const from = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (...args: unknown[]) => from(...args) },
}));

import { summarizeAuditRows, useActivityHeatmap } from "@/hooks/useActivityHeatmap";

function wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return createElement(QueryClientProvider, { client: qc }, children);
}

function montarQuery(retorno: { data: unknown; error: unknown }) {
  const q: Record<string, unknown> = {};
  for (const m of ["select", "gte", "order", "limit"]) {
    q[m] = vi.fn(() => q);
  }
  q.then = (ok: (v: unknown) => unknown, fail?: (e: unknown) => unknown) =>
    Promise.resolve(retorno).then(ok, fail);
  from.mockReturnValue(q);
  return q;
}

describe("summarizeAuditRows", () => {
  it("agrega por dia da semana e hora no fuso de Sao Paulo", () => {
    const serie = summarizeAuditRows([
      { created_at: "2026-12-14T12:00:00Z" },
      { created_at: "2026-12-14T12:30:00Z" },
      { created_at: "2026-12-14T03:30:00Z" },
    ]);

    expect(serie.totalEvents).toBe(3);
    expect(serie.hourly).toEqual([
      { day: 1, hour: 9, value: 2 },
      { day: 1, hour: 0, value: 1 },
    ]);
    expect(serie.daily).toEqual([{ date: "2026-12-14", value: 3 }]);
  });

  it("joga o evento para o dia anterior quando passa da meia-noite em UTC", () => {
    const serie = summarizeAuditRows([{ created_at: "2026-12-14T02:30:00Z" }]);

    expect(serie.daily).toEqual([{ date: "2026-12-13", value: 1 }]);
    expect(serie.hourly).toEqual([{ day: 0, hour: 23, value: 1 }]);
  });

  it("descarta data invalida em vez de gravar celula no dia 0", () => {
    const serie = summarizeAuditRows([{ created_at: "sem data" }]);

    expect(serie.totalEvents).toBe(1);
    expect(serie.hourly).toEqual([]);
    expect(serie.daily).toEqual([]);
  });
});

describe("useActivityHeatmap", () => {
  beforeEach(() => from.mockReset());

  it("le da trilha oficial settings_audit_log, nunca do activity_logs obsoleto", async () => {
    montarQuery({ data: [], error: null });
    const { result } = renderHook(() => useActivityHeatmap(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(from).toHaveBeenCalledWith("settings_audit_log");
    expect(from).not.toHaveBeenCalledWith("activity_logs");
  });

  it("devolve a serie agregada a partir das linhas da consulta", async () => {
    const q = montarQuery({
      data: [{ created_at: "2026-12-14T12:00:00Z" }, { created_at: "2026-12-14T12:00:00Z" }],
      error: null,
    });
    const { result } = renderHook(() => useActivityHeatmap(30), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(q.gte).toHaveBeenCalledWith("created_at", expect.any(String));
    expect(result.current.data?.totalEvents).toBe(2);
    expect(result.current.data?.hourly).toEqual([{ day: 1, hour: 9, value: 2 }]);
  });

  it("propaga o erro da consulta", async () => {
    montarQuery({ data: null, error: new Error("permissao negada") });
    const { result } = renderHook(() => useActivityHeatmap(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("permissao negada");
  });
});
