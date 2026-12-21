/**
 * Core Web Vitals — a nota de cada metrica (good / needs-improvement / poor).
 *
 * Por que existe: `initWebVitals` so loga `Poor LCP` quando a nota sai errada, e
 * o `observability.test.ts` so prova que a funcao nao lanca. Se os limites de
 * `thresholds` mudarem, o card de performance continua verde enquanto a metrica
 * real esta no vermelho. Aqui cada faixa do Google e fixada do lado de dentro e
 * do lado de fora.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

type Rating = "good" | "needs-improvement" | "poor";

type ObservadorFalso = {
  emitir: (entries: unknown[]) => void;
};

const ORDEM = ["LCP", "FID", "CLS", "FCP", "TTFB"];

function instalar(): ObservadorFalso[] {
  const observadores: ObservadorFalso[] = [];
  vi.stubGlobal(
    "PerformanceObserver",
    class {
      private readonly cb: (list: { getEntries: () => unknown[] }) => void;
      constructor(cb: (list: { getEntries: () => unknown[] }) => void) {
        this.cb = cb;
        observadores.push(this as unknown as ObservadorFalso);
      }
      observe() {}
      disconnect() {}
      emitir(entries: unknown[]) {
        this.cb({ getEntries: () => entries });
      }
    }
  );
  return observadores;
}

async function notaDe(name: string, entry: Record<string, unknown>): Promise<Rating> {
  const observadores = instalar();
  vi.resetModules();
  const { initWebVitals } = await import("@/lib/webVitals");
  const recebidas: Rating[] = [];

  initWebVitals((metric) => {
    if (metric.name === name) recebidas.push(metric.rating);
  });

  const alvo = observadores[ORDEM.indexOf(name)];
  expect(alvo).toBeDefined();
  alvo.emitir([{ name, startTime: 0, duration: 0, ...entry }]);

  expect(recebidas).toHaveLength(1);
  return recebidas[0];
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("webVitals — faixas de nota", () => {
  it("LCP: 2500ms e bom, 2501 pede melhoria, 4001 e ruim", async () => {
    expect(await notaDe("LCP", { startTime: 2500 })).toBe("good");
    expect(await notaDe("LCP", { startTime: 2501 })).toBe("needs-improvement");
    expect(await notaDe("LCP", { startTime: 4001 })).toBe("poor");
  });

  it("FID: 100ms e bom, 101 pede melhoria, 301 e ruim", async () => {
    expect(await notaDe("FID", { startTime: 10, processingStart: 100 })).toBe("good");
    expect(await notaDe("FID", { startTime: 10, processingStart: 101 })).toBe("needs-improvement");
    expect(await notaDe("FID", { startTime: 10, processingStart: 301 })).toBe("poor");
  });

  it("CLS: 0.05 e bom, 0.2 pede melhoria, 0.3 e ruim", async () => {
    expect(await notaDe("CLS", { value: 0.05 })).toBe("good");
    expect(await notaDe("CLS", { value: 0.2 })).toBe("needs-improvement");
    expect(await notaDe("CLS", { value: 0.3 })).toBe("poor");
  });

  it("FCP e TTFB tambem passam pela classificacao", async () => {
    expect(await notaDe("FCP", { startTime: 1800 })).toBe("good");
    expect(await notaDe("FCP", { startTime: 3001 })).toBe("poor");
    // TTFB: 800ms e bom, 800.5 ja pede melhoria, 1801 e ruim
    expect(await notaDe("TTFB", { startTime: 800 })).toBe("good");
    expect(await notaDe("TTFB", { startTime: 800.5 })).toBe("needs-improvement");
    expect(await notaDe("TTFB", { startTime: 1801 })).toBe("poor");
  });
});
