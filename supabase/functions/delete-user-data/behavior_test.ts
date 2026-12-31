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
import { COLUNAS_EMPLOYEES, deletes, type Row, resetState, state } from "./test_stubs/db.ts";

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
      { id: EMPLOYEE_ID, name: "Maria Souza", company_id: "company-1" },
      { id: OTHER_EMPLOYEE_ID, name: "Maria Souza Lima", company_id: "company-1" },
    ],
    user_roles: [{ user_id: state.adminId, role: "admin" }],
    keystroke_logs: [
      { id: "k1", employee_name: "Maria Souza" },
      { id: "k2", employee_name: "Maria Souza" },
      { id: "k3", employee_name: "Maria Souza Lima" },
    ],
    click_logs: [{ id: "c1", employee_name: "Maria Souza" }],
    // O defeito: produtividade ficava no banco depois do expurgo.
    productivity_logs: [
      { id: "pr1", employee_name: "Maria Souza" },
      { id: "pr2", employee_name: "Maria Souza Lima" },
    ],
    dlp_incidents: [{ id: "d1", employee_name: "Maria Souza" }],
    user_risk_scores: [{ id: "r1", employee_id: EMPLOYEE_ID }],
    // Jornada de trabalho tem guarda legal propria: NAO deve ser apagada.
    attendance_records: [{ id: "a1", employee_id: EMPLOYEE_ID }],
    time_entries: [{ id: "t1", employee_id: EMPLOYEE_ID }],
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
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true });
  assertEquals(response.status, 200);
  const body = await response.json();
  assertEquals(body.dry_run, true);
  assertEquals(body.counts.find((c: { table: string }) => c.table === "keystroke_logs").rows, 2);
  assertEquals(body.counts.find((c: { table: string }) => c.table === "click_logs").rows, 1);
  assertEquals(body.counts.find((c: { table: string }) => c.table === "employee_points").rows, 1);
  assertEquals(body.counts.find((c: { table: string }) => c.table === "productivity_logs").rows, 1);
  // 2 teclas + 1 clique + 1 produtividade + 1 DLP + 1 score + 1 ponto + o
  // proprio cadastro: tabelas vazias contam 0.
  assertEquals(body.total_rows, 8);
  // Jornada nem aparece na contagem: nao e alvo do expurgo.
  assertEquals(
    body.counts.some((c: { table: string }) => c.table === "attendance_records"),
    false
  );
  assertEquals(
    body.retained.map((r: { table: string }) => r.table).includes("attendance_records"),
    true
  );
  assertEquals(deletes().length, 0);
  assertEquals(state.tables.keystroke_logs.length, 3);
});

test("recusa exclusao sem confirmacao ou com nome errado", async () => {
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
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
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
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
  const novos = audit.new_values as { tables: string[]; retained_tables: string[] };
  assertEquals(novos.tables.includes("productivity_logs"), true);
  assertEquals(novos.retained_tables.includes("attendance_records"), true);
});

// O pedido respondia `success: true` deixando a produtividade inteira do
// titular no banco: a lista cobria 9 tabelas por nome num banco com 74.
test("apaga produtividade, DLP e perfil de risco do titular", async () => {
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
  const response = await call({ employee_id: EMPLOYEE_ID, confirm_name: "Maria Souza" });
  assertEquals(response.status, 200);

  assertEquals(state.tables.productivity_logs.length, 1);
  assertEquals(state.tables.productivity_logs[0].employee_name, "Maria Souza Lima");
  assertEquals(state.tables.dlp_incidents.length, 0);
  assertEquals(state.tables.user_risk_scores.length, 0);
});

// Apagar ponto a pedido do titular trocaria um problema de privacidade por um
// problema trabalhista (LGPD art. 16, I: obrigacao legal).
test("nao toca em jornada de trabalho, e diz na resposta que retiveu", async () => {
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
  const response = await call({ employee_id: EMPLOYEE_ID, confirm_name: "Maria Souza" });
  const body = await response.json();

  assertEquals(state.tables.attendance_records.length, 1);
  assertEquals(state.tables.time_entries.length, 1);
  const tabelasApagadas = deletes().map((c) => c.table);
  assertEquals(tabelasApagadas.includes("attendance_records"), false);
  assertEquals(tabelasApagadas.includes("time_entries"), false);
  assertEquals(tabelasApagadas.includes("dsar_requests"), false);
  assertEquals(tabelasApagadas.includes("audit_logs"), false);

  const retidas: Array<{ table: string; reason: string }> = body.retained;
  for (const r of retidas) assertEquals(typeof r.reason, "string");
  assertEquals(retidas.length >= 5, true);
});

