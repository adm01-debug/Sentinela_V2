/**
 * Escopo do direito ao esquecimento (LGPD) por funcionario.
 *
 * Por que existe: `delete-user-data` trazia as listas de tabelas embutidas no
 * handler, que chama `serve()` no topo do arquivo — importar para testar sobe um
 * servidor. Sem teste, a lista cobria 9 tabelas por nome e 6 por id enquanto o
 * banco tem 74 tabelas com `employee_name` e 24 com `employee_id`: o pedido de
 * exclusao respondia `success: true` deixando para tras, entre outras, TODA a
 * produtividade do titular (`productivity_logs`), os incidentes de DLP, as
 * sessoes de gravacao, o perfil de risco e o historico de pontos.
 *
 * Levantamento feito coluna por coluna sobre `docs/contexto/codigo/banco.json`
 * (branch `contexto`, retrato gerado do schema), nao por memoria.
 */

/** Telemetria do titular escopada por `employee_name`. */
export const TELEMETRIA_POR_NOME: readonly string[] = [
  "keystroke_logs",
  "keystroke_details",
  "click_logs",
  "screen_captures",
  "session_recordings",
  "security_violations",
  "mobile_activity_logs",
  "internet_access_settings",
  "geofence_violations",
  "productivity_logs",
  "dlp_incidents",
  "recording_sessions",
  "station_block_logs",
  "policy_acknowledgments",
  "policy_exemptions",
  "violation_disputes",
  "mobile_devices",
  "agent_keys",
  // Arquivo do vigia: a tabela viva nunca foi criada e os 7 registros foram
  // restaurados em employee_points (20261215140000). O arquivo ainda tem dado
  // pessoal, entao o expurgo precisa alcanca-lo.
  "_arquivo_gamification_leaderboard",
  "team_members",
  "ai_analysis_reports",
  // Tabelas-pai da camada particionada. O DELETE no pai alcanca as particoes
  // mensais, entao as 44 particoes NAO entram (mesmo efeito, 44 statements a
  // mais). Camada vazia ou inexistente nao casa linha nenhuma.
  "keystroke_logs_partitioned",
  "click_logs_partitioned",
  "mobile_activity_logs_partitioned",
  "productivity_logs_partitioned",
];

/** Telemetria do titular escopada por `employee_id`. `employees` fica por ultimo. */
export const TELEMETRIA_POR_ID: readonly string[] = [
  "employee_badges",
  "employee_points",
  "employee_geofences",
  "employee_schedules",
  "employee_devices",
  "behavioral_baselines",
  "user_risk_scores",
  "employee_locations",
  "employee_status",
  "file_transfers",
  "geofence_events",
  "geofence_states",
  "points_history",
  // Mesmo caso do leaderboard: a viva nunca foi criada e o dado ficou no arquivo.
  "_arquivo_productivity_metrics",
  "devices",
  "sync_logs",
  "employees",
];

/**
 * O que NAO e apagado, e por que.
 *
 * A LGPD (art. 16, I e II) ressalva o dado necessario ao cumprimento de
 * obrigacao legal e ao exercicio regular de direitos. Apagar jornada de trabalho
 * a pedido do titular trocaria um problema de privacidade por um problema
 * trabalhista: registro de ponto tem guarda propria, e o proprio pedido de
 * exclusao precisa sobreviver para provar que a exclusao aconteceu. Vai na
 * resposta da edge para o dono ver o que ficou e com que justificativa.
 */
export const RETIDAS_POR_LEI: ReadonlyArray<{ table: string; reason: string }> =
  [
    {
      table: "attendance_records",
      reason: "registro de jornada: guarda legal propria (CLT)",
    },
    {
      table: "time_entries",
      reason: "registro de ponto: guarda legal propria (CLT)",
    },
    {
      table: "timesheets",
      reason: "folha de horas: guarda legal propria (CLT)",
    },
    {
      table: "overtime_requests",
      reason: "hora extra: base de pagamento ja efetuado",
    },
    {
      table: "dsar_requests",
      reason: "o proprio pedido do titular: prova de que o expurgo ocorreu",
    },
    { table: "audit_logs", reason: "trilha append-only: prova do expurgo" },
    {
      table: "edge_function_logs",
      reason:
        "log operacional/seguranca com retencao propria (data-retention-enforcer)",
    },
  ];

export interface AlvoDeExpurgo {
  table: string;
  column: string;
  value: string;
}

/** Tabela, coluna e valor de cada expurgo, na ordem em que devem rodar. */
export function alvosDeExpurgo(
  employeeName: string,
  employeeId: string,
): AlvoDeExpurgo[] {
  return [
    ...TELEMETRIA_POR_NOME.map((table) => ({
      table,
      column: "employee_name",
      value: employeeName,
    })),
    ...TELEMETRIA_POR_ID.map((table) => ({
      table,
      column: table === "employees" ? "id" : "employee_id",
      value: employeeId,
    })),
  ];
}

/**
 * Tabela que nao existe neste projeto nao e falha do expurgo.
 *
 * O repo nao rastreia migrations (`AGENTS.md`, secao Banco: o banco ao vivo e a
 * verdade) e a camada particionada pode nao estar criada. Sem esta distincao,
 * uma tabela ausente derrubava a resposta inteira para `success: false` e 500, e
 * o titular ficava sem saber se os dados dele sairam.
 */
export function tabelaInexistente(
  mensagem: string | null | undefined,
): boolean {
  const m = (mensagem ?? "").toLowerCase();
  if (!m) return false;
  if (m.includes("42p01")) return true;
  if (m.includes("could not find the table")) return true;
  if (m.includes("does not exist")) return true;
  return m.includes("relation") && m.includes("not exist");
}
