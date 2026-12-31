/**
 * Regras de ingestao de incidente DLP enviado pelo agente.
 *
 * Defeitos encontrados na execucao:
 *
 * - **Um campo ruim derrubava a remessa inteira.** `insert(rows)` sem validar
 *   nada: um `match_count: "abc"`, um `detected_at` invalido ou um `policy_id`
 *   que nao e uuid fazia o Postgres recusar o lote e **nenhum** incidente ser
 *   gravado (500). Num produto de DLP isso e perda de evidencia: o clipboard
 *   com dado pessoal passou e o painel nao registrou.
 * - **Sem teto de lote.** O agente podia mandar 100 mil linhas num INSERT so,
 *   que estoura o timeout da edge e tambem perde tudo.
 * - **Relogio adiantado.** `detected_at` vinha do relogio da maquina do
 *   usuario: um PC com data em 2099 criava incidente "futuro" que aparece
 *   sempre no topo da lista de recentes.
 * - **`classifiers` como objeto.** `classifiers[0]` podia ser objeto e ia
 *   direto para uma coluna `text`, derrubando o lote.
 */

import { normalizeSeverity } from "../_shared/dlpAlert.ts";

export const MAX_LOTE = 500;
export const TAMANHO_DO_BLOCO = 200;
/** Tolerancia para relogio adiantado antes de carimbar `now()`. */
export const FOLGA_FUTURO_MS = 5 * 60 * 1000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function idUuid(valor: unknown): string | null {
  return typeof valor === "string" && UUID.test(valor.trim()) ? valor.trim() : null;
}

/** Texto curto e seguro para coluna `text`: string nao vazia ou `null`. */
export function textoOuNulo(valor: unknown, limite = 500): string | null {
  if (typeof valor !== "string") return null;
  const t = valor.trim();
  if (!t) return null;
  return t.length > limite ? t.slice(0, limite) : t;
}

/** `classifiers[]` pode vir como string ou objeto; objeto nunca vira coluna. */
export function codigoDoClassificador(i: Record<string, unknown>): string | null {
  const lista = Array.isArray(i.classifiers) ? i.classifiers : [];
  for (const item of lista) {
    if (typeof item === "string" && item.trim()) return item.trim();
    if (item && typeof item === "object") {
      const c = (item as Record<string, unknown>).code ?? (item as Record<string, unknown>).code_id;
      if (typeof c === "string" && c.trim()) return c.trim();
    }
  }
  return textoOuNulo(i.classifier_code, 200);
}

/** `policy_ids[]`/`policy_id`: so uuid; qualquer outra coisa vira `null`. */
export function politicaDoIncidente(i: Record<string, unknown>): string | null {
  const lista = Array.isArray(i.policy_ids) ? i.policy_ids : [];
  for (const item of lista) {
    const id = idUuid(item);
    if (id) return id;
  }
  return idUuid(i.policy_id);
}

