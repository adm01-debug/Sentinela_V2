/**
 * Regras de sessao do Live View compartilhadas entre o lado-agente
 * (`live-view-agent`) e os testes.
 *
 * O contrato (`docs/agent/live-view.md`) exige que o agente ignore `offer` de
 * sessao expirada, de outro agente/empresa ou ja encerrada, e que a sessao
 * nunca passe de 30 min. Sem isso um `offer` forjado num canal Realtime publico
 * faria a maquina do colaborador abrir a tela para quem nao tem permissao.
 */

/** Janela em que um `offer` de sessao `pending` ainda vale. */
export const CONSENT_WINDOW_MS = 5 * 60_000;

/** Teto legal da sessao (LGPD): passou disso, o backend encerra. */
export const MAX_SESSION_MS = 30 * 60_000;

export const END_REASONS = [
  "user_stopped",
  "viewer_stopped",
  "os_stopped",
  "max_duration",
  "agent_shutdown",
  "error",
] as const;

export type EndReason = (typeof END_REASONS)[number];

/** Status que ainda admitem o agente atender o `offer`. */
const OPEN_STATUSES = ["pending", "active"] as const;

export interface AgentIdentity {
  id: string;
  company_id: string;
}

export interface SessionLike {
  agent_id: string;
  company_id: string;
  status: string;
  created_at: string;
  started_at?: string | null;
}

export interface Usability {
  usable: boolean;
  reason?: string;
}

/**
 * Decide se o agente pode atender a sessao recebida no `offer`.
 * Puro de proposito: o handler e o teste usam a mesma decisao.
 */
export function isSessionUsable(
  session: SessionLike | null,
  agent: AgentIdentity,
  now = Date.now()
): Usability {
  if (!session) return { usable: false, reason: "session_not_found" };
  if (session.agent_id !== agent.id) return { usable: false, reason: "session_other_agent" };
  if (session.company_id !== agent.company_id) {
    return { usable: false, reason: "session_other_company" };
  }
  if (session.status === "denied") return { usable: false, reason: "session_denied" };
  if (session.status === "ended") return { usable: false, reason: "session_ended" };
  if (session.status === "error") return { usable: false, reason: "session_error" };
  if (!(OPEN_STATUSES as readonly string[]).includes(session.status)) {
    return { usable: false, reason: "session_unknown_status" };
  }
  if (session.status === "pending") {
    const created = Date.parse(session.created_at);
    if (!Number.isFinite(created)) return { usable: false, reason: "session_invalid" };
    if (now - created > CONSENT_WINDOW_MS) return { usable: false, reason: "session_expired" };
  }
  return { usable: true };
}

/** `true` quando a sessao ativa ja passou do teto de 30 min. */
export function isSessionOverMaxDuration(
  session: Pick<SessionLike, "status" | "started_at">,
  now = Date.now()
): boolean {
  if (session.status !== "active" || !session.started_at) return false;
  const started = Date.parse(session.started_at);
  if (!Number.isFinite(started)) return false;
  return now - started > MAX_SESSION_MS;
}

export function isEndReason(value: unknown): value is EndReason {
  return typeof value === "string" && (END_REASONS as readonly string[]).includes(value);
}

/** Metricas aceitas no heartbeat: escalares, sem payload aninhado. */
export function isMetrics(value: unknown): value is Record<string, number | string | null> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0 || entries.length > 12) return false;
  return entries.every(([, v]) => typeof v === "number" || typeof v === "string" || v === null);
}
