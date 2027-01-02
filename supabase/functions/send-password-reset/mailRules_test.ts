import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  ASSUNTO_RESET,
  corpoDoEmail,
  emailValido,
  escaparAtributo,
  normalizarEmail,
  siteSeguro,
  urlDoReset,
  usuarioInexistente,
} from "./mailRules.ts";

Deno.test("siteSeguro devolve o padrao quando nao informado", () => {
  assertEquals(siteSeguro(undefined), "https://sentinela-v2-promo-brindes-2027.vercel.app");
  assertEquals(siteSeguro(""), "https://sentinela-v2-promo-brindes-2027.vercel.app");
  assertEquals(siteSeguro(null), "https://sentinela-v2-promo-brindes-2027.vercel.app");
});

Deno.test("siteSeguro remove barra final duplicada", () => {
  assertEquals(siteSeguro("https://app.exemplo.com///"), "https://app.exemplo.com");
});

Deno.test("siteSeguro recusa esquema perigoso", () => {
  assertEquals(
    siteSeguro("javascript:alert(1)"),
    "https://sentinela-v2-promo-brindes-2027.vercel.app"
  );
  assertEquals(
    siteSeguro("data:text/html,<script>"),
    "https://sentinela-v2-promo-brindes-2027.vercel.app"
  );
});

Deno.test("siteSeguro recusa valor que nao e URL", () => {
  assertEquals(siteSeguro("nao-e-url"), "https://sentinela-v2-promo-brindes-2027.vercel.app");
});

Deno.test("urlDoReset monta o caminho uma vez so", () => {
  assertEquals(urlDoReset("https://app.exemplo.com/"), "https://app.exemplo.com/reset-password");
});

Deno.test("emailValido aceita endereco comum", () => {
  assertEquals(emailValido("joao@empresa.com.br"), true);
  assertEquals(emailValido("  joao@empresa.com  "), true);
});

Deno.test("emailValido recusa vazio, sem arroba e com espaco", () => {
  assertEquals(emailValido(""), false);
  assertEquals(emailValido("joao-empresa.com"), false);
  assertEquals(emailValido("jo ao@empresa.com"), false);
  assertEquals(emailValido(null), false);
});

Deno.test("emailValido recusa injecao de cabecalho", () => {
  assertEquals(emailValido("joao@empresa.com\r\nBcc: vitima@x.com"), false);
  assertEquals(emailValido("joao@empresa.com,outra@x.com"), false);
});

Deno.test("emailValido recusa dominio sem ponto", () => {
  assertEquals(emailValido("joao@empresa"), false);
});

Deno.test("normalizarEmail devolve null para invalido", () => {
  assertEquals(normalizarEmail("lixo"), null);
});

Deno.test("normalizarEmail baixa caixa e apara espaco", () => {
  assertEquals(normalizarEmail("  Joao@Empresa.COM "), "joao@empresa.com");
});

Deno.test("usuarioInexistente reconhece erro do Supabase", () => {
  assertEquals(usuarioInexistente({ message: "User not found" }), true);
  assertEquals(usuarioInexistente({ message: "user NOT FOUND" }), true);
  assertEquals(usuarioInexistente({ status: 404 }), true);
});

Deno.test("usuarioInexistente recusa erro generico", () => {
  assertEquals(usuarioInexistente({ message: "database error", status: 500 }), false);
  assertEquals(usuarioInexistente(null), false);
});

Deno.test("escaparAtributo neutraliza aspas e marcacao", () => {
  assertEquals(escaparAtributo('"><script>'), "&quot;&gt;&lt;script&gt;");
});

Deno.test("corpoDoEmail escapa o link em todos os pontos", () => {
  const html = corpoDoEmail("https://x.com/reset?a=1&b=2");
  assertEquals(html.includes("a=1&amp;b=2"), true);
  assertEquals(html.split("a=1&amp;b=2").length, 4);
  assertEquals(html.includes("a=1&b=2"), false);
});

Deno.test("corpoDoEmail traz o titulo acentuado correto", () => {
  const html = corpoDoEmail("https://x.com/reset");
  assertEquals(html.includes("Redefini\u00e7\u00e3o de Senha"), true);
  assertEquals(html.includes("Ol\u00e1,"), true);
  assertEquals(html.includes("bot\u00e3o"), true);
});

Deno.test("corpoDoEmail nao tem mojibake", () => {
  const html = corpoDoEmail("https://x.com/reset");
  assertEquals(html.includes("??"), false);
});

Deno.test("ASSUNTO_RESET esta escrito corretamente", () => {
  assertEquals(ASSUNTO_RESET, "Redefini\u00e7\u00e3o de Senha Aprovada");
});
