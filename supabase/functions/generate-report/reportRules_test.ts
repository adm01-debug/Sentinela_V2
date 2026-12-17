import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  dataValida,
  fimDoDia,
  inicioDoDia,
  normalizarPeriodo,
  razaoDeProdutividade,
  resolverTipo,
  somar,
  tituloDoRelatorio,
} from "./reportRules.ts";

Deno.test("resolverTipo aceita os tipos calculaveis", () => {
  assertEquals(resolverTipo("productivity"), "productivity");
  assertEquals(resolverTipo("violations"), "violations");
  assertEquals(resolverTipo("activity"), "activity");
  assertEquals(resolverTipo("keystroke"), "keystroke");
  assertEquals(resolverTipo("attendance"), "attendance");
  assertEquals(resolverTipo("summary"), "summary");
});

Deno.test("resolverTipo tolera caixa e espaco", () => {
  assertEquals(resolverTipo("  Productivity "), "productivity");
  assertEquals(resolverTipo("ATTENDANCE"), "attendance");
});

Deno.test("resolverTipo traduz os rotulos que o front manda", () => {
  // CustomReportsPage usa este select e scheduled_reports.report_type tambem.
  assertEquals(resolverTipo("custom"), "summary");
  assertEquals(resolverTipo("security"), "violations");
  assertEquals(resolverTipo("produtividade"), "productivity");
  assertEquals(resolverTipo("presenca"), "attendance");
});

Deno.test("resolverTipo recusa valor sem calculo", () => {
  // Antes esses valores gravavam linha vazia com status completed.
  assertEquals(resolverTipo("inventado"), null);
  assertEquals(resolverTipo(""), null);
  assertEquals(resolverTipo("   "), null);
  assertEquals(resolverTipo(null), null);
  assertEquals(resolverTipo(42), null);
  assertEquals(resolverTipo(undefined), null);
});

Deno.test("inicioDoDia devolve YYYY-MM-DD, nunca ISO completo", () => {
  assertEquals(inicioDoDia("2026-12-17T04:00:00.000Z"), "2026-12-17");
  assertEquals(inicioDoDia("2026-12-17"), "2026-12-17");
});

Deno.test("inicioDoDia recusa data invalida", () => {
  assertEquals(inicioDoDia("2026-13-45"), null);
  assertEquals(inicioDoDia(""), null);
  assertEquals(inicioDoDia(undefined), null);
});

Deno.test("fimDoDia devolve YYYY-MM-DD", () => {
  assertEquals(fimDoDia("2026-12-17T23:59:59.000Z"), "2026-12-17");
  assertEquals(fimDoDia("2026-12-17"), "2026-12-17");
});

Deno.test("dataValida distingue lixo de data", () => {
  assertEquals(dataValida("2026-12-17"), true);
  assertEquals(dataValida("nao-e-data"), false);
  assertEquals(dataValida(null), false);
});

Deno.test("normalizarPeriodo usa 30 dias quando nada vem", () => {
  const agora = new Date("2026-12-17T12:00:00.000Z");
  const p = normalizarPeriodo(undefined, undefined, agora)!;
  assertEquals(p.fim, "2026-12-17T12:00:00.000Z");
  assertEquals(p.inicio, "2026-11-17T12:00:00.000Z");
});

Deno.test("normalizarPeriodo com so o fim conta 30 dias para tras dele", () => {
  const agora = new Date("2026-12-17T12:00:00.000Z");
  const p = normalizarPeriodo(undefined, "2026-01-31T00:00:00.000Z", agora)!;
  assertEquals(p.fim, "2026-01-31T00:00:00.000Z");
  assertEquals(p.inicio, "2026-01-01T00:00:00.000Z");
});

Deno.test("normalizarPeriodo com so o inicio usa agora como fim", () => {
  const agora = new Date("2026-12-17T12:00:00.000Z");
  const p = normalizarPeriodo("2026-12-01T00:00:00.000Z", undefined, agora)!;
  assertEquals(p.inicio, "2026-12-01T00:00:00.000Z");
  assertEquals(p.fim, "2026-12-17T12:00:00.000Z");
});

Deno.test("normalizarPeriodo recusa periodo invertido", () => {
  // Antes devolvia zero linha marcado como completed.
  assertEquals(normalizarPeriodo("2026-12-17", "2026-12-01"), null);
});

Deno.test("normalizarPeriodo recusa data invalida", () => {
  assertEquals(normalizarPeriodo("lixo", "2026-12-01"), null);
  assertEquals(normalizarPeriodo("2026-12-01", "lixo"), null);
});

Deno.test("normalizarPeriodo aceita inicio igual ao fim", () => {
  const p = normalizarPeriodo("2026-12-17", "2026-12-17");
  assertEquals(p !== null, true);
});

Deno.test("razaoDeProdutividade evita NaN em zero", () => {
  assertEquals(razaoDeProdutividade(0, 0), 0);
  assertEquals(razaoDeProdutividade(NaN, 100), 0);
});

Deno.test("razaoDeProdutividade arredonda", () => {
  assertEquals(razaoDeProdutividade(70, 30), 70);
  assertEquals(razaoDeProdutividade(2, 1), 67);
});

Deno.test("somar ignora nulo e NaN", () => {
  assertEquals(
    somar([{ n: 10 }, { n: null }, { n: NaN }, { n: 5 }, { outro: 3 }], "n"),
    15,
  );
});

Deno.test("somar devolve zero para entrada nao-lista", () => {
  assertEquals(somar(null, "n"), 0);
  assertEquals(somar(undefined, "n"), 0);
});

Deno.test("tituloDoRelatorio usa o nome quando existe", () => {
  const p = { inicio: "2026-12-01T00:00:00.000Z", fim: "2026-12-17T00:00:00.000Z" };
  assertEquals(
    tituloDoRelatorio("Fechamento", "summary", p),
    "Relatorio Fechamento (summary) de 2026-12-01 a 2026-12-17",
  );
});

Deno.test("tituloDoRelatorio omite nome vazio", () => {
  const p = { inicio: "2026-12-01T00:00:00.000Z", fim: "2026-12-17T00:00:00.000Z" };
  assertEquals(
    tituloDoRelatorio("   ", "productivity", p),
    "Relatorio productivity de 2026-12-01 a 2026-12-17",
  );
});