/** Contagem de ocorrencias: inteiro >= 1, com teto para nao estourar `integer`. */
export function contagemDeOcorrencias(valor: unknown): number {
  const n = typeof valor === "number" ? valor : parseInt(String(valor ?? ""), 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(Math.trunc(n), 1_000_000);
}

/**
 * Carimbo do incidente. Data invalida ou no futuro (relogio adiantado) vira
 * `agora`: o incidente sempre entra na janela de "recentes".
 */
export function carimboDaDeteccao(valor: unknown, agoraMs: number): string {
  const agora = new Date(agoraMs);
  if (typeof valor !== "string" && typeof valor !== "number") return agora.toISOString();
  const t = new Date(valor).getTime();
  if (!Number.isFinite(t)) return agora.toISOString();
  if (t > agoraMs + FOLGA_FUTURO_MS) return agora.toISOString();
  return new Date(t).toISOString();
}

export interface ChaveDoAgente {
  company_id: string | null;
  employee_name: string | null;
  device_name: string | null;
}

export interface LinhaDeIncidente {
  company_id: string | null;
  employee_name: string | null;
  device_name: string | null;
  source_type: string;
  action_taken: string;
  severity: string;
  classifier_code: string | null;
  policy_id: string | null;
  app_name: string | null;
  window_title: string | null;
  match_count: number;
  match_summary: string | null;
  evidence_url: string | null;
  metadata: Record<string, unknown>;
  detected_at: string;
}

export interface RemessaNormalizada {
  linhas: LinhaDeIncidente[];
  /** Entradas que nem eram objeto — descartadas antes de tocar o banco. */
  descartados: number;
  /** Quantos lotes de `TAMANHO_DO_BLOCO` a remessa ocupa. */
  blocos: number;
}

function objeto(i: unknown): Record<string, unknown> | null {
  return i && typeof i === "object" && !Array.isArray(i) ? (i as Record<string, unknown>) : null;
}

/**
 * Normaliza a remessa. Nunca lanca: entrada invalida e descartada (e contada)
 * em vez de derrubar os incidentes validos que vieram no mesmo lote.
 */
export function normalizarRemessa(
  bruto: unknown[],
  chave: ChaveDoAgente,
  agoraMs: number,
  agentKeyId: string | null
): RemessaNormalizada & { agentKeyId: string | null } {
  const linhas: LinhaDeIncidente[] = [];
  let descartados = 0;

  for (const item of bruto) {
    const i = objeto(item);
    if (!i) {
      descartados += 1;
      continue;
    }
    linhas.push({
      company_id: chave.company_id,
      employee_name: textoOuNulo(chave.employee_name) ?? textoOuNulo(i.employee_name, 200),
      device_name: textoOuNulo(chave.device_name) ?? textoOuNulo(i.device_name, 200),
      source_type: textoOuNulo(i.source_type, 40) ?? "clipboard",
      action_taken: textoOuNulo(i.action_taken, 40) ?? "alert",
      // A coluna guarda o valor normalizado: `CRITICAL` gravado cru aparecia
      // diferente do limiar usado no alerta.
      severity: normalizeSeverity(typeof i.severity === "string" ? i.severity : null),
      classifier_code: codigoDoClassificador(i),
      policy_id: politicaDoIncidente(i),
      app_name: textoOuNulo(i.app_name, 200),
      window_title: textoOuNulo(i.window_title, 500),
      match_count: contagemDeOcorrencias(i.match_count),
      match_summary: textoOuNulo(i.match_summary, 2000),
      evidence_url: textoOuNulo(i.evidence_url, 1000),
      metadata:
        i.metadata && typeof i.metadata === "object" && !Array.isArray(i.metadata)
          ? (i.metadata as Record<string, unknown>)
          : {},
      detected_at: carimboDaDeteccao(i.detected_at, agoraMs),
    });
  }

  return {
    linhas: linhas.slice(0, MAX_LOTE),
    descartados: descartados + Math.max(0, linhas.length - MAX_LOTE),
    blocos: Math.max(1, Math.ceil(Math.min(linhas.length, MAX_LOTE) / TAMANHO_DO_BLOCO)),
    agentKeyId,
  } as RemessaNormalizada & { agentKeyId: string | null };
}

/** Fatias de `TAMANHO_DO_BLOCO` para o INSERT nao estourar o limite da edge. */
export function blocosDeInsert<T>(linhas: ReadonlyArray<T>): T[][] {
  const blocos: T[][] = [];
  for (let i = 0; i < linhas.length; i += TAMANHO_DO_BLOCO) {
    blocos.push(linhas.slice(i, i + TAMANHO_DO_BLOCO));
  }
  return blocos;
}

export interface ResumoDaRemessa {
  gravados: number;
  descartados: number;
  alertas: number;
  erroDeGravacao: boolean;
  erroDeLog: boolean;
  erroDeAlerta: boolean;
}

/**
 * Resposta honesta.
 *
 * - nada gravado por erro de banco → **500**;
 * - gravou tudo, log/alerta ok → **200**;
 * - gravou, mas perdeu log de redacao, deixou alerta falhar ou descartou
 *   entrada → **207** com o motivo (antes era 200 `ok: true` sempre, e o
 *   incidente descartado desaparecia sem rastro).
 */
export function resumoDaRemessa(r: ResumoDaRemessa): {
  http: number;
  body: Record<string, unknown>;
} {
  const ok = r.gravados > 0 && !r.erroDeLog && !r.erroDeAlerta && r.descartados === 0;
  if (!r.erroDeGravacao && ok) {
    return {
      http: 200,
      body: {
        ok: true,
        inserted: r.gravados,
        discarded: 0,
        dlp_alerts: r.alertas,
      },
    };
  }
  const http = r.erroDeGravacao && r.gravados === 0 ? 500 : 207;
  return {
    http,
    body: {
      ok: false,
      inserted: r.gravados,
      discarded: r.descartados,
      dlp_alerts: r.alertas,
      reasons: [
        ...(r.erroDeGravacao ? ["insert_failed"] : []),
        ...(r.erroDeLog ? ["redaction_log_failed"] : []),
        ...(r.erroDeAlerta ? ["dlp_alert_failed"] : []),
        ...(r.descartados > 0 ? ["invalid_entries"] : []),
      ],
    },
  };
}
