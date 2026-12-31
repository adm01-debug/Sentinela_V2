import { assertEquals, assert } from "jsr:@std/assert@1";
import {
  CAPTURA_PADRAO_MINUTOS,
  hashUtilizavel,
  listaDeTexto,
  normalizarClassificador,
  normalizarFingerprint,
  normalizarPolitica,
  patternUtilizavel,
  politicaDeCaptura,
} from "./policySyncRules.ts";

Deno.test("producao: enabled true e blur true chegam ao agente", () => {
  const p = politicaDeCaptura({ enabled: true, blur_sensitive: true, interval_minutes: 5 });
  assertEquals(p, { enabled: true, blur_sensitive: true, interval_minutes: 5 });
});

Deno.test("chave sem enabled continua capturando", () => {
  assertEquals(politicaDeCaptura({ blur_sensitive: true }).enabled, true);
});

Deno.test("enabled false e respeitado", () => {
  assertEquals(politicaDeCaptura({ enabled: false }).enabled, false);
});

Deno.test("valor null vira politica padrao fechada mas ligada", () => {
  assertEquals(politicaDeCaptura(null), {
    enabled: true,
    blur_sensitive: false,
    interval_minutes: CAPTURA_PADRAO_MINUTOS,
  });
});

Deno.test("intervalo ausente nao devolve null (agente nao adivinha)", () => {
  const p = politicaDeCaptura({ blur_sensitive: false });
  assertEquals(p.interval_minutes, CAPTURA_PADRAO_MINUTOS);
});

Deno.test("intervalo abaixo do piso sobe para 1 minuto", () => {
  assertEquals(politicaDeCaptura({ interval_minutes: 0 }).interval_minutes, 1);
  assertEquals(politicaDeCaptura({ interval_minutes: -30 }).interval_minutes, 1);
});

Deno.test("intervalo absurdo desce para 24h", () => {
  assertEquals(politicaDeCaptura({ interval_minutes: 999999 }).interval_minutes, 1440);
});

Deno.test("intervalo com fracao e arredondado", () => {
  assertEquals(politicaDeCaptura({ interval_minutes: 2.6 }).interval_minutes, 3);
});

Deno.test("intervalo texto invalido cai no padrao", () => {
  assertEquals(
    politicaDeCaptura({ interval_minutes: "abc" }).interval_minutes,
    CAPTURA_PADRAO_MINUTOS
  );
});

Deno.test("blur so liga com boolean true", () => {
  assertEquals(politicaDeCaptura({ blur_sensitive: "true" }).blur_sensitive, false);
  assertEquals(politicaDeCaptura({ blur_sensitive: 1 }).blur_sensitive, false);
});

Deno.test("listaDeTexto descarta nulo, numero e item vazio", () => {
  assertEquals(listaDeTexto(["a", null, 3, "  ", "b"], 10), ["a", "b"]);
});

Deno.test("listaDeTexto remove duplicado ignorando caixa", () => {
  assertEquals(listaDeTexto(["CPF", "cpf", "CNPJ"], 10), ["CPF", "CNPJ"]);
});

Deno.test("listaDeTexto corta no teto", () => {
  assertEquals(listaDeTexto(["a", "b", "c", "d"], 2), ["a", "b"]);
});

Deno.test("listaDeTexto aceita texto separado por virgula", () => {
  assertEquals(listaDeTexto("cpf, cnpj", 10), ["cpf", "cnpj"]);
});

Deno.test("listaDeTexto com valor que nao e lista devolve vazio", () => {
  assertEquals(listaDeTexto(null, 10), []);
  assertEquals(listaDeTexto({ a: 1 }, 10), []);
});

Deno.test("regex valida e mantida", () => {
  assertEquals(patternUtilizavel("\\d{3}\\.\\d{3}"), "\\d{3}\\.\\d{3}");
});

Deno.test("regex invalida e descartada em vez de travar o agente", () => {
  assertEquals(patternUtilizavel("([a-z"), null);
  assertEquals(patternUtilizavel("*abc"), null);
});

Deno.test("regex gigante e descartada", () => {
  assertEquals(patternUtilizavel("a".repeat(2001)), null);
});

