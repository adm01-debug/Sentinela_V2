import { assertEquals, assertNotEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  ACK_LINK_TTL_DAYS,
  assinarLink,
  canalDoAviso,
  contarCanais,
  lerLink,
} from "./ackLink.ts";

const SEGREDO = "segredo-de-teste-nao-e-o-de-producao";
const FUNCIONARIO = "11111111-1111-4111-8111-111111111111";
const POLITICA = "22222222-2222-4222-8222-222222222222";
const AGORA = 1_800_000_000_000;

Deno.test("link assinado volta integro dentro do prazo", async () => {
  const expira = Math.floor(AGORA / 1000) + 60;
  const token = await assinarLink({ funcionario: FUNCIONARIO, politica: POLITICA, expira }, SEGREDO);
  const lido = await lerLink(token, SEGREDO, AGORA);
  assertEquals(lido?.funcionario, FUNCIONARIO);
  assertEquals(lido?.politica, POLITICA);
  assertEquals(lido?.expira, expira);
});

Deno.test("link vencido nao vale", async () => {
  const expira = Math.floor(AGORA / 1000) - 1;
  const token = await assinarLink({ funcionario: FUNCIONARIO, politica: POLITICA, expira }, SEGREDO);
  assertEquals(await lerLink(token, SEGREDO, AGORA), null);
});

Deno.test("link alterado nao vale, mesmo trocando so o funcionario", async () => {
  const expira = Math.floor(AGORA / 1000) + 60;
  const token = await assinarLink({ funcionario: FUNCIONARIO, politica: POLITICA, expira }, SEGREDO);
  const outro = "33333333-3333-4333-8333-333333333333";
  const trocado = token.replace(FUNCIONARIO, outro);
  assertNotEquals(trocado, token);
  assertEquals(await lerLink(trocado, SEGREDO, AGORA), null);
});

Deno.test("assinatura com outro segredo nao vale", async () => {
  const expira = Math.floor(AGORA / 1000) + 60;
  const token = await assinarLink({ funcionario: FUNCIONARIO, politica: POLITICA, expira }, SEGREDO);
  assertEquals(await lerLink(token, "outro-segredo", AGORA), null);
});

Deno.test("token fora do formato ou sem segredo nao vale", async () => {
  assertEquals(await lerLink("", SEGREDO, AGORA), null);
  assertEquals(await lerLink(null, SEGREDO, AGORA), null);
  assertEquals(await lerLink("a.b.c", SEGREDO, AGORA), null);
  assertEquals(await lerLink(`${FUNCIONARIO}.${POLITICA}.999999999999.AAAA`, SEGREDO, AGORA), null);
  assertEquals(await lerLink("nao.um.link.valido.aqui", SEGREDO, AGORA), null);
  const expira = Math.floor(AGORA / 1000) + 60;
  const token = await assinarLink({ funcionario: FUNCIONARIO, politica: POLITICA, expira }, SEGREDO);
  assertEquals(await lerLink(token, "", AGORA), null);
});

Deno.test("prazo do link tem valor conhecido", () => {
  assertEquals(ACK_LINK_TTL_DAYS, 14);
});

Deno.test("quem tem push recebe push; sem push com e-mail recebe e-mail", () => {
  assertEquals(canalDoAviso({ email: "a@b.com", temLogin: true, temPush: true }), "push");
  assertEquals(canalDoAviso({ email: "a@b.com", temLogin: true, temPush: false }), "email");
  assertEquals(canalDoAviso({ email: "a@b.com", temLogin: false, temPush: false }), "email");
});

Deno.test("sem e-mail fica de fora do aviso, com motivo diferente", () => {
  assertEquals(canalDoAviso({ email: null, temLogin: true, temPush: false }), "sem_canal");
  assertEquals(canalDoAviso({ email: null, temLogin: false, temPush: false }), "sem_email");
});

Deno.test("contagem separa push, e-mail, sem canal e sem e-mail", () => {
  assertEquals(
    contarCanais(["push", "push", "email", "sem_canal", "sem_email", "sem_email"]),
    { push: 2, email: 1, sem_canal: 1, sem_email: 2 }
  );
  assertEquals(contarCanais([]), { push: 0, email: 0, sem_canal: 0, sem_email: 0 });
});
