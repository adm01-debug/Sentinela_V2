import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  assinarCorpo,
  cabecalhosDaConfiguracao,
  deveTentarDeNovo,
  ehEnderecoInterno,
  eventoAssinado,
  respostaParaLog,
  timeoutSeguro,
  urlDeWebhookValida,
  MAX_RESPOSTA_GUARDADA,
  MAX_TIMEOUT_SEGUNDOS,
} from "./webhookRules.ts";

Deno.test("aceita destino publico https", () => {
  assertEquals(urlDeWebhookValida("https://hooks.slack.com/services/T00/B00/x"), true);
  assertEquals(urlDeWebhookValida("http://erp.empresa.com.br/hook"), true);
});

Deno.test("recusa metadata do provedor (SSRF)", () => {
  assertEquals(urlDeWebhookValida("http://169.254.169.254/latest/meta-data/"), false);
});

Deno.test("recusa rede privada e loopback", () => {
  for (const url of [
    "http://localhost:54321/functions/v1/x",
    "http://127.0.0.1/",
    "http://10.0.0.5/hook",
    "http://172.16.3.4/hook",
    "http://192.168.0.10/hook",
    "http://0.0.0.0/",
    "http://[::1]/hook",
    "http://[fd00::1]/hook",
    "http://100.64.1.1/hook",
  ]) {
    assertEquals(urlDeWebhookValida(url), false, url);
  }
});

Deno.test("aceita 172.x fora da faixa privada", () => {
  assertEquals(urlDeWebhookValida("http://172.32.0.1/hook"), true);
});

Deno.test("recusa esquema nao http, credencial embutida e texto invalido", () => {
  assertEquals(urlDeWebhookValida("file:///etc/passwd"), false);
  assertEquals(urlDeWebhookValida("gopher://x/"), false);
  assertEquals(urlDeWebhookValida("https://user:senha@exemplo.com/hook"), false);
  assertEquals(urlDeWebhookValida("nao e url"), false);
  assertEquals(urlDeWebhookValida(""), false);
  assertEquals(urlDeWebhookValida(null), false);
  assertEquals(urlDeWebhookValida(undefined), false);
});

Deno.test("recusa host interno por sufixo", () => {
  assertEquals(urlDeWebhookValida("http://db.internal/hook"), false);
  assertEquals(urlDeWebhookValida("http://api.local/hook"), false);
  assertEquals(urlDeWebhookValida("http://x.localhost/hook"), false);
});

Deno.test("ehEnderecoInterno desembrulha ipv4 mapeado em ipv6", () => {
  assertEquals(ehEnderecoInterno("[::ffff:127.0.0.1]"), true);
  assertEquals(ehEnderecoInterno("8.8.8.8"), false);
});

Deno.test("timeout fica entre 1 e o teto", () => {
  assertEquals(timeoutSeguro(5), 5);
  assertEquals(timeoutSeguro(0), MAX_TIMEOUT_SEGUNDOS);
  assertEquals(timeoutSeguro(-3), MAX_TIMEOUT_SEGUNDOS);
  assertEquals(timeoutSeguro("abc"), MAX_TIMEOUT_SEGUNDOS);
  assertEquals(timeoutSeguro(null), MAX_TIMEOUT_SEGUNDOS);
  assertEquals(timeoutSeguro(999), MAX_TIMEOUT_SEGUNDOS);
});

Deno.test("cabecalho extra nao sobrescreve assinatura nem content-type", () => {
  const extras = {
    Authorization: "Bearer token-do-cliente",
    "X-Webhook-Signature": "forjada",
    "Content-Type": "text/plain",
    Host: "outro",
    "com\r\nquebra": "x",
    "X-Numero": 12,
  };
  assertEquals(cabecalhosDaConfiguracao(extras), { Authorization: "Bearer token-do-cliente" });
});

Deno.test("cabecalhosDaConfiguracao tolera valor que nao e objeto", () => {
  assertEquals(cabecalhosDaConfiguracao(null), {});
  assertEquals(cabecalhosDaConfiguracao(["a"]), {});
  assertEquals(cabecalhosDaConfiguracao("x"), {});
});

Deno.test("assinatura HMAC-SHA256 em hexadecimal e estavel", async () => {
  const corpo = '{"a":1}';
  const assinatura = await assinarCorpo("segredo", corpo);
  assertEquals(assinatura, await assinarCorpo("segredo", corpo));
  assertEquals(assinatura.length, 64);
  assertEquals(/^[0-9a-f]{64}$/.test(assinatura), true);
  assertEquals(assinatura === (await assinarCorpo("outro", corpo)), false);
});

Deno.test("corpo de resposta do receptor e truncado no log", () => {
  assertEquals(respostaParaLog("ok"), "ok");
  assertEquals(respostaParaLog(null), null);
  const grande = respostaParaLog("a".repeat(MAX_RESPOSTA_GUARDADA + 50));
  assertEquals(grande!.endsWith("...[truncado]"), true);
});

Deno.test("so dispara evento assinado na configuracao", () => {
  assertEquals(eventoAssinado(["deal.created", "deal.won"], "deal.won"), true);
  assertEquals(eventoAssinado(["deal.created"], "deal.won"), false);
  assertEquals(eventoAssinado(null, "deal.won"), false);
  assertEquals(eventoAssinado("deal.won", "deal.won"), false);
});

Deno.test("retry so para 5xx, 408 e 429", () => {
  assertEquals(deveTentarDeNovo(500, 0, 3), true);
  assertEquals(deveTentarDeNovo(408, 0, 3), true);
  assertEquals(deveTentarDeNovo(429, 0, 3), true);
  assertEquals(deveTentarDeNovo(400, 0, 3), false);
  assertEquals(deveTentarDeNovo(404, 0, 3), false);
  assertEquals(deveTentarDeNovo(500, 3, 3), false);
});
