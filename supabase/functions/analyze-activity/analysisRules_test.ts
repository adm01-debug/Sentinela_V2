import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  dataParaFiltro,
  detectarAnomalias,
  ehPeriodoValido,
  precisaDeProdutividade,
  resumoDeProdutividade,
  resumoDeTeclado,
  topAppsPorClique,
  topAppsPorTempo,
} from "./analysisRules.ts";

Deno.test("sem registro a produtividade e zero, nao NaN", () => {
  const resumo = resumoDeProdutividade(null);

  assertEquals(resumo.score, 0);
  assertEquals(resumo.total_seconds, 0);
  assertEquals(resumo.records_count, 0);
});

Deno.test("score e a fatia produtiva do tempo total", () => {
  const resumo = resumoDeProdutividade([
    { productive_time_seconds: 3600, unproductive_time_seconds: 1800, neutral_time_seconds: 600 },
    { productive_time_seconds: 600, unproductive_time_seconds: 0, neutral_time_seconds: 0 },
  ]);

  assertEquals(resumo.productive_seconds, 4200);
  assertEquals(resumo.total_seconds, 6600);
  assertEquals(resumo.score, 64);
  assertEquals(resumo.records_count, 2);
});

Deno.test("campo nulo, negativo ou texto nao infla o tempo", () => {
  const resumo = resumoDeProdutividade([
    {
      productive_time_seconds: null,
      unproductive_time_seconds: -50,
      neutral_time_seconds: "900" as unknown as number,
    },
    { productive_time_seconds: 100 },
  ] as never);

  assertEquals(resumo.productive_seconds, 100);
  assertEquals(resumo.unproductive_seconds, 0);
  assertEquals(resumo.neutral_seconds, 0);
});

Deno.test("teclado soma digitacao, ativo e ocioso", () => {
  const resumo = resumoDeTeclado([
    { keystrokes_count: 120, active_time_seconds: 300, idle_time_seconds: 60 },
    { keystrokes_count: 30, active_time_seconds: 100, idle_time_seconds: 20 },
  ]);

  assertEquals(resumo.total_keystrokes, 150);
  assertEquals(resumo.total_active_seconds, 400);
  assertEquals(resumo.total_idle_seconds, 80);
});

Deno.test("top de cliques ignora app sem nome e ordena do maior para o menor", () => {
  const top = topAppsPorClique([
    { app_name: "Chrome" },
    { app_name: "Chrome" },
    { app_name: "Excel" },
    { app_name: "   " },
    { app_name: null },
  ]);

  assertEquals(top, [
    { name: "Chrome", count: 2 },
    { name: "Excel", count: 1 },
  ]);
});

Deno.test("top de cliques respeita o limite", () => {
  const linhas = Array.from({ length: 15 }, (_, i) => ({ app_name: `app${i}` }));
  const top = topAppsPorClique(linhas, 3);

  assertEquals(top.length, 3);
});

Deno.test("top de apps por tempo converte segundos em horas decimais", () => {
  const top = topAppsPorTempo([
    { apps_used: { Chrome: 3600, Excel: 1800 } },
    { apps_used: { Chrome: 1800 } },
  ]);

  assertEquals(top, [
    { name: "Chrome", seconds: 5400, hours: 1.5 },
    { name: "Excel", seconds: 1800, hours: 0.5 },
  ]);
});

Deno.test("apps_used em formato estranho nao quebra a agregacao", () => {
  const top = topAppsPorTempo([
    { apps_used: ["Chrome"] as unknown as Record<string, number> },
    { apps_used: null },
    { apps_used: { "": 10, Excel: 60 } },
  ]);

  assertEquals(top, [{ name: "Excel", seconds: 60, hours: 0.02 }]);
});

Deno.test("score baixo e improdutivo em dobro sao anomalias", () => {
  const anomalias = detectarAnomalias({
    produtividade: resumoDeProdutividade([
      { productive_time_seconds: 100, unproductive_time_seconds: 900 },
    ]),
  });

  assertEquals(anomalias, ["Very low productivity score", "Excessive unproductive time"]);
});

Deno.test("ociosidade em dobro do tempo ativo e anomalia", () => {
  const anomalias = detectarAnomalias({
    teclado: resumoDeTeclado([{ active_time_seconds: 100, idle_time_seconds: 500 }]),
  });

  assertEquals(anomalias, ["Excessive idle time"]);
});

Deno.test("analise sem registro nao vira anomalia falsa", () => {
  const anomalias = detectarAnomalias({
    produtividade: resumoDeProdutividade([]),
    teclado: resumoDeTeclado([]),
  });

  assertEquals(anomalias, []);
});

Deno.test("anomalias e padroes precisam da produtividade como base", () => {
  assertEquals(precisaDeProdutividade("anomalies"), true);
  assertEquals(precisaDeProdutividade("patterns"), true);
  assertEquals(precisaDeProdutividade("productivity"), true);
  assertEquals(precisaDeProdutividade("summary"), true);
  assertEquals(precisaDeProdutividade("all"), true);
});

Deno.test("periodo invertido ou invalido e recusado", () => {
  assertEquals(ehPeriodoValido("2026-01-01T00:00:00Z", "2026-01-02T00:00:00Z"), true);
  assertEquals(ehPeriodoValido("2026-01-02T00:00:00Z", "2026-01-01T00:00:00Z"), false);
  assertEquals(ehPeriodoValido("ontem", "2026-01-01T00:00:00Z"), false);
});

Deno.test("data invalida nao chega ao filtro do banco", () => {
  assertEquals(dataParaFiltro("2026-01-01T00:00:00Z"), "2026-01-01T00:00:00.000Z");
  assertEquals(dataParaFiltro("ontem"), null);
});
