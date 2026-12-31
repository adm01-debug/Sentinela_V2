import { assertEquals } from "jsr:@std/assert@1";
import {
  linhasDoUpsert,
  lotes,
  motivoDaMeta,
  proximaPagina,
  resumoDaSincronizacao,
  templatesDaPagina,
} from "./templateRules.ts";

Deno.test("template sem nome e descartado", () => {
  const r = templatesDaPagina({ data: [{ id: "1", name: "a" }, { id: "2" }] });
  assertEquals(r.templates.length, 1);
  assertEquals(r.descartados, 1);
});

Deno.test("data que nao e lista nao derruba", () => {
  assertEquals(templatesDaPagina({ data: "x" }).templates.length, 0);
});

Deno.test("padroes de idioma e status", () => {
  const r = templatesDaPagina({ data: [{ id: "1", name: "a" }] });
  assertEquals(r.templates[0].language, "pt_BR");
  assertEquals(r.templates[0].status, "pending");
});

Deno.test("proxima pagina oficial e aceita", () => {
  const next = "https://graph.facebook.com/v18.0/123/message_templates?after=abc";
  assertEquals(proximaPagina({ paging: { next } }), next);
});

Deno.test("next para outro host e descartado", () => {
  assertEquals(proximaPagina({ paging: { next: "https://evil.com/x" } }), null);
});

Deno.test("next http e descartado", () => {
  assertEquals(proximaPagina({ paging: { next: "http://graph.facebook.com/x" } }), null);
});

Deno.test("sem paging devolve null", () => {
  assertEquals(proximaPagina({}), null);
});

Deno.test("motivo da Meta usa o codigo, nao o texto", () => {
  assertEquals(
    motivoDaMeta(400, { error: { code: 190, message: "Invalid token ABC" } }),
    "meta_error_190"
  );
});

Deno.test("motivo sem codigo usa http", () => {
  assertEquals(motivoDaMeta(502, null), "meta_http_502");
});

Deno.test("lotes respeitam o tamanho", () => {
  assertEquals(
    lotes(Array.from({ length: 250 }, (_, i) => i)).map((l) => l.length),
    [100, 100, 50]
  );
});

Deno.test("linhas do upsert carregam updated_at", () => {
  const linhas = linhasDoUpsert(
    [{ template_id: "1", name: "a", language: "pt_BR", status: "approved", category: null }],
    "2026-01-01T00:00:00.000Z"
  );
  assertEquals(linhas[0].updated_at, "2026-01-01T00:00:00.000Z");
});

Deno.test("tudo certo responde 200", () => {
  const r = resumoDaSincronizacao({
    paginas: 1,
    recebidos: 3,
    descartados: 0,
    gravados: 3,
    falhas: 0,
    truncada: false,
  });
  assertEquals(r.status, 200);
});

Deno.test("falha parcial responde 207 com motivo", () => {
  const r = resumoDaSincronizacao({
    paginas: 2,
    recebidos: 5,
    descartados: 1,
    gravados: 3,
    falhas: 1,
    truncada: true,
  });
  assertEquals(r.status, 207);
  assertEquals(r.body.reasons, ["partial_upsert", "invalid_templates", "pagination_truncated"]);
});
