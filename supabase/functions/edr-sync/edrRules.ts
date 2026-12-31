// Regras da edge edr-sync, separadas do handler para serem testaveis.
//
// O handler so orquestra: valida entrada, autoriza, chama o console, grava.
// Toda decisao que pode errar de forma silenciosa mora aqui.

import { type EdrFornecedor, normalizarHostname } from "../_shared/edr.ts";

export type ModoEdr = "importar" | "acionar" | "testar";

export const MODOS: readonly ModoEdr[] = ["importar", "acionar", "testar"];

export function ehModoValido(valor: unknown): valor is ModoEdr {
  return typeof valor === "string" && (MODOS as readonly string[]).includes(valor);
}

// SSRF: o endpoint e digitado pelo admin. Sem esta validacao, um admin (ou
// conta comprometida) aponta a integracao para 169.254.169.254 e le metadata da
// cloud, ou para 127.0.0.1 e alcanca servico interno.
export interface ResultadoEndpoint {
  ok: boolean;
  motivo: string;
  url: string | null;
}

const HOSTS_BLOQUEADOS = new Set<string>([
  "localhost",
  "metadata.google.internal",
  "169.254.169.254",
]);

export function validarEndpoint(bruto: unknown): ResultadoEndpoint {
  if (typeof bruto !== "string" || bruto.trim().length === 0) {
    return { ok: false, motivo: "endpoint_ausente", url: null };
  }
  let url: URL;
  try {
    url = new URL(bruto.trim());
  } catch {
    return { ok: false, motivo: "endpoint_invalido", url: null };
  }
  // Console de EDR e sempre HTTPS: credencial do tenant trafega no header.
  if (url.protocol !== "https:") {
    return { ok: false, motivo: "endpoint_exige_https", url: null };
  }
  const host = url.hostname.toLowerCase();
  if (HOSTS_BLOQUEADOS.has(host)) {
    return { ok: false, motivo: "endpoint_interno_bloqueado", url: null };
  }
  if (
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host.startsWith("[") ||
    host === "0.0.0.0"
  ) {
    return { ok: false, motivo: "endpoint_interno_bloqueado", url: null };
  }
  if (!/\./.test(host)) {
    return { ok: false, motivo: "endpoint_sem_dominio", url: null };
  }
  return { ok: true, motivo: "ok", url: url.toString().replace(/\/+$/, "") };
}

// Janela de importacao. Sem teto, um console com 2 milhoes de deteccoes
// derruba a funcao por timeout e o operador acha que "nada foi importado".
export const JANELA_MAXIMA_DIAS = 90;

export function janelaImportacao(
  dias: unknown,
  agora: Date = new Date()
): {
  de: string;
  ate: string;
  dias: number;
} {
  const n = typeof dias === "number" && Number.isFinite(dias) ? Math.floor(dias) : 7;
  const diasEfetivos = Math.max(1, Math.min(JANELA_MAXIMA_DIAS, n));
  const ate = agora.toISOString();
  const de = new Date(agora.getTime() - diasEfetivos * 24 * 60 * 60 * 1000).toISOString();
  return { de, ate, dias: diasEfetivos };
}

// Traducao do JSON cru de cada console para o formato interno.
// Campos ausentes viram null em vez de quebrar a importacao: um console
// mudando o schema nao pode impedir importar o resto.
export interface EntradaBruta {
  id_externo: string;
  hostname: string | null;
  host_id: string | null;
  severidade_bruta: unknown;
  titulo: string;
  tecnica_mitre: string | null;
  ip_origem: string | null;
  ip_destino: string | null;
  ocorrida_em: string;
  bruto: Record<string, unknown>;
}

export function texto(valor: unknown): string | null {
  return typeof valor === "string" && valor.trim().length > 0 ? valor.trim() : null;
}

export function lerCrowdstrike(row: Record<string, unknown>): EntradaBruta | null {
  const id = texto(row.detection_id) ?? texto(row.composite_id);
  if (!id) return null;
  return {
    id_externo: id,
    hostname: texto(row.hostname) ?? texto(row.device_name),
    host_id: texto(row.device_id),
    severidade_bruta: row.max_severity_displayname ?? row.severity_name,
    titulo: texto(row.detection_name) ?? texto(row.tactic) ?? "Deteccao CrowdStrike",
    tecnica_mitre: texto(row.technique_id),
    ip_origem: texto(row.local_ip) ?? texto(row.remote_address),
    ip_destino: texto(row.remote_address),
    ocorrida_em: texto(row.created_timestamp) ?? new Date(0).toISOString(),
    bruto: row,
  };
}

