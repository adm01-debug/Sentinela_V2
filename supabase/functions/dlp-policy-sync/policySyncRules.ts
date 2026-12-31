/**
 * Regras do sync de politica que o agente (desktop) consome.
 *
 * Nasceram de defeitos reais confirmados no banco de producao:
 *
 * - `monitoring_settings.screen_capture` tem `enabled: true` hoje e a edge
 *   devolvia so `blur_sensitive` e `interval_minutes`. O agente continuava
 *   capturando com a politica desligada no painel.
 * - `interval_minutes: null` (chave sem o campo) chegava ao agente como
 *   "mantenha o do build" e o painel mostrava 5 min como se fosse escolha do
 *   admin. Agora o valor devolvido e sempre o efetivo.
 * - `scope`/`keywords` de `dlp_policies` vem como array do Postgres, mas uma
 *   linha gravada por SQL pode trazer nulo ou texto solto; o motor do agente
 *   itera o array e estourava em `null`.
 * - `custom_pattern` e regex executada no agente. Regex invalida ou
 *   patologicamente longa travava o matcher a cada arquivo, sem limite.
 * - `chunk_hash` sem validacao: o agente compara hash exato, entao linha com
 *   espaco sobrando ou caixa diferente nunca casava e o documento cadastrado
 *   nao era detectado.
 */

export const TETO_CAPTURA_MINUTOS = 1440;
export const PISO_CAPTURA_MINUTOS = 1;
export const CAPTURA_PADRAO_MINUTOS = 5;

/** Teto de tamanho de regex de classificador/politica. */
export const TETO_PATTERN = 2000;
/** Teto de itens em `keywords`/`scope` de uma politica. */
export const TETO_ITENS_SCOPE = 50;
export const TETO_ITENS_KEYWORDS = 200;

const SEVERIDADES = ["low", "medium", "high", "critical"];
const ACOES = ["alert", "redact", "block"];
const ESCOPOS = ["clipboard", "screenshot", "file", "email", "upload", "keystroke"];

export interface PoliticaCaptura {
  enabled: boolean;
  blur_sensitive: boolean;
  interval_minutes: number;
}

function inteiro(valor: unknown): number | null {
  const n = Number(valor);
  if (!Number.isFinite(n)) return null;
  return Math.round(n);
}

/**
 * Politica de captura efetiva.
 *
 * `enabled` default TRUE: chave sem o campo continua capturando, como antes.
 * `interval_minutes` cai para o padrao do build (5) quando ausente ou fora da
 * faixa, em vez de `null` — o agente nao tem como adivinhar o padrao e o
 * painel precisa mostrar o valor que realmente roda.
 */
export function politicaDeCaptura(
  valor: Record<string, unknown> | null | undefined
): PoliticaCaptura {
  const v = valor ?? {};
  const bruto = inteiro(v.interval_minutes);
  const minutos =
    bruto === null
      ? CAPTURA_PADRAO_MINUTOS
      : Math.min(TETO_CAPTURA_MINUTOS, Math.max(PISO_CAPTURA_MINUTOS, bruto));
  return {
    enabled: v.enabled !== false,
    blur_sensitive: v.blur_sensitive === true,
    interval_minutes: minutos,
  };
}

/** Lista de texto: descarta nulo, numero, item vazio, duplicado e excesso. */
export function listaDeTexto(valor: unknown, teto: number): string[] {
  const lista = Array.isArray(valor) ? valor : typeof valor === "string" ? valor.split(",") : [];
  const vistos = new Set<string>();
  const saida: string[] = [];
  for (const item of lista) {
    if (typeof item !== "string") continue;
    const texto = item.trim();
    if (!texto || vistos.has(texto.toLowerCase())) continue;
    vistos.add(texto.toLowerCase());
    saida.push(texto);
    if (saida.length >= teto) break;
  }
  return saida;
}

/** Regex que o agente consegue executar; `null` quando invalida ou grande demais. */
export function patternUtilizavel(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const texto = valor.trim();
  if (!texto || texto.length > TETO_PATTERN) return null;
  try {
    new RegExp(texto);
    return texto;
  } catch {
    return null;
  }
}

function daLista(valor: unknown, aceitos: readonly string[], padrao: string): string {
  const texto = String(valor ?? "")
    .trim()
    .toLowerCase();
  return aceitos.includes(texto) ? texto : padrao;
}