// Sem isto, uma tabela ausente (o repo nao rastreia migrations, e uma tabela
// arquivada pode nao existir) derrubava a resposta inteira para 500 e o
// titular ficava sem saber se os dados dele sairam.
test("tabela que nao existe neste projeto nao reprova o expurgo", async () => {
  resetState(seed(), ["agent_keys", "_arquivo_gamification_leaderboard"], {
    employees: COLUNAS_EMPLOYEES,
  });
  const response = await call({ employee_id: EMPLOYEE_ID, confirm_name: "Maria Souza" });
  assertEquals(response.status, 200);
  const body = await response.json();
  assertEquals(body.success, true);
  assertEquals(body.failures, 0);

  const puladas = (body.results as Array<{ table: string; skipped?: boolean }>)
    .filter((r) => r.skipped)
    .map((r) => r.table);
  assertEquals(puladas.includes("agent_keys"), true);
  assertEquals(puladas.includes("_arquivo_gamification_leaderboard"), true);

  // O que existe continua sendo apagado.
  assertEquals(state.tables.productivity_logs.length, 1);
  const novos = state.tables.audit_logs.at(-1)!.new_values as {
    tables: string[];
    skipped_tables: string[];
  };
  assertEquals(novos.tables.includes("agent_keys"), false);
  assertEquals(novos.skipped_tables.includes("agent_keys"), true);
});

// Erro real (permissao, FK) TEM de continuar reprovando: senao o titular recebe
// "apagado" com dado dele ainda no banco.
test("dry_run com tabela ausente ainda responde sucesso e conta zero", async () => {
  resetState(seed(), ["agent_keys"], { employees: COLUNAS_EMPLOYEES });
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true });
  assertEquals(response.status, 200);
  const body = await response.json();
  const linha = body.counts.find((c: { table: string }) => c.table === "agent_keys");
  assertEquals(linha.rows, 0);
  assertEquals(linha.skipped, true);
  assertEquals(deletes().length, 0);
});

test("recusa funcionario de outra empresa", async () => {
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
  state.company = "company-2";
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true });
  assertEquals(response.status, 403);
  assertEquals(deletes().length, 0);
});

test("recusa usuario sem papel admin", async () => {
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
  state.tables.user_roles = [{ user_id: state.adminId, role: "user" }];
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true });
  assertEquals(response.status, 403);
  const body = await response.json();
  assertStringIncludes(String(body.error), "admin");
});

test("exige sessao (sem Authorization = 401)", async () => {
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
  state.authenticated = false;
  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true }, false);
  assertEquals(response.status, 401);
});

test("responde ao preflight CORS", async () => {
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
  const response = await handleRequest!(
    new Request("http://edge.invalid/delete-user-data", { method: "OPTIONS" })
  );
  assertEquals(response.headers.get("access-control-allow-origin"), "*");
  assertStringIncludes(
    String(response.headers.get("access-control-allow-headers")),
    "authorization"
  );
});

test("select com coluna que nao existe em employees devolve erro", async () => {
  // O banco falso recusa coluna desconhecida como o PostgREST (42703). O
  // comportamento de recusa e provado direto no stub; se `full_name` voltar ao
  // select da edge, o dry_run abaixo responde 500 no lugar de 200.
  resetState(seed(), [], { employees: COLUNAS_EMPLOYEES });
  const { createClient } = await import("./test_stubs/db.ts");
  const comColunaFantasma = await createClient()
    .from("employees")
    .select("id, name, full_name, company_id")
    .eq("id", EMPLOYEE_ID)
    .maybeSingle();
  assertEquals(comColunaFantasma.error?.code, "42703");
  assertEquals(comColunaFantasma.data, null);

  const response = await call({ employee_id: EMPLOYEE_ID, dry_run: true });
  assertEquals(response.status, 200);
  const selects = state.calls.filter((c) => c.table === "employees" && c.op === "select");
  assertEquals(selects.length > 0, true);
  assertEquals(deletes().length, 0);
});