export function lerSentinelone(row: Record<string, unknown>): EntradaBruta | null {
  const id = texto(row.id) ?? texto(row.activityUuid);
  if (!id) return null;
  const agent = (row.agentRealtimeInfo ?? {}) as Record<string, unknown>;
  const threat = (row.threatInfo ?? {}) as Record<string, unknown>;
  const indicators = Array.isArray(row.indicators) ? row.indicators : [];
  const ipOrigem =
    indicators.map((i) => texto((i as Record<string, unknown>)?.value)).find((v) => v !== null) ??
    texto(agent.localIp);
  return {
    id_externo: id,
    hostname: texto(agent.agentComputerName) ?? texto(agent.computerName),
    host_id: texto(agent.agentId) ?? texto(agent.id),
    severidade_bruta: texto(threat.threatLevel) ?? texto(row.threatLevel),
    titulo: texto(threat.threatName) ?? texto(row.title) ?? "Deteccao SentinelOne",
    tecnica_mitre: texto(threat.techniqueId),
    ip_origem: ipOrigem ?? null,
    ip_destino: texto(row.externalIp),
    ocorrida_em: texto(row.createdAt) ?? texto(threat.createdAt) ?? new Date(0).toISOString(),
    bruto: row,
  };
}

export function lerDefender(row: Record<string, unknown>): EntradaBruta | null {
  const id = texto(row.id) ?? texto(row.alertId);
  if (!id) return null;
  return {
    id_externo: id,
    hostname: texto(row.deviceName) ?? texto(row.computerDnsName),
    host_id: texto(row.deviceId),
    severidade_bruta: row.severity,
    titulo: texto(row.title) ?? "Deteccao Defender",
    tecnica_mitre: texto(row.mitreTechnique),
    ip_origem: texto(row.localIp),
    ip_destino: texto(row.remoteIp),
    ocorrida_em:
      texto(row.createdDateTime) ?? texto(row.firstEventTime) ?? new Date(0).toISOString(),
    bruto: row,
  };
}

export function lerDeteccao(
  fornecedor: EdrFornecedor,
  row: Record<string, unknown>
): EntradaBruta | null {
  switch (fornecedor) {
    case "crowdstrike":
      return lerCrowdstrike(row);
    case "sentinelone":
      return lerSentinelone(row);
    case "defender":
      return lerDefender(row);
    default:
      return null;
  }
}

// Deteccao sem hostname nao pode ser gravada (hostname e NOT NULL) e nao
// correlaciona com nada. Contamos e seguimos, em vez de abortar o lote.
export function separarImportaveis(entradas: readonly (EntradaBruta | null)[]): {
  validas: EntradaBruta[];
  descartadas: number;
} {
  const validas: EntradaBruta[] = [];
  let descartadas = 0;
  for (const e of entradas) {
    if (e === null || normalizarHostname(e.hostname) === null) {
      descartadas++;
      continue;
    }
    validas.push(e);
  }
  return { validas, descartadas };
}

// Acoes que so fazem sentido com o isolamento habilitado no console. Sem esta
// trava, o admin clica "isolar" e o console recusa com 403 confuso.
export function acaoPermitida(
  acao: string,
  permiteIsolamento: boolean
): { ok: boolean; motivo: string } {
  const deIsolamento = acao === "isolar_host" || acao === "varrer_host";
  if (deIsolamento && !permiteIsolamento) {
    return { ok: false, motivo: "isolamento_desabilitado_no_console" };
  }
  return { ok: true, motivo: "ok" };
}

// Circuit breaker: console com 3 falhas seguidas fica pausado. Sem isso um
// endpoint morto consome o timeout da funcao em todo cron.
export const LIMITE_FALHAS_CONSECUTIVAS = 3;

export function proximoPausadoEm(falhas: number, agora: Date = new Date()): string | null {
  if (falhas < LIMITE_FALHAS_CONSECUTIVAS) return null;
  return new Date(agora.getTime() + 15 * 60 * 1000).toISOString();
}

export function consoleSuspeito(pausadoAte: string | null, agora: Date = new Date()): boolean {
  if (!pausadoAte) return false;
  return new Date(pausadoAte).getTime() > agora.getTime();
}
