import { assertEquals } from "jsr:@std/assert@1";
import {
  buscaLiteral,
  dataFiltro,
  filtroAtivo,
  filtrosDeLog,
  limiteDeLeitura,
  LIMITE_MAXIMO,
  LIMITE_PADRAO,
  respostaDeFalha,
  textoFiltro,
} from "./logRules.ts";

Deno.test("texto de filtro recusa objeto", () => {
  assertEquals(textoFiltro({ a: 1 }), null);
  assertEquals(textoFiltro("  x  "), "x");
});

Deno.test("data invalida e sinalizada", () => {
  assertEquals(dataFiltro("ontem"), { erro: true });
});

Deno.test("data valida vira ISO", () => {
  assertEquals(dataFiltro("2026-01-01T00:00:00Z"), { valor: "2026-01-01T00:00:00.000Z" });
});

Deno.test("data vazia nao e erro", () => {
  assertEquals(dataFiltro(""), { valor: null });
});

Deno.test("busca escapa coringas do ilike", () => {
  assertEquals(buscaLiteral("100%_a"), "100\\%\\_a");
});

Deno.test("busca escapa a barra invertida primeiro", () => {
  assertEquals(buscaLiteral("a\\b"), "a\\\\b");
});

Deno.test("limite fora da faixa e ajustado", () => {
  assertEquals(limiteDeLeitura(0), 1);
  assertEquals(limiteDeLeitura(9999), LIMITE_MAXIMO);
  assertEquals(limiteDeLeitura("abc"), LIMITE_PADRAO);
});

Deno.test("all equivale a sem filtro", () => {
  assertEquals(filtroAtivo("all"), null);
  assertEquals(filtroAtivo("edge-x"), "edge-x");
});

Deno.test("filtros completos sao montados", () => {
  const r = filtrosDeLog({ endpoint: "all", identifierType: "ip", search: "a", limit: 10 });
  assertEquals("erro" in r, false);
});

Deno.test("from depois de to e recusado", () => {
  const r = filtrosDeLog({ from: "2026-02-01T00:00:00Z", to: "2026-01-01T00:00:00Z" });
  assertEquals(r, { erro: "from_after_to" });
});

Deno.test("identifier_type alternativo e aceito", () => {
  const r = filtrosDeLog({ identifier_type: "user" });
  assertEquals("erro" in r || r.identifierType, "user");
});

Deno.test("falha de permissao vira 403 sem vazar mensagem", () => {
  const r = respostaDeFalha(new Error("permission denied for table rate_limit_logs"));
  assertEquals(r.status, 403);
  assertEquals(r.body.error, "internal");
});

Deno.test("falha generica vira 500 com codigo", () => {
  const r = respostaDeFalha(new Error("invalid input syntax for type timestamp"));
  assertEquals(r.status, 500);
  assertEquals(r.body.code, "read_failed");
});
