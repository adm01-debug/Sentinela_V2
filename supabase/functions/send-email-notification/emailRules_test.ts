import { assertEquals } from "jsr:@std/assert@1";
import {
  assuntoSeguro,
  corpoDoEmail,
  destinatarios,
  emailValido,
  escaparHtml,
  montarMensagem,
  MAX_DESTINATARIOS,
  resultadoDoProvedor,
  destinatarioDoTeste,
} from "./emailRules.ts";

Deno.test("email plausivel passa e lixo nao", () => {
  assertEquals(emailValido("a@b.com"), true);
  assertEquals(emailValido("a@b"), false);
  assertEquals(emailValido(""), false);
  assertEquals(emailValido({ email: "a@b.com" }), false);
});

Deno.test("destinatarios deduplicam ignorando caixa", () => {
  const r = destinatarios(["A@b.com", "a@B.com"]);
  assertEquals(r.validos, ["A@b.com"]);
  assertEquals(r.invalidos, 1);
});

Deno.test("destinatarios respeitam o teto", () => {
  const muitos = Array.from({ length: MAX_DESTINATARIOS + 5 }, (_, i) => `u${i}@b.com`);
  const r = destinatarios(muitos);
  assertEquals(r.validos.length, MAX_DESTINATARIOS);
  assertEquals(r.invalidos, 5);
});

Deno.test("destinatario unico tambem e aceito", () => {
  assertEquals(destinatarios("a@b.com").validos, ["a@b.com"]);
});

Deno.test("assunto com quebra de linha vira uma linha", () => {
  assertEquals(assuntoSeguro("Oi\r\nBcc: x@y.com"), "Oi Bcc: x@y.com");
});

Deno.test("assunto vazio e recusado", () => {
  assertEquals(assuntoSeguro("   "), null);
});

Deno.test("escape neutraliza tag", () => {
  assertEquals(escaparHtml('<img src=x onerror="a">'), "&lt;img src=x onerror=&quot;a&quot;&gt;");
});

Deno.test("texto puro vira html escapado", () => {
  assertEquals(
    corpoDoEmail(null, "<script>x</script>", "s").html,
    "<p>&lt;script&gt;x&lt;/script&gt;</p>"
  );
});

Deno.test("texto puro preserva quebra de linha como br", () => {
  assertEquals(corpoDoEmail(undefined, "a\nb", "s").html, "<p>a<br>b</p>");
});

Deno.test("html explicito e mantido", () => {
  const r = corpoDoEmail("<b>ok</b>", null, "s");
  assertEquals(r.html, "<b>ok</b>");
  assertEquals(r.text, null);
});

Deno.test("montar exige destinatario valido", () => {
  assertEquals("erro" in montarMensagem({ to: "x", subject: "s" }), true);
});

Deno.test("montar exige assunto", () => {
  assertEquals("erro" in montarMensagem({ to: "a@b.com" }), true);
});

Deno.test("montar usa remetente padrao", () => {
  const r = montarMensagem({ to: "a@b.com", subject: "s" });
  assertEquals("mensagem" in r && r.mensagem.from.includes("noreply@sentinela.app"), true);
});

Deno.test("remetente com quebra de linha e recusado", () => {
  const r = montarMensagem({ to: "a@b.com", subject: "s", from: "x@y.com\r\nBcc: z@w.com" });
  assertEquals("mensagem" in r && r.mensagem.from.includes("\r"), false);
});

Deno.test("provedor 200 devolve id", () => {
  assertEquals(resultadoDoProvedor(200, { id: "abc" }), { ok: true, id: "abc" });
});

Deno.test("provedor 401 nao repassa o status nem vaza o corpo", () => {
  const r = resultadoDoProvedor(401, {
    name: "validation_error",
    message: "API key is invalid xyz",
  });
  assertEquals(r, { ok: false, status: 502, motivo: "validation_error" });
});

Deno.test("corpo nao-JSON do provedor nao derruba", () => {
  const r = resultadoDoProvedor(502, "<html>bad gateway</html>");
  assertEquals(r, { ok: false, status: 502, motivo: "provider_error" });
});

Deno.test("destinatarioDoTeste: aceita um endereco em texto", () => {
  assertEquals(destinatarioDoTeste("  a@b.com "), { to: "a@b.com" });
});

Deno.test("destinatarioDoTeste: aceita lista com um endereco util", () => {
  assertEquals(destinatarioDoTeste(["", "a@b.com"]), { to: "a@b.com" });
});

Deno.test("destinatarioDoTeste: recusa lista vazia", () => {
  assertEquals(destinatarioDoTeste([]), { erro: "teste_destinatario_obrigatorio" });
  assertEquals(destinatarioDoTeste(""), { erro: "teste_destinatario_obrigatorio" });
  assertEquals(destinatarioDoTeste(undefined), { erro: "teste_destinatario_obrigatorio" });
});

Deno.test("destinatarioDoTeste: recusa mais de um endereco", () => {
  assertEquals(destinatarioDoTeste(["a@b.com", "c@d.com"]), { erro: "teste_um_destinatario" });
});
