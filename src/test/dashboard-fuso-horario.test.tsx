/**
 * Eixo X dos gráficos do dashboard sob fuso brasileiro.
 *
 * O recorte da consulta usava data LOCAL e os baldes do eixo usavam data UTC
 * (`toISOString().slice(0,10)`). No Brasil (UTC-3), das 21:00 às 23:59 a data
 * UTC já é o dia seguinte: a janela de 7 dias saía com 8 pontos — um dia futuro
 * zerado no penúltimo lugar e o dia mais antigo desenhado na extremidade
 * direita, porque a linha real não casava com balde nenhum e era anexada ao fim
 * do Map.
 *
 * O runner roda em UTC, onde local == UTC e o defeito não aparece. Por isso
 * este arquivo fixa o fuso antes de qualquer `Date`.
 */
process.env.TZ = "America/Sao_Paulo";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  localDateISO,
  windowDates,
  useActivityChart,
  useProductivityChart,
} from "@/hooks/useDashboard";
import { supabase } from "@/integrations/supabase/client";

type Row = Record<string, unknown>;
let rows: Row[] = [];
const gteArgs: unknown[][] = [];

function builder() {
  const b: Record<string, unknown> = {};
  b.select = vi.fn(() => b);
  b.order = vi.fn(() => b);
  b.in = vi.fn(() => b);
  b.is = vi.fn(() => b);
  b.eq = vi.fn(() => b);
  b.gte = vi.fn((...args: unknown[]) => {
    gteArgs.push(args);
    return b;
  });
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) =>
    Promise.resolve({ data: rows, error: null }).then(ok, err);
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

beforeEach(() => {
  rows = [];
  gteArgs.length = 0;
  vi.spyOn(supabase, "from").mockImplementation((() => builder()) as never);
});

afterEach(() => {
  vi.useRealTimers();
});

/** 22:30 em Brasília de 02/12 = 01:30 UTC de 03/12 — a faixa do defeito. */
const noiteBrasilia = new Date("2026-12-03T01:30:00.000Z");

describe("data civil local", () => {
  it("localDateISO devolve o dia LOCAL, não o dia UTC", () => {
    expect(localDateISO(noiteBrasilia)).toBe("2026-12-02");
    expect(noiteBrasilia.toISOString().slice(0, 10)).toBe("2026-12-03");
  });

  it("windowDates termina em hoje (local) e tem exatamente `days` dias", () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(noiteBrasilia);

    const sete = windowDates(7);
    expect(sete).toHaveLength(7);
    expect(sete[6]).toBe("2026-12-02");
    expect(sete[0]).toBe("2026-11-26");
    expect([...sete].sort()).toEqual(sete);

    expect(windowDates(30)).toHaveLength(30);
    expect(windowDates(30)[29]).toBe("2026-12-02");
  });
});

describe("eixo X dos gráficos às 22:30 de Brasília", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(noiteBrasilia);
  });

  it("atividade: 7 pontos, sem dia futuro, em ordem crescente", async () => {
    rows = [
      { recorded_date: "2026-11-26", productive_time_seconds: 600, neutral_time_seconds: 0 },
      { recorded_date: "2026-12-02", productive_time_seconds: 1200, neutral_time_seconds: 0 },
    ];

    const { result } = renderHook(() => useActivityChart("week"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const datas = result.current.data!.points.map((p) => p.date);
    expect(datas).toHaveLength(7);
    expect(datas[0]).toBe("2026-11-26");
    expect(datas[6]).toBe("2026-12-02");
    expect(datas).not.toContain("2026-12-03");
    expect([...datas].sort()).toEqual(datas);

    // O primeiro e o último dia têm o valor real, não zero: antes a linha do
    // dia local não casava com balde nenhum.
    expect(result.current.data!.points[0].value).toBe(10);
    expect(result.current.data!.points[6].value).toBe(20);
  });

  it("o recorte da consulta e o primeiro balde são o mesmo dia", async () => {
    const { result } = renderHook(() => useActivityChart("week"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const since = gteArgs.find((a) => a[0] === "recorded_date")?.[1];
    expect(since).toBe("2026-11-26");
    expect(result.current.data!.points[0].date).toBe(since);
  });

  it("produtividade: mesma janela, mesma ordem, sem dia futuro", async () => {
    rows = [
      {
        recorded_date: "2026-12-02",
        productive_time_seconds: 3600,
        unproductive_time_seconds: 1200,
        neutral_time_seconds: 0,
      },
    ];

    const { result } = renderHook(() => useProductivityChart("week"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const datas = result.current.data!.points.map((p) => p.date);
    expect(datas).toHaveLength(7);
    expect(datas[6]).toBe("2026-12-02");
    expect(datas).not.toContain("2026-12-03");
    expect(result.current.data!.points[6].value).toBe(75);
  });

  it("janela de 30 dias também fecha em hoje local", async () => {
    const { result } = renderHook(() => useActivityChart("month"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const datas = result.current.data!.points.map((p) => p.date);
    expect(datas).toHaveLength(30);
    expect(datas[29]).toBe("2026-12-02");
    expect(datas[0]).toBe("2026-11-03");
  });
});
