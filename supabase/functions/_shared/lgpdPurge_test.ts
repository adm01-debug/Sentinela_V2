import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  alvosDeExpurgo,
  RETIDAS_POR_LEI,
  tabelaInexistente,
  TELEMETRIA_POR_ID,
  TELEMETRIA_POR_NOME,
} from "./lgpdPurge.ts";

const alvos = alvosDeExpurgo(
  "Fulano de Tal",
  "11111111-1111-1111-1111-111111111111",
);
const tabelas = alvos.map((a) => a.table);

// O defeito relatado: a produtividade do titular ficava no banco depois de um
// pedido de exclusao que respondia sucesso.
Deno.test("productivity_logs entra no expurgo", () => {
  assert(TELEMETRIA_POR_NOME.includes("productivity_logs"));
  assert(tabelas.includes("productivity_logs"));
});

Deno.test("a telemetria que faltava entra toda", () => {
  for (
    const t of [
      "productivity_logs",
      "dlp_incidents",
      "recording_sessions",
      "station_block_logs",
      "violation_disputes",
      "agent_keys",
      "behavioral_baselines",
      "user_risk_scores",
      "employee_locations",
      "points_history",
      "_arquivo_gamification_leaderboard",
      "_arquivo_productivity_metrics",
      "file_transfers",
    ]
  ) {
    assert(tabelas.includes(t), `faltou ${t}`);
  }
});

// Apagar ponto a pedido do titular troca um problema de privacidade por um
// problema trabalhista: essas tabelas tem guarda legal propria.
Deno.test("jornada de trabalho e a trilha do proprio pedido NAO sao apagadas", () => {
  for (const { table } of RETIDAS_POR_LEI) {
    assertEquals(
      tabelas.includes(table),
      false,
      `${table} nao devia ser apagada`,
    );
  }
  for (
    const t of [
      "attendance_records",
      "time_entries",
      "timesheets",
      "dsar_requests",
      "audit_logs",
    ]
  ) {
    assert(
      RETIDAS_POR_LEI.some((r) => r.table === t),
      `${t} devia estar nas retidas`,
    );
  }
});

Deno.test("toda retencao traz o motivo escrito", () => {
  for (const r of RETIDAS_POR_LEI) assert(r.reason.trim().length > 10, r.table);
});

// `employees` tem FK de quase tudo: apagar antes dos filhos aborta o expurgo.
Deno.test("employees e o ultimo alvo", () => {
  assertEquals(tabelas[tabelas.length - 1], "employees");
  assertEquals(tabelas.filter((t) => t === "employees").length, 1);
});

Deno.test("nenhuma tabela repetida", () => {
  assertEquals(new Set(tabelas).size, tabelas.length);
});

// O DELETE no pai particionado ja alcanca as particoes; listar as 44 mensais
// seria o mesmo efeito com 44 statements a mais.
Deno.test("nenhuma particao mensal na lista, so as tabelas-pai", () => {
  for (const t of tabelas) assertEquals(/_20\d{2}_\d{2}$/.test(t), false, t);
  for (
    const t of [
      "keystroke_logs_partitioned",
      "click_logs_partitioned",
      "mobile_activity_logs_partitioned",
      "productivity_logs_partitioned",
    ]
  ) {
    assert(tabelas.includes(t), `faltou o pai ${t}`);
  }
});

Deno.test("a coluna de cada alvo e o valor casam com a lista de origem", () => {
  for (const a of alvos) {
    if (TELEMETRIA_POR_NOME.includes(a.table)) {
      assertEquals(a.column, "employee_name");
      assertEquals(a.value, "Fulano de Tal");
    } else {
      assertEquals(a.column, a.table === "employees" ? "id" : "employee_id");
      assertEquals(a.value, "11111111-1111-1111-1111-111111111111");
    }
  }
  assertEquals(
    alvos.length,
    TELEMETRIA_POR_NOME.length + TELEMETRIA_POR_ID.length,
  );
});

Deno.test("tabela ausente e reconhecida em qualquer uma das formas que o PostgREST usa", () => {
  for (
    const m of [
      'relation "public.productivity_logs_partitioned" does not exist',
      "42P01: undefined_table",
      "Could not find the table 'public.agent_keys' in the schema cache",
      'relation "x" does not exist',
    ]
  ) {
    assertEquals(tabelaInexistente(m), true, m);
  }
});

// A distincao importa: erro de FK ou de permissao TEM de continuar sendo falha,
// senao o titular recebe "apagado" com dado dele ainda no banco.
Deno.test("outros erros continuam sendo falha do expurgo", () => {
  for (
    const m of [
      "permission denied for table keystroke_logs",
      'update or delete on table "employees" violates foreign key constraint',
      "column employee_name does not exis", // truncado de proposito: nao casa
      "",
      null,
      undefined,
    ]
  ) {
    assertEquals(tabelaInexistente(m as string), false, String(m));
  }
});
