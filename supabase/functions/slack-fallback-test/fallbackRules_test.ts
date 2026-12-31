import { assertEquals, assert } from "jsr:@std/assert@1";
import {
  ASSUNTO_TESTE,
  corpoDoTeste,
  destinatariosValidos,
  dividirEntrega,
  escaparHtml,
  mascararEmail,
  normalizarModo,
  resumoErroProvedor,
  statusParcial,
  testeBemSucedido,
} from "./fallbackRules.ts";

Deno.test("normalizarModo aceita os cinco modos", () => {
  for (const m of ["real", "timeout", "error_429", "error_500", "partial_failure"]) {
    assertEquals(normalizarModo(m), m);
  }
});

Deno.test("normalizarModo tolera maiuscula e espaco", () => {
  assertEquals(normalizarModo("  ERROR_429 "), "error_429");
});

Deno.test("normalizarModo cai em real para lixo", () => {
  assertEquals(normalizarModo("drop_table"), "real");
  assertEquals(normalizarModo(undefined), "real");
  assertEquals(normalizarModo(42), "real");
});

Deno.test("destinatariosValidos descarta item vazio", () => {
  assertEquals(destinatariosValidos(["a@b.com", "", null, "  ", "c@d.com"]), [
    "a@b.com",
    "c@d.com",
  ]);
});

Deno.test("destinatariosValidos remove duplicado sem diferenciar caixa", () => {
  assertEquals(destinatariosValidos(["A@B.com", "a@b.com"]), ["a@b.com"]);
});

Deno.test("destinatariosValidos recusa quebra de linha", () => {
  assertEquals(destinatariosValidos(["a@b.com\nBcc: x@y.com"]), []);
});

Deno.test("destinatariosValidos aceita string solta", () => {
  assertEquals(destinatariosValidos("a@b.com"), ["a@b.com"]);
});

Deno.test("destinatariosValidos aguenta null e objeto", () => {
  assertEquals(destinatariosValidos(null), []);
  assertEquals(destinatariosValidos({ a: 1 }), []);
});

Deno.test("dividirEntrega com 1 entrega o unico", () => {
  assertEquals(dividirEntrega(1), { entregues: 1, falhos: 0 });
});

Deno.test("dividirEntrega com 4 divide ao meio", () => {
  assertEquals(dividirEntrega(4), { entregues: 2, falhos: 2 });
});

Deno.test("dividirEntrega com 3 entrega a maioria", () => {
  assertEquals(dividirEntrega(3), { entregues: 2, falhos: 1 });
});

Deno.test("dividirEntrega com 0 nao inventa entrega", () => {
  assertEquals(dividirEntrega(0), { entregues: 0, falhos: 0 });
});

Deno.test("statusParcial: tudo ok e 200", () => {
  assertEquals(statusParcial(3, 3), 200);
});

Deno.test("statusParcial: parte ok e 207", () => {
  assertEquals(statusParcial(2, 3), 207);
});

Deno.test("statusParcial: nada ok e 502", () => {
  assertEquals(statusParcial(0, 3), 502);
  assertEquals(statusParcial(0, 0), 502);
});

Deno.test("testeBemSucedido no modo real depende do envio", () => {
  assertEquals(testeBemSucedido("real", 1, 1), false);
});

Deno.test("testeBemSucedido no partial passa quando parte entrou", () => {
  assert(testeBemSucedido("partial_failure", 2, 3));
});

Deno.test("testeBemSucedido no partial falha quando nada entrou", () => {
  assertEquals(testeBemSucedido("partial_failure", 0, 3), false);
});

Deno.test("mascararEmail preserva o dominio", () => {
  assertEquals(mascararEmail("joaquim@promo.com"), "jo*****@promo.com");
});

Deno.test("mascararEmail esconde endereco curto", () => {
  assertEquals(mascararEmail("ab@x.com"), "ab***@x.com");
});

Deno.test("mascararEmail aguenta valor invalido", () => {
  assertEquals(mascararEmail("semarroba"), "***");
  assertEquals(mascararEmail("" as string), "***");
});

Deno.test("resumoErroProvedor colapsa espaco e corta", () => {
  const resumo = resumoErroProvedor("a\n\n  b   c" + "x".repeat(500));
  assert(!resumo.includes("\n"));
  assert(resumo.length <= 200);
});

Deno.test("resumoErroProvedor com vazio vira texto legivel", () => {
  assertEquals(resumoErroProvedor(""), "provedor sem resposta");
});

Deno.test("escaparHtml neutraliza marcacao", () => {
  assertEquals(escaparHtml("<img src=x onerror=alert(1)>"), "&lt;img src=x onerror=alert(1)&gt;");
});

Deno.test("corpoDoTeste escapa o e-mail do disparador", () => {
  const html = corpoDoTeste("<script>alert(1)</script>", new Date("2026-12-17T12:00:00Z"));
  assertEquals(html.includes("<script>"), false);
  assert(html.includes("&lt;script&gt;"));
});

Deno.test("corpoDoTeste nao tem mojibake", () => {
  const html = corpoDoTeste("a@b.com", new Date());
  assertEquals(html.includes("??"), false);
});

Deno.test("corpoDoTeste traz o acento correto", () => {
  const html = corpoDoTeste("a@b.com", new Date());
  assert(html.includes("Este \u00e9 um"));
  assert(html.includes("voc\u00ea"));
});

Deno.test("corpoDoTeste aguenta data invalida", () => {
  const html = corpoDoTeste("a@b.com", new Date("nao-e-data"));
  assertEquals(html.includes("Invalid Date"), false);
});

Deno.test("ASSUNTO_TESTE esta escrito corretamente", () => {
  assertEquals(ASSUNTO_TESTE, "[TESTE] Fallback Resend - SecureWatch");
});
