import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  HORIZONTE_MAXIMO_DIAS,
  HORIZONTE_PADRAO_DIAS,
  classificarTendencia,
  confianca,
  diaEmMs,
  diaValido,
  normalizarHorizonte,
  normalizarMetricas,
  prever,
  regressao,
  serieDiaria,
} from "./forecastRules.ts";

Deno.test("diaValido aceita YYYY-MM-DD e recusa o resto", () => {
  assertEquals(diaValido("2026-12-18"), true);
  assertEquals(diaValido("2026-12-18T10:00:00Z"), false);
  assertEquals(diaValido("lixo"), false);
  assertEquals(diaValido(123), false);
});

Deno.test("diaEmMs devolve o instante de meia-noite UTC", () => {
  assertEquals(diaEmMs("2026-12-18"), Date.parse("2026-12-18T00:00:00Z"));
  assertEquals(diaEmMs("2026-13-45"), null);
});

Deno.test("serieDiaria preenche os dias sem registro com zero", () => {
  const agora = Date.parse("2026-12-18T12:00:00Z");
  const serie = serieDiaria({ "2026-12-18": 5, "2026-12-16": 3 }, 3, agora);
  assertEquals(serie, [
    { date: "2026-12-16", value: 3 },
    { date: "2026-12-17", value: 0 },
    { date: "2026-12-18", value: 5 },
  ]);
});

Deno.test("serieDiaria devolve vazio com periodo invalido", () => {
  assertEquals(serieDiaria({}, 0), []);
  assertEquals(serieDiaria({}, NaN), []);
  assertEquals(serieDiaria({}, -5), []);
});

Deno.test("serieDiaria nunca devolve NaN", () => {
  const serie = serieDiaria({ "2026-12-18": NaN }, 1, Date.parse("2026-12-18T12:00:00Z"));
  assertEquals(serie[0].value, 0);
});

Deno.test("regressao devolve null com menos de dois pontos", () => {
  assertEquals(regressao([{ date: "2026-12-18", value: 5 }]), null);
  assertEquals(regressao([]), null);
});

Deno.test("regressao devolve null sem variacao no eixo X", () => {
  assertEquals(
    regressao([
      { date: "2026-12-18", value: 1 },
      { date: "2026-12-18", value: 9 },
    ]),
    null
  );
});

Deno.test("regressao acerta reta crescente", () => {
  const r = regressao([
    { date: "2026-12-10", value: 10 },
    { date: "2026-12-11", value: 20 },
    { date: "2026-12-12", value: 30 },
  ]);
  assertEquals(r?.slope, 10);
  assertEquals(r?.intercept, 10);
});

Deno.test("regressao usa o dia real e nao a posicao no array", () => {
  // dois dias de intervalo entre os tres pontos: slope real = 5/dia
  const r = regressao([
    { date: "2026-12-10", value: 10 },
    { date: "2026-12-12", value: 20 },
    { date: "2026-12-14", value: 30 },
  ]);
  assertEquals(r?.slope, 5);
});

Deno.test("confianca devolve zero com periodo zero", () => {
  assertEquals(confianca(5, 0, 0.9), 0);
});

Deno.test("confianca cresce com a cobertura do periodo", () => {
  const baixa = confianca(3, 30, 0.9);
  const alta = confianca(30, 30, 0.9);
  assertEquals(alta > baixa, true);
});

Deno.test("confianca nunca passa do teto", () => {
  assertEquals(confianca(1000, 30, 0.85) <= 0.85, true);
});

Deno.test("classificarTendencia respeita o minimo", () => {
  assertEquals(classificarTendencia(2, 1), "increasing");
  assertEquals(classificarTendencia(-2, 1), "decreasing");
  assertEquals(classificarTendencia(0.5, 1), "stable");
  assertEquals(classificarTendencia(NaN, 1), "stable");
});

Deno.test("prever projeta para frente do ultimo dia", () => {
  const pontos = serieDiaria(
    { "2026-12-16": 10, "2026-12-17": 20, "2026-12-18": 30 },
    3,
    Date.parse("2026-12-18T12:00:00Z")
  );
  const r = prever(pontos, 3, {
    horizonte: 2,
    minimo: 1,
    teto: 1000,
    tetoConfianca: 0.9,
  });
  assertEquals(r?.previsao, 50);
  assertEquals(r?.tendencia, "increasing");
});

Deno.test("prever nunca devolve valor negativo", () => {
  const pontos = serieDiaria(
    { "2026-12-16": 30, "2026-12-17": 20, "2026-12-18": 10 },
    3,
    Date.parse("2026-12-18T12:00:00Z")
  );
  const r = prever(pontos, 3, { horizonte: 5, minimo: 1, teto: 1000, tetoConfianca: 0.9 });
  assertEquals(r?.previsao, 0);
  assertEquals(r?.tendencia, "decreasing");
});

Deno.test("prever respeita o teto", () => {
  const pontos = serieDiaria(
    { "2026-12-16": 50, "2026-12-17": 70, "2026-12-18": 90 },
    3,
    Date.parse("2026-12-18T12:00:00Z")
  );
  const r = prever(pontos, 3, { horizonte: 5, minimo: 0.5, teto: 100, tetoConfianca: 0.8 });
  assertEquals(r?.previsao, 100);
});

Deno.test("prever devolve null sem serie valida", () => {
  assertEquals(prever([], 5, { horizonte: 7, minimo: 1, teto: 100, tetoConfianca: 0.9 }), null);
});

Deno.test("normalizarMetricas aceita lista, string e recusa o resto", () => {
  assertEquals(normalizarMetricas(["activity", "violations"]), ["activity", "violations"]);
  assertEquals(normalizarMetricas("activity"), ["activity"]);
  assertEquals(normalizarMetricas("produtividade"), ["activity", "violations", "productivity"]);
  assertEquals(normalizarMetricas(null), ["activity", "violations", "productivity"]);
});

Deno.test("normalizarMetricas remove duplicatas", () => {
  assertEquals(normalizarMetricas(["activity", "activity"]), ["activity"]);
});

Deno.test("normalizarHorizonte cai no padrao com valor invalido", () => {
  assertEquals(normalizarHorizonte("abc"), HORIZONTE_PADRAO_DIAS);
  assertEquals(normalizarHorizonte(0), HORIZONTE_PADRAO_DIAS);
  assertEquals(normalizarHorizonte(undefined), HORIZONTE_PADRAO_DIAS);
});

Deno.test("normalizarHorizonte aceita e limita valor valido", () => {
  assertEquals(normalizarHorizonte(14), 14);
  assertEquals(normalizarHorizonte("7"), 7);
  assertEquals(normalizarHorizonte(1000), HORIZONTE_MAXIMO_DIAS);
});

Deno.test("horizonte como string nao concatena no ponto previsto", () => {
  const pontos = serieDiaria(
    { "2026-12-16": 10, "2026-12-17": 10, "2026-12-18": 10 },
    3,
    Date.parse("2026-12-18T12:00:00Z")
  );
  const r = prever(pontos, 3, {
    horizonte: normalizarHorizonte("7"),
    minimo: 1,
    teto: 1000,
    tetoConfianca: 0.9,
  });
  assertEquals(r?.previsao, 10);
});
