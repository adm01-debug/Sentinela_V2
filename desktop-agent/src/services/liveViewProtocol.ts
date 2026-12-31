import log from "electron-log";

/**
 * Regras puras do Live View lado-agente. Ficam fora do servico (que depende do
 * Electron) para poderem ser testadas no vitest sem DOM.
 */

export const CONSENT_TIMEOUT_MS = 45_000;
export const MAX_SESSION_MS = 30 * 60_000;
export const METRICS_INTERVAL_MS = 5_000;
export const RECONNECT_DELAY_MS = 8_000;

export const END_REASONS = [
  "user_stopped",
  "viewer_stopped",
  "os_stopped",
  "max_duration",
  "agent_shutdown",
  "error",
] as const;

export type LiveViewEndReason = (typeof END_REASONS)[number];

export interface LiveViewIceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export interface LiveViewHandshake {
  agent_id: string;
  company_id: string;
  employee_name: string;
  channel: string;
  realtime: { url: string; publishable_key: string; vsn: string };
  ice_servers: LiveViewIceServer[];
  consent_window_ms: number;
  max_session_ms: number;
  open_session: string | null;
}

export interface LiveViewSessionSnapshot {
  id: string;
  agent_id: string;
  company_id: string;
  status: string;
  consent_state: string;
  created_at: string;
  started_at: string | null;
}

export interface LiveViewValidateResponse {
  usable: boolean;
  reason?: string;
  session?: LiveViewSessionSnapshot;
  max_duration?: boolean;
}

export interface LiveViewSignal {
  event: string;
  session_id?: string;
  sdp?: string;
  candidate?: unknown;
  reason?: string;
  metrics?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function parseHandshake(raw: unknown): LiveViewHandshake | null {
  if (!isRecord(raw)) return null;
  const realtime = raw.realtime;
  if (!isRecord(realtime)) return null;
  if (!nonEmptyString(raw.agent_id) || !nonEmptyString(raw.company_id)) return null;
  if (!nonEmptyString(raw.channel)) return null;
  if (!nonEmptyString(realtime.url) || !nonEmptyString(realtime.publishable_key)) return null;
  const iceServers: LiveViewIceServer[] = [];
  if (Array.isArray(raw.ice_servers)) {
    for (const server of raw.ice_servers) {
      if (!isRecord(server)) continue;
      const urls = server.urls;
      const validUrls =
        nonEmptyString(urls) || (Array.isArray(urls) && urls.some((url) => nonEmptyString(url)));
      if (!validUrls) continue;
      iceServers.push({
        urls: urls as string | string[],
        username: nonEmptyString(server.username) ? server.username : undefined,
        credential: nonEmptyString(server.credential) ? server.credential : undefined,
      });
    }
  }
  return {
    agent_id: raw.agent_id,
    company_id: raw.company_id,
    employee_name: typeof raw.employee_name === "string" ? raw.employee_name : "",
    channel: raw.channel,
    realtime: {
      url: realtime.url,
      publishable_key: realtime.publishable_key,
      vsn: nonEmptyString(realtime.vsn) ? realtime.vsn : "1.0.0",
    },
    ice_servers: iceServers,
    consent_window_ms:
      typeof raw.consent_window_ms === "number" && raw.consent_window_ms > 0
        ? raw.consent_window_ms
        : CONSENT_TIMEOUT_MS,
    max_session_ms:
      typeof raw.max_session_ms === "number" && raw.max_session_ms > 0
        ? raw.max_session_ms
        : MAX_SESSION_MS,
    open_session: nonEmptyString(raw.open_session) ? raw.open_session : null,
  };
}

/** O offer so e aceito se trouxer session_id e SDP — qualquer outra coisa e ruido do canal. */
export function shouldAcceptOffer(signal: unknown): signal is LiveViewSignal {
  if (!isRecord(signal)) return false;
  if (signal.event !== "offer") return false;
  return nonEmptyString(signal.session_id) && nonEmptyString(signal.sdp);
}

export function mapEndReason(raw: unknown): LiveViewEndReason {
  return END_REASONS.includes(raw as LiveViewEndReason) ? (raw as LiveViewEndReason) : "error";
}

/** Metricas sao apenas escalares: o backend recusa objeto aninhado e o canal nao deve crescer. */
export function buildMetricsPayload(raw: unknown): Record<string, number> | null {
  if (!isRecord(raw)) return null;
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "number" && Number.isFinite(value)) out[key] = value;
  }
  return Object.keys(out).length > 0 ? out : null;
}

export function realtimeSocketUrl(realtime: LiveViewHandshake["realtime"]): string {
  const base = realtime.url.replace(/^http/, "ws").replace(/\/+$/, "");
  return `${base}/websocket?apikey=${encodeURIComponent(realtime.publishable_key)}&vsn=${encodeURIComponent(realtime.vsn)}`;
}

export interface LiveViewFetchLike {
  (
    url: string,
    init: { method: string; headers: Record<string, string>; body: string }
  ): Promise<{
    ok: boolean;
    status: number;
    json: () => Promise<unknown>;
  }>;
}

export async function callAgentEdge(
  apiUrl: string,
  agentKey: string,
  action: string,
  payload: Record<string, unknown>,
  fetchImpl: LiveViewFetchLike
): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetchImpl(`${apiUrl}/live-view-agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-agent-key": agentKey },
      body: JSON.stringify({ action, ...payload }),
    });
    if (!res.ok) {
      log.warn(`liveView: ${action} respondeu HTTP ${res.status}`);
      return null;
    }
    const body = await res.json();
    return isRecord(body) ? body : null;
  } catch (e) {
    log.warn(`liveView: ${action} falhou`, e);
    return null;
  }
}
