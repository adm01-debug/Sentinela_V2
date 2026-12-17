import { assertEquals } from "jsr:@std/assert@1";
import {
  decisaoDeEscopo,
  ehAdmin,
  motivoDaRemocao,
  podeEsgotarAdmins,
  podeRemover,
  respostaDaRemocao,
} from "./removeRules.ts";

Deno.test("ninguem remove a si mesmo", () => {
  assertEquals(podeRemover("u1", "u1"), false);
  assertEquals(podeRemover("u1", "u2"), true);
});

Deno.test("mesma empresa passa", () => {
  assertEquals(decisaoDeEscopo("c1", ["c1"]), "ok");
});

Deno.test("outra empresa e recusada", () => {
  assertEquals(decisaoDeEscopo("c1", ["c2"]), "other_company");
});

Deno.test("chamador sem empresa nao libera", () => {
  assertEquals(decisaoDeEscopo(null, ["c1"]), "no_caller_company");
});

Deno.test("alvo sem vinculo nunca passa", () => {
  assertEquals(decisaoDeEscopo("c1", []), "other_company");
});

Deno.test("ultimo admin nao pode ser removido", () => {
  assertEquals(podeEsgotarAdmins(1, true), true);
  assertEquals(podeEsgotarAdmins(2, true), false);
  assertEquals(podeEsgotarAdmins(1, false), false);
});

Deno.test("usuario inexistente responde 404", () => {
  assertEquals(motivoDaRemocao("User not found"), { status: 404, error: "user_not_found" });
});

Deno.test("erro desconhecido nao vira 404", () => {
  assertEquals(motivoDaRemocao("boom").status, 500);
});

Deno.test("auditoria perdida responde 207", () => {
  const r = respostaDaRemocao({ removeu: true, auditado: false });
  assertEquals(r.status, 207);
  assertEquals(r.body.audit_logged, false);
});

Deno.test("remocao sem sucesso nao responde 207 como sucesso", () => {
  assertEquals(respostaDaRemocao({ removeu: false, auditado: false }).status, 500);
});

Deno.test("admin e Admin contam", () => {
  assertEquals(ehAdmin(["Admin"]), true);
  assertEquals(ehAdmin(["user"]), false);
});
