// Teste de comportamento da edge admin-invite-user.
//
// Prova o efeito do handler offline: supabase-js, zod, serve, auth, rate limit e
// a regra de IP sao trocados por stubs via import map, sem rede e sem credencial.
//
// Casos: convite grava login + papel + vinculo; falha no papel faz rollback do
// login; falha no vinculo tambem; admin comum nao concede admin; papel fora do
// enum e recusado; e-mail duplicado responde 409 sem vazar mensagem do provedor;
// sem sessao recebe 401.
//
// A cota real vale entre os casos (o stub de rate limit nao alcanca o import do
// handler), por isso a execucao eleva o limite via INVITE_RATE_LIMIT.

import { assertEquals, assert } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { inserts, resetState, state, type Row } from "./test_stubs/db.ts";
import { resetJanela } from "./test_stubs/rate_limiting.ts";

// `deno test` sem --allow-env (a varredura de unitarios) nao pode explodir aqui.
const importMapInUse = (() => {
  try {
    return Deno.env.get("DENO_TEST_IMPORT_MAP") === "admin-invite-user";
  } catch {
    return false;
  }
})();
const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const handleRequest = edge.handleRequest;
const ignore = !importMapInUse;

// Folga para varios casos convidarem na mesma execucao. Sem --allow-env a cota
// fica no padrao e os convites seguintes param em 429, o que nao afeta a
// varredura de unitarios (os casos estao ignorados sem import map).
try {
  Deno.env.set("INVITE_RATE_LIMIT", "100");
} catch {
  // sem permissao de ambiente: segue com o limite padrao
}

function seed(): Record<string, Row[]> {
  return {
    user_roles: [{ user_id: state.adminId, role: "admin" }],
    user_companies: [{ user_id: state.adminId, company_id: "company-1" }],
    profiles: [],
  };
}

function pedido(corpo: Record<string, unknown>, token = "Bearer token"): Request {
  return new Request("https://edge.local/admin-invite-user", {
    method: "POST",
    headers: { authorization: token, "content-type": "application/json" },
    body: JSON.stringify(corpo),
  });
}

Deno.test({
  name: "convite grava login, papel e vinculo com a empresa",
  ignore,
  fn: async () => {
    resetJanela();
    resetState(seed());

    const res = await handleRequest!(pedido({ email: "  Maria@Empresa.com ", full_name: "Maria" }));
    const body = await res.json();

    assertEquals(res.status, 200);
    assertEquals(body.success, true);
    assertEquals(body.email, "maria@empresa.com");
    assertEquals(body.role, "user");
    assertEquals(body.company_id, "company-1");
    assertEquals(state.invited, [{ email: "maria@empresa.com", id: "convidado-1" }]);
    assertEquals(
      state.tables.user_roles.filter((r) => r.user_id === "convidado-1"),
      [{ user_id: "convidado-1", role: "user" }],
    );
    assertEquals(inserts("user_roles"), []);
    assertEquals(
      state.tables.user_companies.filter((r) => r.user_id === "convidado-1"),
      [{ user_id: "convidado-1", company_id: "company-1" }],
    );
  },
});

Deno.test({
  name: "falha ao gravar o papel desfaz o login",
  ignore,
  fn: async () => {
    resetJanela();
    resetState(seed());
    state.inviteRoleError = "duplicate key value violates unique constraint";

    const res = await handleRequest!(pedido({ email: "maria@empresa.com" }));
    const body = await res.json();

    assertEquals(res.status, 500);
    assertEquals(body.error, "role_assign_failed");
    assertEquals(body.rolled_back, true);
    assertEquals(state.deletedUsers, ["convidado-1"]);
  },
});

Deno.test({
  name: "falha ao vincular a empresa desfaz o login",
  ignore,
  fn: async () => {
    resetJanela();
    resetState(seed());
    state.linkError = "insert or update on table violates foreign key constraint";

    const res = await handleRequest!(pedido({ email: "maria@empresa.com" }));
    const body = await res.json();

    assertEquals(body.error, "company_link_failed");
    assertEquals(state.deletedUsers, ["convidado-1"]);
  },
});

Deno.test({
  name: "admin comum nao promove ninguem a admin",
  ignore,
  fn: async () => {
    resetJanela();
    const base = seed();
    base.user_roles = [{ user_id: state.adminId, role: "user" }];
    resetState(base);

    const res = await handleRequest!(pedido({ email: "x@empresa.com", role: "admin" }));

    // Nao e admin: barrado antes de qualquer convite.
    assertEquals(res.status, 403);
    assertEquals(state.invited, []);
  },
});

Deno.test({
  name: "papel inexistente em app_role e recusado",
  ignore,
  fn: async () => {
    resetJanela();
    resetState(seed());

    const res = await handleRequest!(pedido({ email: "x@empresa.com", role: "Analyst" }));
    const body = await res.json();

    assertEquals(res.status, 400);
    assertEquals(body.error, "invalid_role");
    assertEquals(state.invited, []);
  },
});

Deno.test({
  name: "e-mail duplicado responde 409 sem vazar mensagem do provedor",
  ignore,
  fn: async () => {
    resetJanela();
    resetState(seed());
    state.inviteError = "A user with this email address has already been registered";

    const res = await handleRequest!(pedido({ email: "x@empresa.com" }));
    const texto = await res.text();

    assertEquals(res.status, 409);
    assert(texto.includes("email_already_registered"));
    assert(!texto.includes("has already been registered"));
  },
});

Deno.test({
  name: "convite de user com gatilho handle_new_user simulado devolve 200 sem apagar o login",
  ignore,
  fn: async () => {
    resetJanela();
    resetState(seed());

    const res = await handleRequest!(pedido({ email: "joao@empresa.com", role: "user" }));
    const body = await res.json();

    assertEquals(res.status, 200);
    assertEquals(body.role, "user");
    assertEquals(state.deletedUsers, []);
    assertEquals(state.tables.user_roles.filter((r) => r.user_id === "convidado-1"), [
      { user_id: "convidado-1", role: "user" },
    ]);
    assertEquals(
      state.tables.user_companies.filter((r) => r.user_id === "convidado-1"),
      [{ user_id: "convidado-1", company_id: "company-1" }],
    );
  },
});

Deno.test({
  name: "convite de admin grava role admin minusculo com o gatilho simulado",
  ignore,
  fn: async () => {
    resetJanela();
    resetState(seed());
    const res = await handleRequest!(pedido({ email: "ana@empresa.com", role: "Admin" }));
    const body = await res.json();

    assertEquals(res.status, 200);
    assertEquals(body.role, "admin");
    assertEquals(state.deletedUsers, []);
    assertEquals(
      state.tables.user_roles.filter((r) => r.user_id === "convidado-1").map((r) => r.role),
      ["user", "admin"],
    );
  },
});

Deno.test({
  name: "sem sessao recebe 401",
  ignore,
  fn: async () => {
    resetJanela();
    resetState(seed());
    state.authenticated = false;

    const res = await handleRequest!(pedido({ email: "x@empresa.com" }, ""));

    assertEquals(res.status, 401);
    assertEquals(state.invited, []);
  },
});