/** Hash de fingerprint em minusculas; `null` quando nao e hex de 32-128. */
export function hashUtilizavel(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const texto = valor.trim().toLowerCase();
  if (!/^[a-f0-9]{32,128}$/.test(texto)) return null;
  return texto;
}

export interface PoliticaBruta {
  id?: string | null;
  name?: string | null;
  classifier_id?: string | null;
  custom_pattern?: string | null;
  keywords?: unknown;
  severity?: string | null;
  action?: string | null;
  scope?: unknown;
  is_active?: boolean | null;
}

export interface PoliticaSaida {
  id: string | null;
  name: string;
  classifier_code: string | null;
  custom_pattern: string | null;
  keywords: string[];
  severity: string;
  action: string;
  scope: string[];
  is_active: boolean;
}

/**
 * Normaliza uma linha de `dlp_policies`.
 *
 * Politica sem classificador E sem padrao valido nao detecta nada — devolve
 * `null` para nao ocupar espaco no payload do agente.
 */
export function normalizarPolitica(
  bruto: PoliticaBruta,
  codigosPorId: ReadonlyMap<string, string>
): PoliticaSaida | null {
  const codigo = bruto.classifier_id ? (codigosPorId.get(bruto.classifier_id) ?? null) : null;
  const padrao = patternUtilizavel(bruto.custom_pattern);
  if (!codigo && !padrao) return null;
  return {
    id: bruto.id ?? null,
    name: String(bruto.name ?? "").trim() || "Politica sem nome",
    classifier_code: codigo,
    custom_pattern: padrao,
    keywords: listaDeTexto(bruto.keywords, TETO_ITENS_KEYWORDS),
    severity: daLista(bruto.severity, SEVERIDADES, "medium"),
    action: daLista(bruto.action, ACOES, "alert"),
    scope: listaDeTexto(bruto.scope, TETO_ITENS_SCOPE),
    is_active: bruto.is_active !== false,
  };
}

export interface FingerprintBruto {
  id?: string | null;
  document_name?: string | null;
  document_type?: string | null;
  chunk_hash?: string | null;
  chunk_index?: number | null;
  total_chunks?: number | null;
  severity?: string | null;
  action?: string | null;
}

export interface FingerprintSaida {
  id: string | null;
  document_name: string;
  document_type: string | null;
  chunk_hash: string;
  chunk_index: number;
  total_chunks: number;
  severity: string;
  action: string;
}

/** Linha de fingerprint utilizavel pelo matcher; `null` quando o hash nao serve. */
export function normalizarFingerprint(bruto: FingerprintBruto): FingerprintSaida | null {
  const hash = hashUtilizavel(bruto.chunk_hash);
  if (!hash) return null;
  const indice = inteiro(bruto.chunk_index) ?? 0;
  const total = inteiro(bruto.total_chunks) ?? 1;
  return {
    id: bruto.id ?? null,
    document_name: String(bruto.document_name ?? "").trim() || "Documento",
    document_type: bruto.document_type ? String(bruto.document_type) : null,
    chunk_hash: hash,
    chunk_index: Math.max(0, indice),
    total_chunks: Math.max(1, total),
    severity: daLista(bruto.severity, SEVERIDADES, "high"),
    action: daLista(bruto.action, ACOES, "alert"),
  };
}

/** Classificador so sai com codigo e pattern executavel. */
export function normalizarClassificador(bruto: {
  code?: string | null;
  name?: string | null;
  pattern?: string | null;
  validator?: string | null;
  default_severity?: string | null;
  default_action?: string | null;
}): Record<string, string | null> | null {
  const code = String(bruto.code ?? "").trim();
  const pattern = patternUtilizavel(bruto.pattern);
  if (!code || !pattern) return null;
  return {
    code,
    name: bruto.name ? String(bruto.name) : code,
    pattern,
    validator: bruto.validator ? String(bruto.validator) : null,
    default_severity: daLista(bruto.default_severity, SEVERIDADES, "medium"),
    default_action: daLista(bruto.default_action, ACOES, "alert"),
  };
}

/** Escopo do classificador (nao existe na tabela; mantido para o contrato). */
export const ESCOPOS_VALIDOS: readonly string[] = ESCOPOS;
