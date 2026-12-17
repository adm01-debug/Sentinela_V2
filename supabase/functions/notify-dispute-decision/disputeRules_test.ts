import { assertEquals } from "jsr:@std/assert@1";
import {
  aparelhosDoColaborador,
  corpoDoPush,
  filtroDeAparelhos,
  resultadoDaNotificacao,
  rotuloDoStatus,
  tituloDoPush,
} from "./disputeRules.ts";

const aparelho = (id: string, nome: string | null, token: string | null = "tok") => ({
  id,
  push_token: token,
  employee_name: nome,
});

Deno.test("rotulo tem acento correto", () => {
  assertEquals(rotuloDoStatus("under_review"), "Em análise");
});

Deno.test("rotulo desconhecido cai no status bruto", () => {
  assertEquals(rotuloDoStatus("archived"), "archived");
});

Deno.test("status vazio vira Atualizada", () => {
  assertEquals(rotuloDoStatus(null), "Atualizada");
});

Deno.test("titulo do push sai sem mojibake", () => {
  assertEquals(tituloDoPush("approved"), "Contestação Aprovada");
});

Deno.test("corpo vazio usa texto padrao com acento", () => {
  assertEquals(corpoDoPush(null), "Sua contestação foi analisada. Toque para ver os detalhes.");
});

Deno.test("corpo corta em 200 com reticencias", () => {
  const texto = "a".repeat(250);
  assertEquals(corpoDoPush(texto).length, 201);
  assertEquals(corpoDoPush(texto).endsWith("…"), true);
});

Deno.test("filtro de aparelhos e nulo sem nome", () => {
  assertEquals(filtroDeAparelhos("  "), null);
  assertEquals(filtroDeAparelhos("Maria"), "_____");
});

Deno.test("aparelho do colaborador com caixa diferentes entra", () => {
  assertEquals(aparelhosDoColaborador([aparelho("1", "JOSE DA SILVA")], "José da Silva").length, 1);
});

Deno.test("homonimo descartado", () => {
  assertEquals(aparelhosDoColaborador([aparelho("1", "Joao Silva")], "José da Silva").length, 0);
});

Deno.test("aparelho sem token descartado", () => {
  assertEquals(
    aparelhosDoColaborador([aparelho("1", "José da Silva", null)], "José da Silva").length,
    0
  );
});

Deno.test("aparelho sem nome descartado", () => {
  assertEquals(aparelhosDoColaborador([aparelho("1", null)], "José da Silva").length, 0);
});

Deno.test("falha de consulta vira 503, nao 207", () => {
  const r = resultadoDaNotificacao({
    falhaDeConsulta: true,
    temColaborador: true,
    aparelhos: 0,
    entregues: 0,
  });
  assertEquals(r.http, 503);
  assertEquals(r.body.reason, "devices_query_failed");
});

Deno.test("sem aparelho vira 207 com motivo", () => {
  const r = resultadoDaNotificacao({
    falhaDeConsulta: false,
    temColaborador: true,
    aparelhos: 0,
    entregues: 0,
  });
  assertEquals(r.http, 207);
  assertEquals(r.body.reason, "no_active_device");
});

Deno.test("aparelho existente e push falhando vira 207 push_failed", () => {
  const r = resultadoDaNotificacao({
    falhaDeConsulta: false,
    temColaborador: true,
    aparelhos: 2,
    entregues: 0,
  });
  assertEquals(r.http, 207);
  assertEquals(r.body.reason, "push_failed");
});

Deno.test("entrega parcial continua 200 com contagem real", () => {
  const r = resultadoDaNotificacao({
    falhaDeConsulta: false,
    temColaborador: true,
    aparelhos: 2,
    entregues: 1,
  });
  assertEquals(r.http, 200);
  assertEquals(r.body.delivered, 1);
  assertEquals(r.body.devices, 2);
});

Deno.test("contestacao sem colaborador vira 207 no_employee", () => {
  const r = resultadoDaNotificacao({
    falhaDeConsulta: false,
    temColaborador: false,
    aparelhos: 0,
    entregues: 0,
  });
  assertEquals(r.http, 207);
  assertEquals(r.body.reason, "no_employee");
});
