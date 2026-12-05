import { assertEquals, assertStringIncludes } from "jsr:@std/assert@1";
import { buildViolationEmail, escapeHtml, resolveLocale } from "./violationEmail.ts";

Deno.test("resolveLocale cobre os tres idiomas e cai em pt-BR", () => {
  assertEquals(resolveLocale("pt-BR"), "pt-BR");
  assertEquals(resolveLocale("pt"), "pt-BR");
  assertEquals(resolveLocale("en-US"), "en-US");
  assertEquals(resolveLocale("en"), "en-US");
  assertEquals(resolveLocale("es-419"), "es");
  assertEquals(resolveLocale("fr"), "pt-BR");
  assertEquals(resolveLocale(null), "pt-BR");
  assertEquals(resolveLocale(undefined), "pt-BR");
});

Deno.test("assunto muda de idioma", () => {
  const base = { violationType: "clipboard-pii", severity: "high" };
  assertStringIncludes(buildViolationEmail(base, "pt-BR").subject, "Violação");
  assertStringIncludes(buildViolationEmail(base, "en-US").subject, "Violation");
  assertStringIncludes(buildViolationEmail(base, "es").subject, "Infracción");
});

Deno.test("rotulos do corpo acompanham o idioma", () => {
  const base = { employeeName: "Ana", violationType: "x", severity: "low", policyName: "P" };
  assertStringIncludes(buildViolationEmail(base, "pt-BR").html, "Funcionário");
  assertStringIncludes(buildViolationEmail(base, "en-US").html, "Employee");
  assertStringIncludes(buildViolationEmail(base, "es").html, "Empleado");
});

Deno.test("nome com HTML nao injeta marcacao no e-mail", () => {
  const { html } = buildViolationEmail({
    employeeName: '<img src=x onerror="alert(1)">',
    violationType: "x",
    severity: "low",
    policyName: "<b>P</b>",
  });
  assertEquals(html.includes("<img"), false);
  assertStringIncludes(html, "&lt;img");
  assertEquals(html.includes("<b>"), false);
});

Deno.test("escapeHtml cobre os cinco caracteres", () => {
  assertEquals(escapeHtml(`<>&"'`), "&lt;&gt;&amp;&quot;&#39;");
});

Deno.test("descricao ausente nao gera paragrafo vazio", () => {
  const { html } = buildViolationEmail({ violationType: "x", severity: "low" }, "pt-BR");
  assertEquals(html.includes("<p></p>"), false);
});