Deno.test("pattern vazio ou nao-texto e null", () => {
  assertEquals(patternUtilizavel("   "), null);
  assertEquals(patternUtilizavel(42), null);
});

Deno.test("hash em caixa alta e espaco e normalizado", () => {
  assertEquals(
    hashUtilizavel("  ABCDEF0123456789ABCDEF0123456789 "),
    "abcdef0123456789abcdef0123456789"
  );
});

Deno.test("hash curto ou com caractere fora de hex e recusado", () => {
  assertEquals(hashUtilizavel("abc"), null);
  assertEquals(hashUtilizavel("z".repeat(64)), null);
  assertEquals(hashUtilizavel(null), null);
});

const codigos = new Map([["c1", "BR_CPF"]]);

Deno.test("politica com classificador resolve o codigo", () => {
  const p = normalizarPolitica(
    { id: "p1", name: "CPF", classifier_id: "c1", severity: "high", action: "block" },
    codigos
  );
  assert(p);
  assertEquals(p.classifier_code, "BR_CPF");
  assertEquals(p.severity, "high");
  assertEquals(p.action, "block");
});

Deno.test("politica sem classificador e sem padrao e descartada", () => {
  assertEquals(normalizarPolitica({ id: "p1", name: "Vazia" }, codigos), null);
});

Deno.test("politica com padrao invalido e sem classificador e descartada", () => {
  assertEquals(normalizarPolitica({ custom_pattern: "([a-z" }, codigos), null);
});

Deno.test("politica so com padrao customizado e mantida", () => {
  const p = normalizarPolitica({ name: "CUSTOM", custom_pattern: "SEGREDO-\\d+" }, codigos);
  assert(p);
  assertEquals(p.classifier_code, null);
});

Deno.test("severidade e acao fora da lista caem no padrao seguro", () => {
  const p = normalizarPolitica(
    { classifier_id: "c1", severity: "gravissima", action: "explodir" },
    codigos
  );
  assert(p);
  assertEquals(p.severity, "medium");
  assertEquals(p.action, "alert");
});

Deno.test("politica sem nome nao vai vazia para o agente", () => {
  const p = normalizarPolitica({ classifier_id: "c1", name: "  " }, codigos);
  assert(p);
  assertEquals(p.name, "Politica sem nome");
});

Deno.test("scope nulo nao estoura no motor do agente", () => {
  const p = normalizarPolitica({ classifier_id: "c1", scope: null }, codigos);
  assert(p);
  assertEquals(p.scope, []);
});

Deno.test("classificador sem pattern executavel e descartado", () => {
  assertEquals(normalizarClassificador({ code: "X", pattern: "((" }), null);
  assertEquals(normalizarClassificador({ code: "", pattern: "\\d" }), null);
});

Deno.test("classificador valido traz code, pattern e defaults", () => {
  const c = normalizarClassificador({
    code: "BR_CPF",
    pattern: "\\d{11}",
    default_severity: "critical",
  });
  assert(c);
  assertEquals(c.code, "BR_CPF");
  assertEquals(c.pattern, "\\d{11}");
  assertEquals(c.default_severity, "critical");
  assertEquals(c.default_action, "alert");
});

Deno.test("fingerprint sem hash utilizavel e descartado", () => {
  assertEquals(normalizarFingerprint({ chunk_hash: "xpto" }), null);
});

Deno.test("fingerprint normaliza hash e indices negativos", () => {
  const f = normalizarFingerprint({
    chunk_hash: "A".repeat(64),
    chunk_index: -3,
    total_chunks: 0,
    severity: "alta",
  });
  assert(f);
  assertEquals(f.chunk_hash, "a".repeat(64));
  assertEquals(f.chunk_index, 0);
  assertEquals(f.total_chunks, 1);
  assertEquals(f.severity, "high");
});

Deno.test("fingerprint sem nome nao vai vazio", () => {
  const f = normalizarFingerprint({ chunk_hash: "b".repeat(64), document_name: "  " });
  assert(f);
  assertEquals(f.document_name, "Documento");
});
