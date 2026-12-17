import { assertEquals } from "jsr:@std/assert@1";
import {
  duracaoEmMinutos,
  escopoAtendido,
  respostaDoToken,
  validadeDoToken,
  variavelDoEscopo,
} from "./tokenRules.ts";

const agora = Date.parse("2026-01-01T00:00:00.000Z");

Deno.test("duracao pedida aparece na validade", () => {
  assertEquals(validadeDoToken(agora, 5), "2026-01-01T00:05:00.000Z");
});

Deno.test("duracao padrao e 30", () => {
  assertEquals(duracaoEmMinutos(undefined), 30);
  assertEquals(duracaoEmMinutos("lixo"), 30);
});

Deno.test("duracao e limitada entre 5 e 60", () => {
  assertEquals(duracaoEmMinutos(1), 5);
  assertEquals(duracaoEmMinutos(999), 60);
});

Deno.test("duracao aceita string de query", () => {
  assertEquals(duracaoEmMinutos("45"), 45);
});

Deno.test("restricted nao e servido", () => {
  assertEquals(escopoAtendido("restricted"), null);
});

Deno.test("public e temporary sao servidos", () => {
  assertEquals(escopoAtendido("public"), "public");
  assertEquals(escopoAtendido("TEMPORARY"), "temporary");
});

Deno.test("escopo ausente vira public", () => {
  assertEquals(escopoAtendido(null), "public");
});

Deno.test("variavel de ambiente por escopo", () => {
  assertEquals(variavelDoEscopo("public"), "MAPBOX_PUBLIC_TOKEN");
  assertEquals(variavelDoEscopo("temporary"), "MAPBOX_TEMPORARY_TOKEN");
});

Deno.test("resposta carrega a duracao efetiva", () => {
  const r = respostaDoToken("public", "pk.test", 15, agora);
  assertEquals(r.duration_minutes, 15);
  assertEquals(r.expires_at, "2026-01-01T00:15:00.000Z");
});

Deno.test("resposta diz se o token expira", () => {
  assertEquals(respostaDoToken("public", "pk", 30, agora).expira_em, "nao_expira");
  assertEquals(respostaDoToken("temporary", "tk", 30, agora).expira_em, "temporario");
});
