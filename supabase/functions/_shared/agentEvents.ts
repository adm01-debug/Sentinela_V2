/**
 * Tradução dos eventos do agente desktop para linhas de banco.
 *
 * Por que existe: `agent-collector` tratava 4 dos 9 `data_type` do seu proprio
 * schema e os outros 5 caiam num `default: result = { error: null }` que
 * respondia **200**. O agente considerava entregue, e:
 *
 *  - `keystroke` (keystroke.ts:87) — digitacao nunca chegava a tabela nenhuma,
 *    apesar de `KeystrokeDataSchema` existir no arquivo e nunca ser usado;
 *  - `idle` (idleDetector.ts:32) — tempo ocioso nunca era gravado;
 *  - `login`/`logout` (main.ts:328,345) — jornada nunca era registrada, e
 *    `attendance_records`, que `employeeService.ts:80` le para a metrica de
 *    presenca, ficava vazia;
 *  - `system_info` — sem produtor no agente hoje.
 *
 * Pior: violacao de USB (usbBlocker.ts:82) e bloqueio de PrintScreen
 * (printScreenBlocker.ts:35,74) sao enviados como `activity` com o motivo
 * codificado em `active_window`, campo que o insert de `keystroke_logs` nao
 * grava — a EVIDENCIA desaparecia. Aqui elas voltam a virar violacao de
 * seguranca, sem depender de atualizar o agente que ja esta instalado.
 *
 * Tudo aqui e funcao pura, testavel sem banco.
 */

/** Prefixos que o agente usa em `active_window` para marcar violacao. */
export const USB_PREFIX = "USB_VIOLATION:";
export const PRINTSCREEN_PREFIX = "PRINTSCREEN_BLOCKED:";

export type Severity = "low" | "medium" | "high" | "critical";

export interface AgentViolation {
  violation_type: string;
  severity: Severity;
  policy_name: string;
  description: string;
}

/**
 * Violacao escondida no `active_window` de um evento `activity`.
 * `null` quando a janela ativa e so uma janela normal.
 */
export function violationFromActiveWindow(
  activeWindow: string | null | undefined
): AgentViolation | null {
  const janela = (activeWindow ?? "").trim();
  if (!janela) return null;

  if (janela.startsWith(USB_PREFIX)) {
    const dispositivo = janela.slice(USB_PREFIX.length).trim();
    return {
      violation_type: "usb_device",
      severity: "high",
      policy_name: "Bloqueio de dispositivo USB",
      description: dispositivo
        ? `Dispositivo USB detectado: ${dispositivo}`
        : "Dispositivo USB detectado",
    };
  }

  if (janela.startsWith(PRINTSCREEN_PREFIX)) {
    const atalho = janela.slice(PRINTSCREEN_PREFIX.length).trim();
    return {
      violation_type: "printscreen_blocked",
      severity: "medium",
      policy_name: "Bloqueio de captura de tela",
      description: atalho
        ? `Tentativa de captura de tela bloqueada (${atalho})`
        : "Tentativa de captura de tela bloqueada",
    };
  }

  return null;
}

export interface KeystrokeEvent {
  total_keystrokes: number;
  words_typed?: number;
  special_keys?: number;
  app_name?: string;
  window_title?: string;
}

export interface KeystrokeRow {
  employee_name: string;
  device: string | null;
  keystrokes_count: number;
  active_time_seconds: number;
  idle_time_seconds: number;
  app_name: string | null;
  recorded_at: string;
  company_id: string | null;
}

/**
 * Linha de `keystroke_logs` para um relato de digitacao.
 *
 * `window_title` nao tem coluna nessa tabela e por isso NAO e gravado — a
 * alternativa seria inventar destino. Fica registrado em "Proximos passos":
 * precisa de coluna (DDL em producao, decisao do dono).
 */
export function keystrokeRow(
  ev: KeystrokeEvent,
  ctx: { employeeName: string; device: string | null; companyId: string | null; at: string }
): KeystrokeRow {
  return {
    employee_name: ctx.employeeName,
    device: ctx.device,
    keystrokes_count: Math.max(0, Math.trunc(ev.total_keystrokes)),
    // O relato e de digitacao, nao de janela de tempo: nao da para afirmar
    // quanto tempo ficou ativo nem ocioso, entao os dois ficam em zero em vez
    // de um numero inventado.
    active_time_seconds: 0,
    idle_time_seconds: 0,
    app_name: ev.app_name?.trim() || null,
    recorded_at: ctx.at,
    company_id: ctx.companyId,
  };
}

/** Linha de `keystroke_logs` para um periodo ocioso. */
export function idleRow(
  durationSeconds: number,
  ctx: { employeeName: string; device: string | null; companyId: string | null; at: string }
): KeystrokeRow {
  return {
    employee_name: ctx.employeeName,
    device: ctx.device,
    keystrokes_count: 0,
    active_time_seconds: 0,
    idle_time_seconds: Math.max(0, Math.trunc(durationSeconds)),
    app_name: null,
    recorded_at: ctx.at,
    company_id: ctx.companyId,
  };
}

export interface AttendanceExisting {
  actual_start: string | null;
  actual_end: string | null;
  total_worked_minutes: number | null;
}

export interface AttendancePatch {
  actual_start?: string;
  actual_end?: string;
  status?: string;
  total_worked_minutes?: number;
}

/**
 * Atualizacao de `attendance_records` para login/logout do agente.
 *
 * `login` grava `actual_start` apenas na PRIMEIRA vez do dia: o agente reinicia
 * com a maquina, e sobrescrever faria a jornada "comecar" a cada reinicio.
 * `logout` grava `actual_end` e recalcula o total trabalhado a partir do inicio
 * do dia — `null` quando nao houve login registrado, em vez de zero, que
 * passaria por "trabalhou nada".
 */
export function attendancePatch(
  kind: "login" | "logout",
  atISO: string,
  existing?: AttendanceExisting | null
): AttendancePatch {
  if (kind === "login") {
    if (existing?.actual_start) return {};
    return { actual_start: atISO, status: "present" };
  }

  const inicio = existing?.actual_start;
  if (!inicio) return { actual_end: atISO };

  const minutos = Math.round((new Date(atISO).getTime() - new Date(inicio).getTime()) / 60000);
  // Relogio da estacao pode voltar atras (ajuste de hora, fuso): total negativo
  // nao e jornada, e descartado.
  return minutos >= 0
    ? { actual_end: atISO, total_worked_minutes: minutos }
    : { actual_end: atISO };
}

/**
 * Data civil do registro de jornada.
 *
 * O agente envia `new Date().toISOString()`, sempre em UTC, entao o fuso da
 * estacao se perde: as 21:00 em Brasilia a data UTC ja e o dia seguinte e a
 * jornada da noite cairia no dia errado. Quando o agente informa `local_date`
 * (campo novo, opcional), ela vence; sem ela, cai na data UTC — o agente que
 * ja esta instalado continua funcionando.
 */
export function attendanceDate(atISO: string, localDate?: string | null): string {
  const informada = (localDate ?? "").trim();
  if (ehDataCivil(informada)) return informada;
  return atISO.slice(0, 10);
}

/**
 * Data civil YYYY-MM-DD que EXISTE no calendario. So casar o formato nao
 * bastava: "2026-13-99" passaria e o insert na coluna DATE derrubaria a
 * requisicao inteira do agente.
 */
function ehDataCivil(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const d = new Date(`${valor}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor;
}
