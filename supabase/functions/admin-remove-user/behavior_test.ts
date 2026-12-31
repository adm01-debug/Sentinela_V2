// Teste de comportamento da edge admin-remove-user.
//
// Prova o efeito do handler offline: as dependencias externas (supabase-js,
// zod, serve, auth e rate limit) sao trocadas por stubs via import map, sem
// rede e sem credencial de producao.
//
// Local:
//   DENO_TEST_IMPORT_MAP=admin-remove-user deno test --allow-env --allow-read=supabase/functions \
//     supabase/functions/admin-remove-user/behavior_test.ts \
//     --import-map=supabase/functions/admin-remove-user/test_stubs/import_map.json
//
// Casos: admin remove, o login e apagado e a trilha em audit_logs guarda quem
// saiu; nao admin recebe 403 sem apagar; usuario de outra empresa recebe 403;
// sem sessao recebe 401; falha do deleteUser nao grava trilha.

import { assertEquals, assert } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { inserts, resetState, state, type Row } from "./test_stubs/db.ts";

// `deno test` sem --allow-env (a varredura de unitarios) nao pode explodir aqui.
const importMapInUse = (() => {
  try {
    return Deno.env.get("DENO_TEST_IMPORT_MAP") === "admin-remove-user";
  } catch {
    return false;
  }
})();
const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const handleRequest = edge.handleRequest;
const ignore = !importMapInUse;

const ALVO = "11111111-1111-4111-8111-111111111111";

function seed(): Record<string, Row[]> {
  return {
    user_roles: [{ user_id: state.adminId, role: "admin" }],
    user_companies: [{ user_id: ALVO, company_id: "company-1" }],
    profiles: [
      {
        id: ALVO,
        email: "maria@empresa.com",
        full_name: "Maria Souza",
        department: "Financeiro",
      },
    ],
    audit_logs: [],
  };
}

function pedido(id: string, token = "Bearer token"): Request {
  return new Request("https://edge.local/admin-remove-user", {
    method: "POST",
    headers: { authorization: token, "content-type": "application/json" },
    body: JSON.stringify({ user_id: id }),
  });
}

Deno.test({
  name: "admin remove o usuario, apaga o login e grava a trilha",
  ignore,
  fn: async () => {
    resetState(seed());

    const res = await handleRequest!(pedido(ALVO));
    const body = await res.json();

    assertEquals(res.status, 200);
    assertEquals(body.success, true);
    assertEquals(body.audit_logged, true);
    assertEquals(state.deletedUsers, [ALVO]);

    const trilha = inserts("audit_logs");
    assertEquals(trilha.length, 1);
    const registro = trilha[0].payload ?? {};
    assertEquals(registro.action, "delete");
    assertEquals(registro.entity_type, "profiles");
    assertEquals(registro.entity_id, ALVO);
    assertEquals(registro.entity_name, "Maria Souza");
    assertEquals(registro.user_id, state.adminId);
    assertEquals((registro.old_values as Record<string, unknown>).email, "maria@empresa.com");
    assertEquals((registro.old_values as Record<string, unknown>).department, "Financeiro");
  },
});

Deno.test({
  name: "quem nao e admin recebe 403 e nada e apagado",
  ignore,
  fn: async () => {
    resetState({ ...seed(), user_roles: [{ user_id: state.adminId, role: "user" }] });

    const res = await handleRequest!(pedido(ALVO));

    assertEquals(res.status, 403);
    assertEquals(state.deletedUsers, []);
    assertEquals(inserts("audit_logs").length, 0);
  },
});

Deno.test({
  name: "usuario de outra empresa recebe 403",
  ignore,
  fn: async () => {
    const outras = seed();
    outras.user_companies = [{ user_id: ALVO, company_id: "company-2" }];
    resetState(outras);

    const res = await handleRequest!(pedido(ALVO));

    assertEquals(res.status, 403);
    assertEquals(state.deletedUsers, []);
  },
});

Deno.test({
  name: "sem sessao recebe 401",
  ignore,
  fn: async () => {
    resetState(seed());
    state.authenticated = false;

    const res = await handleRequest!(pedido(ALVO, ""));

    assertEquals(res.status, 401);
    assertEquals(state.deletedUsers, []);
  },
});

Deno.test({
  name: "falha ao apagar o login nao grava trilha de sucesso",
  ignore,
  fn: async () => {
    resetState(seed());
    state.deleteUserError = "database error";

    const res = await handleRequest!(pedido(ALVO));

    assert(res.status >= 500);
    assertEquals(inserts("audit_logs").length, 0);
    assertEquals(state.deletedUsers, []);
  },
});
