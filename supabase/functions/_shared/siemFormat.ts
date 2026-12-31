/**
 * Formatacao e politica de retry do encaminhamento SIEM.
 *
 * Por que existe: `enqueue_siem_event` (migration 20260421014222) enfileira em
 * `siem_event_outbox` a cada INSERT em `security_violations`, `dlp_incidents` e
 * `user_risk_scores`, a UI de `/admin/siem` cadastra conectores e le a fila e o
 * log de entrega — mas **nenhuma funcao drenava a fila**. Sem consumidor, todo
 * evento ficava `pending` para sempre.
 *
 * Tudo aqui e funcao pura, para o contrato de cada tipo de conector ser
 * testavel sem rede (ver siemFormat_test.ts).
 *
 * CREDENCIAL: nunca sai do repo nem do banco. O token de cada conector vem de
 * uma variavel de ambiente da edge function, cujo nome e derivado do nome do
 * conector (`SIEM_TOKEN_<SLUG>`) ou declarado em `config.token_env` — este
 * ultimo restrito a nomes `SIEM_TOKEN_*` (ver TOKEN_ENV_PERMITIDO), porque quem
 * cadastra o conector e o admin da empresa e um nome livre deixava a funcao
 * entregar qualquer secret da edge, inclusive a service_role. A coluna
 * `encrypted_credentials` NAO e lida: nao existe chave de decifracao no
 * projeto, e tratar texto "encrypted" como token em claro seria pior do que
 * nao ter credencial.
 */

export type SiemConnectorType =
  "splunk_hec" | "microsoft_sentinel" | "syslog_cef" | "generic_webhook";

export interface SiemConnectorLike {
  id: string;
  name: string;
  connector_type: SiemConnectorType;
  endpoint: string;
  timeout_ms: number;
  config: Record<string, unknown> | null;
}

export interface SiemEventLike {
  id: string;
  event_type: string;
  source_table: string | null;
  source_id: string | null;
  payload: Record<string, unknown>;
  enqueued_at: string;
}

export interface PreparedRequest {
  url: string;
  headers: Record<string, string>;
  body: string;
}

export type PrepareResult =
  { ok: true; request: PreparedRequest } | { ok: false; reason: string; retriable: boolean };

/** Tentativas antes de mandar o evento para dead_letter. */
export const MAX_ATTEMPTS = 6;
/** Falhas consecutivas do conector antes de abrir o circuito. */
export const CIRCUIT_BREAKER_FAILURES = 10;
/** Quanto tempo o conector fica pausado quando o circuito abre. */
export const CIRCUIT_BREAKER_PAUSE_MS = 15 * 60 * 1000;

/**
 * Espera exponencial com teto de 1h: 1min, 2, 4, 8, 16, 32.
 * Sem jitter de proposito — a fila e drenada por um cron de minuto fixo, entao
 * espalhar dentro do minuto nao muda nada e tira a previsibilidade do retry.
 */
export function backoffMs(attempts: number): number {
  const safe = Math.max(0, Math.min(attempts, 10));
  return Math.min(60_000 * 2 ** safe, 60 * 60_000);
}

/** `Splunk HEC Prod` -> `SIEM_TOKEN_SPLUNK_HEC_PROD` */
export function connectorTokenEnvName(connectorName: string): string {
  const slug = connectorName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `SIEM_TOKEN_${slug || "DEFAULT"}`;
}

/**
 * Unico formato de nome de secret aceito em `config.token_env`. Fora disso a
 * entrega e recusada como erro de configuracao.
 */
export const TOKEN_ENV_PERMITIDO = /^SIEM_TOKEN_[A-Z0-9_]+$/;

const SEVERITY_RANK: Record<string, number> = { low: 3, medium: 6, high: 8, critical: 10 };

const str = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));

/**
 * Escapa uma EXTENSAO CEF: `\`, `=` e nova linha. No corpo `k=v` o separador e
 * o `=`, entao e ele que precisa de barra; `|` ali e literal.
 */
export function cefEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/=/g, "\\=").replace(/\r?\n/g, " ");
}

/**
 * Escapa um campo do CABECALHO CEF, onde o separador e o `|` — e so ele, junto
 * com a propria barra, precisa de escape (ArcSight CEF 23.x, secao "Escaping").
 * Usar o escape de extensao aqui era errado nos dois sentidos: deixava o `|`
 * passar (um `classifier_code` com pipe cria campos a mais, o coletor recusa a
 * linha e a tela segue mostrando 100% de entrega) e escapava `=`, que no
 * cabecalho e caractere comum e chegava ao SIEM como `\=`.
 */
