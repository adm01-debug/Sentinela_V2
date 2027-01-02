import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  deveMarcarComoNotificada,
  deveNotificarPorEmail,
  destinatariosValidos,
  nomeDaPolitica,
  nomeExibicao,
  payloadIdentificaFuncionario,
  respostaDeEnvioConfirmou,
  webhookCobreEmpresa,
} from "./violationRules.ts";

Deno.test("nomeExibicao prefere o rotulo recebido", () => {
  assertEquals(nomeExibicao("Joao Silva", "Joao S.", "uuid-1"), "Joao Silva");
});

Deno.test("nomeExibicao cai para o nome cadastrado quando o payload vem sem nome", () => {
  assertEquals(nomeExibicao(undefined, "Maria Souza", "uuid-1"), "Maria Souza");
  assertEquals(nomeExibicao("   ", "Maria Souza", "uuid-1"), "Maria Souza");
});

Deno.test("nomeExibicao usa o id quando nao ha nome nenhum", () => {
  // Caso que derrubava o alerta: check-geofence so tem o id do funcionario.
  assertEquals(
    nomeExibicao(undefined, null, "8f1c0d2a-1111-2222-3333-444455556666"),
    "8f1c0d2a-1111-2222-3333-444455556666"
  );
});

Deno.test("nomeExibicao nunca devolve vazio", () => {
  assertEquals(nomeExibicao(null, null, null), "desconhecido");
  assertEquals(nomeExibicao("", "", ""), "desconhecido");
});

Deno.test("nomeExibicao trunca nome gigante", () => {
  const longo = "a".repeat(500);
  assertEquals(nomeExibicao(longo, null, null).length, 200);
});

Deno.test("payloadIdentificaFuncionario aceita nome ou id", () => {
  assertEquals(payloadIdentificaFuncionario("Joao", undefined), true);
  assertEquals(payloadIdentificaFuncionario(undefined, "uuid-1"), true);
  assertEquals(payloadIdentificaFuncionario("  ", ""), false);
  assertEquals(payloadIdentificaFuncionario(undefined, undefined), false);
});

Deno.test("nomeDaPolitica cai para o tipo de violacao", () => {
  assertEquals(nomeDaPolitica("Politica de USB", "usb_blocked"), "Politica de USB");
  assertEquals(nomeDaPolitica(undefined, "geofence_breach"), "geofence_breach");
  assertEquals(nomeDaPolitica("", ""), "politica_nao_informada");
});

Deno.test("deveNotificarPorEmail respeita a severidade configurada", () => {
  const s = { notify_critical: true, notify_high: false, notify_medium: true, notify_low: false };
  assertEquals(deveNotificarPorEmail("critical", s), true);
  assertEquals(deveNotificarPorEmail("high", s), false);
  assertEquals(deveNotificarPorEmail("medium", s), true);
  assertEquals(deveNotificarPorEmail("low", s), false);
});

Deno.test("deveNotificarPorEmail sem configuracao nao notifica", () => {
  assertEquals(deveNotificarPorEmail("critical", null), false);
  assertEquals(deveNotificarPorEmail("critical", undefined), false);
});

Deno.test("deveNotificarPorEmail trata severidade desconhecida como nao notificavel", () => {
  assertEquals(deveNotificarPorEmail("catastrofico", { notify_critical: true }), false);
});

Deno.test("destinatariosValidos descarta vazio, nulo e repete", () => {
  assertEquals(destinatariosValidos(["a@x.com", "", null, " a@x.com ", "b@x.com", 42]), [
    "a@x.com",
    "b@x.com",
  ]);
});

Deno.test("destinatariosValidos devolve vazio para entrada nao-lista", () => {
  assertEquals(destinatariosValidos(null), []);
  assertEquals(destinatariosValidos("a@x.com"), []);
});

Deno.test("deveMarcarComoNotificada conta webhook, nao so e-mail", () => {
  // Antes: webhook entregue com e-mail nao enviado deixava notified_admin false.
  assertEquals(deveMarcarComoNotificada({ emails: 0, webhooks: 1 }), true);
  assertEquals(deveMarcarComoNotificada({ emails: 1, webhooks: 0 }), true);
  assertEquals(deveMarcarComoNotificada({ emails: 0, webhooks: 0 }), false);
});

Deno.test("webhookCobreEmpresa: global recebe tudo", () => {
  assertEquals(webhookCobreEmpresa(null, "empresa-a"), true);
  assertEquals(webhookCobreEmpresa(undefined, null), true);
});

Deno.test("webhookCobreEmpresa: webhook de empresa so recebe a propria", () => {
  assertEquals(webhookCobreEmpresa("empresa-a", "empresa-a"), true);
  assertEquals(webhookCobreEmpresa("empresa-a", "empresa-b"), false);
});

Deno.test("webhookCobreEmpresa: violacao sem empresa nao vaza para webhook de empresa", () => {
  assertEquals(webhookCobreEmpresa("empresa-a", null), false);
  assertEquals(webhookCobreEmpresa("empresa-a", undefined), false);
});

Deno.test("webhook 502 (sem e-mail) nao conta como gestor avisado", () => {
  const resposta = { data: { success: false, status: 502 }, error: null };
  assertEquals(respostaDeEnvioConfirmou(resposta), false);
  assertEquals(deveMarcarComoNotificada({ emails: 0, webhooks: 0 }), false);
});

Deno.test("webhook 200 com success=true conta como gestor avisado", () => {
  const resposta = { data: { success: true, status: 200 }, error: null };
  assertEquals(respostaDeEnvioConfirmou(resposta), true);
  assertEquals(deveMarcarComoNotificada({ emails: 0, webhooks: 1 }), true);
});

Deno.test("erro de invocacao ou corpo sem success nao confirma entrega", () => {
  assertEquals(respostaDeEnvioConfirmou({ data: null, error: { message: "timeout" } }), false);
  assertEquals(respostaDeEnvioConfirmou({ data: {}, error: null }), false);
  assertEquals(respostaDeEnvioConfirmou(null), false);
});
