import { assertEquals } from "jsr:@std/assert@1";
import {
  MAX_BLOCOS,
  mensagemDoSlack,
  resultadoDoSlack,
  webhookAceito,
  webhookEscolhido,
} from "./slackRules.ts";

const bom = "https://hooks.slack.com/services/T00000000/B00000000/abcdefghijklmnopqrstu";

Deno.test("webhook oficial do Slack e aceito", () => {
  assertEquals(webhookAceito(bom), bom);
});

Deno.test("SSRF em metadata e recusado", () => {
  assertEquals(webhookAceito("http://169.254.169.254/latest/meta-data"), null);
});

Deno.test("dominio parecido do Slack e recusado", () => {
  assertEquals(webhookAceito("https://hooks.slack.com.evil.com/services/x"), null);
});

Deno.test("https para outro host e recusado", () => {
  assertEquals(webhookAceito("https://example.com/services/abcdefghijklmnopqrstu"), null);
});

Deno.test("corpo invalido cai no secret sem marcar descarte", () => {
  const r = webhookEscolhido("http://169.254.169.254/", bom);
  assertEquals(r, { url: bom, descartada: true });
});

Deno.test("corpo valido vence o secret", () => {
  const outro = "https://hooks.slack.com/services/T11111111/B11111111/zyxwvutsrqponmlkjihg";
  assertEquals(webhookEscolhido(outro, bom).url, outro);
});

Deno.test("sem nada configurado devolve null", () => {
  assertEquals(webhookEscolhido(undefined, undefined).url, null);
});

Deno.test("mensagem vazia e recusada", () => {
  assertEquals(mensagemDoSlack({ message: "   " }), null);
});

Deno.test("mensagem objeto nao vira texto", () => {
  assertEquals(mensagemDoSlack({ message: { a: 1 } }), null);
});

Deno.test("text e aceito como alternativa", () => {
  assertEquals(mensagemDoSlack({ text: "oi" })?.text, "oi");
});

Deno.test("blocks acima do teto sao cortados", () => {
  const blocos = Array.from({ length: MAX_BLOCOS + 10 }, () => ({ type: "divider" }));
  assertEquals(mensagemDoSlack({ message: "x", blocks: blocos })?.blocks?.length, MAX_BLOCOS);
});

Deno.test("channel em branco vira null", () => {
  assertEquals(mensagemDoSlack({ message: "x", channel: "  " })?.channel, null);
});

Deno.test("200 com ok e sucesso", () => {
  assertEquals(resultadoDoSlack(200, "ok"), { ok: true });
});

Deno.test("200 sem corpo e sucesso", () => {
  assertEquals(resultadoDoSlack(200, ""), { ok: true });
});

Deno.test("200 com no_service e falha", () => {
  assertEquals(resultadoDoSlack(200, "no_service"), {
    ok: false,
    status: 502,
    motivo: "no_service",
  });
});

Deno.test("404 do Slack nao repassa o status", () => {
  const r = resultadoDoSlack(404, "not_found");
  assertEquals(r.ok, false);
});