export function cefEscapeHeader(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

/** Linha CEF:0 do evento. Campos ausentes nao viram string "undefined". */
export function cefLine(event: SiemEventLike): string {
  const p = event.payload ?? {};
  const severity = str(p.severity || p.level || "medium").toLowerCase();
  const name = str(p.violation_type || p.classifier_code || p.event_type || event.event_type);
  const header = [
    "CEF:0",
    "Sentinela",
    "Sentinela V2",
    "2",
    cefEscapeHeader(event.event_type),
    cefEscapeHeader(name || event.event_type),
    String(SEVERITY_RANK[severity] ?? 6),
  ].join("|");

  const ext: Array<[string, unknown]> = [
    ["externalId", event.source_id],
    ["suser", p.employee_name],
    ["src", p.ip_address],
    ["dhost", p.device || p.device_name],
    ["msg", p.description || p.match_summary],
    ["cat", event.source_table],
    ["rt", p.created_at || p.detected_at || event.enqueued_at],
  ];

  const pairs = ext
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${cefEscape(str(v))}`);

  return `${header}|${pairs.join(" ")}`;
}

/**
 * Monta a requisicao para o conector. Devolve `ok: false` quando a entrega e
 * impossivel como configurada — distinguindo o que vale retry (nada aqui) do
 * que e erro de configuracao (`retriable: false`), para o evento ir direto a
 * dead_letter em vez de tentar 6 vezes o que nunca vai funcionar.
 */
export function prepareRequest(
  connector: SiemConnectorLike,
  event: SiemEventLike,
  env: (name: string) => string | undefined
): PrepareResult {
  const endpoint = (connector.endpoint ?? "").trim();
  if (!/^https?:\/\//i.test(endpoint)) {
    // udp:// e tcp:// sao aceitos no cadastro, mas o runtime das edge functions
    // nao abre socket cru: so HTTP(S) sai daqui. Mandar para dead_letter com o
    // motivo e melhor que acumular fila invisivel.
    return {
      ok: false,
      retriable: false,
      reason: `endpoint ${endpoint.split(":")[0] || "(vazio)"} nao suportado pelo runtime: use um coletor HTTP(S)`,
    };
  }

  const config = connector.config ?? {};
  const declarado = typeof config.token_env === "string" ? config.token_env.trim() : "";
  if (declarado && !TOKEN_ENV_PERMITIDO.test(declarado)) {
    // `config.token_env` vem de `siem_connectors`, que o admin da empresa
    // escreve pela tela de conectores. Sem lista branca, bastava cadastrar
    // token_env = "SUPABASE_SERVICE_ROLE_KEY" e endpoint no proprio servidor
    // para esta funcao entregar a chave mestra do banco no header
    // Authorization: leitura e escrita de TODAS as empresas, por cima da RLS.
    // O nome do secret e dado de configuracao, nao escolha livre de quem
    // cadastra.
    return {
      ok: false,
      retriable: false,
      reason: `token_env ${declarado} recusado: use um secret SIEM_TOKEN_<NOME>`,
    };
  }
  const tokenEnv = declarado || connectorTokenEnvName(connector.name);
  const token = (env(tokenEnv) ?? "").trim();

  const needsToken =
    connector.connector_type === "splunk_hec" || connector.connector_type === "microsoft_sentinel";
  if (needsToken && !token) {
    return {
      ok: false,
      retriable: false,
      reason: `credencial ausente: defina o secret ${tokenEnv} nas edge functions`,
    };
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  let body: string;

  switch (connector.connector_type) {
    case "splunk_hec": {
      headers.Authorization = `Splunk ${token}`;
      body = JSON.stringify({
        time: Math.floor(new Date(event.enqueued_at).getTime() / 1000),
        host: "sentinela-v2",
        source: event.source_table ?? "sentinela",
        sourcetype: typeof config.sourcetype === "string" ? config.sourcetype : "_json",
        ...(typeof config.index === "string" ? { index: config.index } : {}),
        event: { event_type: event.event_type, outbox_id: event.id, ...event.payload },
      });
      break;
    }
    case "microsoft_sentinel": {
      headers.Authorization = `Bearer ${token}`;
      if (typeof config.stream_name === "string") headers["x-ms-stream-name"] = config.stream_name;
      body = JSON.stringify([
        {
          TimeGenerated: event.enqueued_at,
          EventType: event.event_type,
          SourceTable: event.source_table,
          SourceId: event.source_id,
          OutboxId: event.id,
          Payload: event.payload,
        },
      ]);
      break;
    }
    case "syslog_cef": {
      headers["Content-Type"] = "text/plain; charset=utf-8";
      if (token) headers.Authorization = `Bearer ${token}`;
      body = cefLine(event);
      break;
    }
    case "generic_webhook":
    default: {
      if (token) headers.Authorization = `Bearer ${token}`;
      body = JSON.stringify({
        outbox_id: event.id,
        event_type: event.event_type,
        source_table: event.source_table,
        source_id: event.source_id,
        enqueued_at: event.enqueued_at,
        payload: event.payload,
      });
      break;
    }
  }

  // Cabecalhos extras nao secretos declarados no conector (ex.: X-Tenant).
  if (config.headers && typeof config.headers === "object") {
    for (const [k, v] of Object.entries(config.headers as Record<string, unknown>)) {
      if (typeof v === "string" && !/authorization/i.test(k)) headers[k] = v;
    }
  }

  return { ok: true, request: { url: endpoint, headers, body } };
}

/** 2xx entrega; 408/429/5xx valem retry; o resto e erro do cliente. */
export function isRetriableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

export function excerpt(text: string, max = 500): string {
  return text.length <= max ? text : `${text.slice(0, max)}…`;
}
