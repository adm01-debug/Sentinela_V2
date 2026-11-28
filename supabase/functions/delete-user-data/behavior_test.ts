// Teste de comportamento da edge delete-user-data (LGPD).
//
// O contract_test.ts garante o formato do codigo; aqui provamos o efeito do
// handler, offline: as dependencias externas (supabase-js, zod, serve, auth e
// rate limit compartilhados) sao trocadas por stubs via import map
// (test_stubs/import_map.json), sem rede e sem credencial de producao.
//
// Local:
//   DENO_TEST_IMPORT_MAP=delete-user-data deno test --allow-env --allow-read=supabase/functions \
//     supabase/functions/delete-user-data/behavior_test.ts \
//     --import-map=supabase/functions/delete-user-data/test_stubs/import_map.json
//
// O job deno-contract-tests roda todo `*_test.ts` sem import map; sem o mapa os
// casos aqui se marcam como ignorados (nao falham) e quem prova o
// comportamento e o job deno-behavior-tests do ci.yml.
//
// Casos: dry_run conta e nunca apaga; exclusao sem confirmacao ou com nome
// errado responde 400 sem apagar; exclusao valida apaga so o titular e grava a
// trilha; 403 para outra empresa e para quem nao e admin; 401 sem sessao;
// preflight CORS.

import {
  assertEquals,
  assertStringIncludes,
} from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { deletes, type Row, resetState, state } from "./test_stubs/db.ts";

const importMapInUse = Deno.env.get("DENO_TEST_IMPORT_MAP") === "delete-user-data";
const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const handleRequest = edge.handleRequest;
const ignore = !importMapInUse;

const EMPLOYEE_ID = "11111111-1111-4111-8111-111111111111";
const OTHER_EMPLOYEE_ID = "22222222-2222-4222-8222-222222222222";

function seed(): Record<string, Row[]> {
  return {
    employees: [
      { id: EMPLOYEE_ID, name: "Maria Souza", full_name: "Maria Souza", company_id: "company-1" },
      { id: OTHER_EMPLOYEE_ID, name: "Maria Souza Lima", company_id: "company-1" },
    ],
    user_roles: [{ user_id: state.adminId, role: "admin" }],
    keystroke_logs: [
      { id: "k1", employee_name: "Maria Souza" },
      { id: "k2", employee_name: "Maria Souza" },
      { id: "k3", employee_name: "Maria Souza Lima" },
    ],
    click_logs: [{ id: "c1", employee_name: "Maria Souza" }],
    employee_points: [{ id: "p1", employee_id: EMPLOYEE_ID }],
    audit_logs: [],
  };
}

function call(body: unknown, authorized = true) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "x-forwarded-for": "203.0.113.9",
  };
  if (authorized) headers.authorization = "Bearer user-token";
  return handleRequest!(
    new Request("http://edge.invalid/delete-user-data", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    })
  );
}

const test = (name: string, fn: () => void | Promise<void>) => Deno.test({ name, ignore, fn });

test("handler HTTP e exportado pela edge", () => {
  assertEquals(typeof handleRequest, "function");
});

test("dry_run conta por tabela e nunca apaga", async () => {
  resetState(seed());
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true });
  assertEquals(response.status, 200);
  const body = await response.json();
  assertEquals(body.dry_run, true);
  assertEquals(body.counts.find((c: { table: string }) => c.table === "keystroke_logs").rows, 2);
  assertEquals(body.counts.find((c: { table: string }) => c.table === "click_logs").rows, 1);
  assertEquals(body.counts.find((c: { table: string }) => c.table === "employee_points").rows, 1);
  // 2 teclas + 1 clique + 1 ponto + o proprio cadastro: tabelas vazias contam 0.
  assertEquals(body.total_rows, 5);
  assertEquals(deletes().length, 0);
  assertEquals(state.tables.keystroke_logs.length, 3);
});

test("recusa exclusao sem confirmacao ou com nome errado", async () => {
  resetState(seed());
  const semNome = await call({ employee_id: EMPLOYEE_ID });
  assertEquals(semNome.status, 400);
  const semNomeBody = await semNome.json();
  assertEquals(semNomeBody.expected_name, "Maria Souza");

  const nomeErrado = await call({ employee_id: EMPLOYEE_ID, confirm_name: "Joao" });
  assertEquals(nomeErrado.status, 400);

  assertEquals(deletes().length, 0);
  assertEquals(state.tables.keystroke_logs.length, 3);
});

test("apaga so os dados do titular e registra a trilha", async () => {
  resetState(seed());
  const response = await call({ employee_id: EMPLOYEE_ID, confirm_name: "maria souza" });
  assertEquals(response.status, 200);
  const body = await response.json();
  assertEquals(body.success, true);
  assertEquals(body.failures, 0);
  assertEquals(body.audit_logged, true);

  // Telemetria por nome: so as linhas da titular exata.
  assertEquals(state.tables.keystroke_logs.length, 1);
  assertEquals(state.tables.keystroke_logs[0].employee_name, "Maria Souza Lima");
  assertEquals(state.tables.click_logs.length, 0);
  // Cadastro por id.
  assertEquals(state.tables.employee_points.length, 0);
  assertEquals(
    state.tables.employees.map((row) => row.id),
    [OTHER_EMPLOYEE_ID]
  );

  const audit = state.tables.audit_logs.at(-1)!;
  assertEquals(audit.action, "delete");
  assertEquals(audit.entity_id, EMPLOYEE_ID);
  assertEquals(audit.module, "compliance");
  assertStringIncludes(String(audit.description), "LGPD");
});

test("recusa funcionario de outra empresa", async () => {
  resetState(seed());
  state.company = "company-2";
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true });
  assertEquals(response.status, 403);
  assertEquals(deletes().length, 0);
});

test("recusa usuario sem papel admin", async () => {
  resetState(seed());
  state.tables.user_roles = [{ user_id: state.adminId, role: "user" }];
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true });
  assertEquals(response.status, 403);
  const body = await response.json();
  assertStringIncludes(String(body.error), "admin");
});

test("exige sessao (sem Authorization = 401)", async () => {
  resetState(seed());
  state.authenticated = false;
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true }, false);
  assertEquals(response.status, 401);
});

test("responde ao preflight CORS", async () => {
  resetState(seed());
  const response = await handleRequest!(
    new Request("http://edge.invalid/delete-user-data", { method: "OPTIONS" })
  );
  assertEquals(response.headers.get("access-control-allow-origin"), "*");
  assertStringIncludes(
    String(response.headers.get("access-control-allow-headers")),
    "authorization"
  );
});
