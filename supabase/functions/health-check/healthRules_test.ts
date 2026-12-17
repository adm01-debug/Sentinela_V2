import { assertEquals } from "jsr:@std/assert@1";
import {
  estadoDaPlataforma,
  estadoDoServico,
  opcoesDoCheck,
  paramLigado,
  statusHttpDoEstado,
} from "./healthRules.ts";

Deno.test("servico que responde rapido e healthy", () => {
  assertEquals(estadoDoServico(null, 120), "healthy");
});

Deno.test("servico com erro e unhealthy, mesmo rapido", () => {
  assertEquals(estadoDoServico(new Error("down"), 10), "unhealthy");
});

Deno.test("servico lento e degraded", () => {
  assertEquals(estadoDoServico(null, 2500), "degraded");
});

Deno.test("nenhum servico verificado e healthy", () => {
  assertEquals(estadoDaPlataforma([]), "healthy");
});

Deno.test("tudo healthy", () => {
  assertEquals(estadoDaPlataforma(["healthy", "healthy"]), "healthy");
});

Deno.test("banco fora com storage ok e degraded, nao healthy", () => {
  assertEquals(estadoDaPlataforma(["unhealthy", "healthy"]), "degraded");
});

Deno.test("banco e storage fora e unhealthy", () => {
  assertEquals(estadoDaPlataforma(["unhealthy", "unhealthy"]), "unhealthy");
});

Deno.test("so lento vira degraded", () => {
  assertEquals(estadoDaPlataforma(["degraded", "healthy"]), "healthy");
});

Deno.test("unhealthy tem prioridade sobre degraded", () => {
  assertEquals(estadoDaPlataforma(["degraded", "unhealthy"]), "degraded");
});

Deno.test("healthy responde 200", () => {
  assertEquals(statusHttpDoEstado("healthy"), 200);
});

Deno.test("degraded responde 207, nao 200", () => {
  assertEquals(statusHttpDoEstado("degraded"), 207);
});

Deno.test("unhealthy responde 503", () => {
  assertEquals(statusHttpDoEstado("unhealthy"), 503);
});

Deno.test("parametro aceita true, 1, yes e on", () => {
  assertEquals(paramLigado("true"), true);
  assertEquals(paramLigado("1"), true);
  assertEquals(paramLigado("YES"), true);
  assertEquals(paramLigado(" on "), true);
});

Deno.test("parametro recusa false, zero, lixo e ausente", () => {
  assertEquals(paramLigado("false"), false);
  assertEquals(paramLigado("0"), false);
  assertEquals(paramLigado("xyz"), false);
  assertEquals(paramLigado(null), false);
});

Deno.test("detailed liga banco e storage", () => {
  assertEquals(opcoesDoCheck(new URLSearchParams("detailed=true")), {
    detailed: true,
    includeDb: true,
    includeStorage: true,
  });
});

Deno.test("include_db sozinho nao liga storage", () => {
  assertEquals(opcoesDoCheck(new URLSearchParams("include_db=1")), {
    detailed: false,
    includeDb: true,
    includeStorage: false,
  });
});

Deno.test("parametro invalido e ignorado, nao 400", () => {
  assertEquals(opcoesDoCheck(new URLSearchParams("include_db=banana")), {
    detailed: false,
    includeDb: false,
    includeStorage: false,
  });
});
