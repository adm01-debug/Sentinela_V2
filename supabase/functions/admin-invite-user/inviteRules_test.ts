import { assertEquals } from "jsr:@std/assert@1";
import {
  ehAdmin,
  emailNormalizado,
  motivoDoConvite,
  nomeNormalizado,
  papelNormalizado,
  papelPermitido,
  respostaDoConvite,
  limiteDeConvites,
  MAX_CONVITES_POR_MINUTO,
} from "./inviteRules.ts";

Deno.test("admin e Admin contam como administrador", () => {
  assertEquals(ehAdmin(["admin"]), true);
  assertEquals(ehAdmin(["Admin"]), true);
  assertEquals(ehAdmin(["user"]), false);
});

Deno.test("papel ausente vira user", () => {
  assertEquals(papelNormalizado(undefined), "user");
  assertEquals(papelNormalizado(""), "user");
});

Deno.test("papel fora do enum e recusado", () => {
  assertEquals(papelNormalizado("Analyst"), null);
  assertEquals(papelNormalizado("Manager"), null);
  assertEquals(papelNormalizado(42), null);
});

Deno.test("papelNormalizado('Admin') devolve 'admin' minusculo", () => {
  assertEquals(papelNormalizado("Admin"), "admin");
  assertEquals(papelNormalizado("ADMIN"), "admin");
  assertEquals(papelNormalizado(" admin "), "admin");
});

Deno.test("admin pode conceder admin", () => {
  assertEquals(papelPermitido("admin", ["admin"]), { ok: true, role: "admin" });
});

Deno.test("nao-admin nao concede admin", () => {
  assertEquals(papelPermitido("admin", ["user"]), {
    ok: false,
    reason: "not_allowed_to_grant_admin",
  });
});

Deno.test("email e normalizado", () => {
  assertEquals(emailNormalizado("  Fulano@Exemplo.COM "), "fulano@exemplo.com");
});

Deno.test("email invalido e recusado", () => {
  assertEquals(emailNormalizado("sem-arroba"), null);
  assertEquals(emailNormalizado("a@b.c"), null);
});

Deno.test("nome colapsa espacos", () => {
  assertEquals(nomeNormalizado("  Ana   Maria "), "Ana Maria");
});

Deno.test("erro de duplicidade responde 409", () => {
  assertEquals(motivoDoConvite("User already registered"), {
    status: 409,
    error: "email_already_registered",
  });
});

Deno.test("falha de SMTP responde 503", () => {
  assertEquals(motivoDoConvite("Error sending invite email").status, 503);
});

Deno.test("mensagem desconhecida nao vira 409", () => {
  assertEquals(motivoDoConvite("boom").error, "invite_failed");
});

Deno.test("rollback e informado na resposta", () => {
  assertEquals(respostaDoConvite({ ok: false, falhou: "role" }).body.rolled_back, true);
  assertEquals(respostaDoConvite({ ok: true }).status, 200);
});

// A mensagem de duplicidade tambem cita e-mail; a classificacao tem de vir
// antes de qualquer regra generica de e-mail.
Deno.test("conta existente nao vira falha de SMTP", () => {
  assertEquals(motivoDoConvite("A user with this email address has already been registered"), {
    status: 409,
    error: "email_already_registered",
  });
});

Deno.test("limite por env aceita 1..100 e cai no padrao fora disso", () => {
  assertEquals(limiteDeConvites("20"), 20);
  assertEquals(limiteDeConvites(undefined), MAX_CONVITES_POR_MINUTO);
  assertEquals(limiteDeConvites("0"), MAX_CONVITES_POR_MINUTO);
  assertEquals(limiteDeConvites("101"), MAX_CONVITES_POR_MINUTO);
  assertEquals(limiteDeConvites("abc"), MAX_CONVITES_POR_MINUTO);
});
