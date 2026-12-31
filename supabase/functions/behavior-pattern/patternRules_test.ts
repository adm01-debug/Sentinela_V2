import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  PERIODO_MAXIMO_DIAS,
  PERIODO_PADRAO_DIAS,
  compararSemanas,
  diaDaSemanaLocal,
  diaLocal,
  distribuicaoPorHora,
  faixaHoraria,
  fimDeSemanaPesado,
  horaLocal,
  inicioDaJanela,
  mediaValida,
  normalizarPeriodo,
  razaoDeProdutividade,
} from "./patternRules.ts";

Deno.test("normalizarPeriodo mantem valor inteiro valido", () => {
  assertEquals(normalizarPeriodo(30), { dias: 30, ajustado: false });
});

Deno.test("normalizarPeriodo cai no padrao para NaN, zero e negativo", () => {
  assertEquals(normalizarPeriodo(NaN).dias, PERIODO_PADRAO_DIAS);
  assertEquals(normalizarPeriodo(0).dias, PERIODO_PADRAO_DIAS);
  assertEquals(normalizarPeriodo(-5).dias, PERIODO_PADRAO_DIAS);
  assertEquals(normalizarPeriodo("lixo").dias, PERIODO_PADRAO_DIAS);
});

Deno.test("normalizarPeriodo aceita string numerica", () => {
  assertEquals(normalizarPeriodo("7"), { dias: 7, ajustado: false });
});

Deno.test("normalizarPeriodo trunca fracao e sinaliza ajuste", () => {
  assertEquals(normalizarPeriodo(12.7), { dias: 12, ajustado: true });
});

Deno.test("normalizarPeriodo limita acima do teto", () => {
  assertEquals(normalizarPeriodo(10000), { dias: PERIODO_MAXIMO_DIAS, ajustado: true });
});

Deno.test("inicioDaJanela recua exatamente os dias pedidos", () => {
  const agora = Date.parse("2026-12-18T12:00:00Z");
  assertEquals(inicioDaJanela(10, agora), "2026-12-08T12:00:00.000Z");
});

Deno.test("horaLocal usa Brasilia e nao o fuso do isolate", () => {
  // 11h UTC = 8h em Sao Paulo
  assertEquals(horaLocal("2026-12-18T11:00:00Z"), 8);
  // 02h UTC = 23h do dia anterior em Sao Paulo
  assertEquals(horaLocal("2026-12-18T02:00:00Z"), 23);
});

Deno.test("horaLocal devolve null para data invalida", () => {
  assertEquals(horaLocal(""), null);
  assertEquals(horaLocal("nao-e-data"), null);
});

Deno.test("diaLocal vira o dia no fuso de Brasilia", () => {
  assertEquals(diaLocal("2026-12-18T02:00:00Z"), "2026-12-17");
  assertEquals(diaLocal("2026-12-18T15:00:00Z"), "2026-12-18");
});

Deno.test("diaDaSemanaLocal considera o dia local", () => {
  // 02h UTC de sabado = sexta 23h em Sao Paulo
  assertEquals(diaDaSemanaLocal("2026-12-19T02:00:00Z"), 5);
});

Deno.test("distribuicaoPorHora ignora nulos e invalidos", () => {
  const mapa = distribuicaoPorHora(["2026-12-18T11:00:00Z", "2026-12-18T11:30:00Z", null, "lixo"]);
  assertEquals(mapa, { 8: 2 });
});

Deno.test("faixaHoraria devolve null sem horas relevantes", () => {
  assertEquals(faixaHoraria({}, 0), null);
});

Deno.test("faixaHoraria ignora acesso isolado de madrugada", () => {
  const dist: Record<number, number> = { 8: 10, 9: 12, 10: 11, 11: 9, 3: 1 };
  const faixa = faixaHoraria(dist, 100);
  assertEquals(faixa?.inicio, 8);
  assertEquals(faixa?.fim, 11);
});

Deno.test("faixaHoraria mantem bloco unico quando ha so um", () => {
  const faixa = faixaHoraria({ 14: 5, 15: 6, 16: 4 }, 100);
  assertEquals(faixa?.inicio, 14);
  assertEquals(faixa?.fim, 16);
});

Deno.test("faixaHoraria prefere o maior bloco contiguo", () => {
  const dist: Record<number, number> = { 6: 1, 7: 1, 8: 40, 9: 41, 10: 39, 20: 3 };
  const faixa = faixaHoraria(dist, 200);
  assertEquals(faixa?.inicio, 8);
  assertEquals(faixa?.fim, 10);
});

Deno.test("razaoDeProdutividade devolve null quando nao ha tempo", () => {
  assertEquals(razaoDeProdutividade(0, 0), null);
  assertEquals(razaoDeProdutividade(null, null), null);
});

Deno.test("razaoDeProdutividade calcula porcentagem", () => {
  assertEquals(razaoDeProdutividade(30, 70), 30);
  assertEquals(razaoDeProdutividade(100, 0), 100);
});

Deno.test("razaoDeProdutividade recusa valor nao numerico", () => {
  assertEquals(razaoDeProdutividade("abc", 10), null);
});

Deno.test("mediaValida ignora NaN", () => {
  assertEquals(mediaValida([10, NaN, 20]), 15);
});

Deno.test("mediaValida devolve zero para lista vazia ou so invalidos", () => {
  assertEquals(mediaValida([]), 0);
  assertEquals(mediaValida([NaN, NaN]), 0);
});

Deno.test("fimDeSemanaPesado nao dispara com uso normal", () => {
  const r = fimDeSemanaPesado({ 0: 2, 1: 20, 2: 21, 3: 20, 6: 2 }, 30);
  assertEquals(r.pesado, false);
});

Deno.test("fimDeSemanaPesado dispara quando o fim de semana supera 30% do dia util", () => {
  const r = fimDeSemanaPesado({ 0: 15, 1: 10, 2: 10, 3: 10, 6: 15 }, 30);
  assertEquals(r.pesado, true);
});

Deno.test("fimDeSemanaPesado dispara quando so ha fim de semana", () => {
  const r = fimDeSemanaPesado({ 0: 5, 6: 3 }, 30);
  assertEquals(r.pesado, true);
});

Deno.test("fimDeSemanaPesado nao dispara sem dado algum", () => {
  assertEquals(fimDeSemanaPesado({}, 30).pesado, false);
});

Deno.test("fimDeSemanaPesado nao divide por zero com periodo zero", () => {
  assertEquals(fimDeSemanaPesado({ 1: 5 }, 0).pesado, false);
});

Deno.test("compararSemanas exige 7 dias", () => {
  assertEquals(compararSemanas([10, 20, 30]), { delta: 0, confiavel: false });
  assertEquals(compararSemanas([]).confiavel, false);
});

Deno.test("compararSemanas compara a primeira e a ultima semana", () => {
  const r = compararSemanas([50, 50, 50, 50, 50, 50, 50, 60, 60, 60, 60, 60, 60, 60]);
  assertEquals(r.confiavel, true);
  assertEquals(r.delta, 10);
});

Deno.test("compararSemanas ignora NaN na media", () => {
  const r = compararSemanas([NaN, NaN, NaN, NaN, NaN, NaN, NaN, 30, 30, 30, 30, 30, 30, 30]);
  assertEquals(r.delta, 30);
});
