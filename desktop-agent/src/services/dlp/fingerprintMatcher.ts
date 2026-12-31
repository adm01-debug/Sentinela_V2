import { createHash } from "node:crypto";
import log from "electron-log";

// ============================================================
// Fingerprint matcher - detecta texto de documentos protegidos
//
// O texto que casa vem de dlp_fingerprints (preenchida pela tela
// /admin/dlp/fingerprints). Este modulo replica EXATAMENTE o particionamento e o
// hash do cliente (src/hooks/useDlpFingerprintsPage.ts): chunk de 256 caracteres
// sobre o texto normalizado, SHA-256 em hex minusculo. Qualquer divergencia aqui
// faz o match nunca acontecer, e o sintoma e silencioso - so fingerprints nao
// batendo, sem erro nenhum no log.
// ============================================================

export const CHUNK_SIZE = 256;
export const MIN_CHUNK_CHARS = 32;
export const MAX_CHUNKS = 2000;

/** Mesma normalizacao do cliente: colapsa espacos/quebras e apara as pontas. */
export function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** Mesmo particionamento do cliente: fatias consecutivas de 256, descarta as curtas. */
export function chunkText(text: string, chunkSize = CHUNK_SIZE): string[] {
  const normalized = normalizeText(text);
  if (!normalized) return [];

  const chunks: string[] = [];
  for (let index = 0; index < normalized.length; index += chunkSize) {
    const slice = normalized.slice(index, index + chunkSize);
    if (slice.trim().length >= MIN_CHUNK_CHARS) chunks.push(slice);
  }

  if (chunks.length === 0) chunks.push(normalized);
  return chunks.slice(0, MAX_CHUNKS);
}

/** SHA-256 em hex minusculo, igual ao sha256Hex do cliente. */
export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export interface Fingerprint {
  id: string;
  document_name: string;
  document_type: string | null;
  chunk_hash: string;
  chunk_index: number;
  total_chunks: number;
  /** Comprimento do texto que gerou chunk_hash. Omitido assume CHUNK_SIZE. */
  chunk_hash_length?: number;
  severity: "low" | "medium" | "high" | "critical";
  action: "alert" | "redact" | "block";
}

export interface FingerprintMatch {
  fingerprint_id: string;
  document_name: string;
  document_type: string | null;
  chunk_index: number;
  total_chunks: number;
  severity: "low" | "medium" | "high" | "critical";
  action: "alert" | "redact" | "block";
  /** Posicao do chunk no texto analisado, para o redator saber o que apagar. */
  start: number;
  end: number;
  /** Trecho mascarado. O texto integral nunca sai daqui. */
  preview: string;
}

export interface FingerprintScanResult {
  matched: boolean;
  matches: FingerprintMatch[];
  highestAction: "none" | "alert" | "redact" | "block";
  highestSeverity: "low" | "medium" | "high" | "critical" | "none";
  /** Quantos chunks do texto foram comparados - util para ver cache frio. */
  scanned_chunks: number;
}

const ACTION_RANK: Record<string, number> = { none: 0, alert: 1, redact: 2, block: 3 };
const SEVERITY_RANK: Record<string, number> = { none: 0, low: 1, medium: 2, high: 3, critical: 4 };

function maskPreview(chunk: string): string {
  const visible = chunk.slice(0, 24);
  return `${visible}${chunk.length > 24 ? "..." : ""}`;
}

// Indice hash -> fingerprints. Reconstruido a cada sync de politica, o que e
// barato: o conjunto e pequeno e a busca precisa ser O(1) por chunk.
let index = new Map<string, Fingerprint[]>();
// O hash do cadastro e de um chunk de tamanho arbitrario (a fatia de 256 do
// cliente pode ser menor na ultima). Para casar e preciso fatiar o texto
// analisado com ESSE tamanho, entao guardamos os comprimentos existentes.
let chunkLengths = new Set<number>();
// Ha fingerprint cujo comprimento nao veio no sync (edge antiga ou campo
// omitido). Para esses, o hash e procurado nas fatias delimitadas por linha.
let hasUnknownLengths = false;
let indexedAt = 0;

/** Troca o conjunto inteiro de fingerprints ativos. */
export function setFingerprints(fingerprints: Fingerprint[]): void {
  const next = new Map<string, Fingerprint[]>();
  for (const fp of fingerprints) {
    if (!fp.chunk_hash) continue;
    const bucket = next.get(fp.chunk_hash);
    if (bucket) bucket.push(fp);
    else next.set(fp.chunk_hash, [fp]);
  }
  index = next;
  // Sem chunk_hash_length nao da para saber o tamanho da fatia que gerou o
  // hash. Assumir CHUNK_SIZE quebra todo documento menor que 256 caracteres
  // (o hash nunca e reproduzido e o match falha em silencio), entao esse caso
  // entra tambem no caminho de varredura por prefixo de linha.
  const lengths = fingerprints
    .map((fp) => fp.chunk_hash_length)
    .filter((len): len is number => typeof len === "number" && len >= MIN_CHUNK_CHARS);
  chunkLengths = new Set(lengths.length > 0 ? lengths : [CHUNK_SIZE]);
  hasUnknownLengths = lengths.length < fingerprints.filter((fp) => fp.chunk_hash).length;
  indexedAt = Date.now();
  log.info(
    `[fingerprint] ${next.size} hash(es) carregado(s) de ${fingerprints.length} fingerprint(s)`
  );
}

export function clearFingerprints(): void {
  index = new Map();
  chunkLengths = new Set();
  hasUnknownLengths = false;
  indexedAt = 0;
}

export function hasFingerprints(): boolean {
  return index.size > 0;
}

export function fingerprintStats(): { hashes: number; indexed_at: number } {
  return { hashes: index.size, indexed_at: indexedAt };
}

/**
 * Fallback para quando o sync nao informou o comprimento do chunk: tenta as
 * fatias cujo inicio e uma palavra e cujo fim e o limite de uma palavra. Cobre
 * o caso comum de colar o documento inteiro no meio de outro texto. Custo
 * quadratico, por isso so roda nesse caso e com o texto limitado.
 */
function scanByWordBoundaries(
  text: string,
  matches: FingerprintMatch[],
  count: (n: number) => void
): void {
  if (text.length > MAX_BOUNDARY_SCAN_CHARS) return;

  const starts: number[] = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== " " && (i === 0 || text[i - 1] === " ")) starts.push(i);
  }

  for (const start of starts) {
    for (let end = start + MIN_CHUNK_CHARS; end <= text.length; end++) {
      const next = text[end];
      if (next !== undefined && next !== " ") continue;
      count(1);
      const slice = text.slice(start, end);
      const hits = index.get(sha256Hex(slice));
      if (!hits) continue;
      for (const fp of hits) {
        matches.push({
          fingerprint_id: fp.id,
          document_name: fp.document_name,
          document_type: fp.document_type,
          chunk_index: fp.chunk_index,
          total_chunks: fp.total_chunks,
          severity: fp.severity,
          action: fp.action,
          start,
          end,
          preview: maskPreview(slice),
        });
      }
      if (matches.length > 0) return;
    }
  }
}

// Acima disso a varredura quadratica custa mais do que vale; o caminho normal
// (comprimento conhecido) continua valendo para textos arbitrariamente longos.
const MAX_BOUNDARY_SCAN_CHARS = 20000;

/**
 * Varre o texto e devolve os trechos que casam com fingerprints conhecidos.
 * Sem fingerprints carregados retorna rapido, sem hashear nada.
 */
export function scanForFingerprints(text: string): FingerprintScanResult {
  const empty: FingerprintScanResult = {
    matched: false,
    matches: [],
    highestAction: "none",
    highestSeverity: "none",
    scanned_chunks: 0,
  };
  if (!text || index.size === 0) return empty;

  const normalized = normalizeText(text);
  if (!normalized) return empty;

  const matches: FingerprintMatch[] = [];
  let scanned = 0;

  // Para cada comprimento de chunk cadastrado, desliza uma janela desse tamanho
  // pelo texto. Sem isso a janela fixa de 256 nunca reproduz o hash de um chunk
  // menor (o ultimo de cada documento), e o match falha em silencio.
  outer: for (const length of chunkLengths) {
    if (length < MIN_CHUNK_CHARS) continue;
    // Passo 1: um documento colado no meio de um e-mail comeca em qualquer
    // offset, e um passo maior que 1 pula justamente essa posicao. Hashear e
    // barato (SHA-256 de 256 bytes) mesmo para textos de screenshot.
    for (let start = 0; start + MIN_CHUNK_CHARS <= normalized.length; start++) {
      const slice = normalized.slice(start, start + length);
      if (slice.trim().length < MIN_CHUNK_CHARS) continue;
      scanned++;
      const hits = index.get(sha256Hex(slice));
      if (!hits) continue;
      for (const fp of hits) {
        matches.push({
          fingerprint_id: fp.id,
          document_name: fp.document_name,
          document_type: fp.document_type,
          chunk_index: fp.chunk_index,
          total_chunks: fp.total_chunks,
          severity: fp.severity,
          action: fp.action,
          start,
          end: start + slice.length,
          preview: maskPreview(slice),
        });
      }
      if (matches.length > 0) break outer; // um achado basta para bloquear/alertar
    }
  }

  // Segundo passo, so quando algum fingerprint veio sem comprimento: tenta as
  // fatias que comecam e terminam em fronteira de linha/frase. Cobre documentos
  // colados como um bloco inteiro (o caso mais comum: o usuario copia o texto
  // do e-mail) sem depender de saber o tamanho original.
  if (matches.length === 0 && hasUnknownLengths)
    scanByWordBoundaries(normalized, matches, (n) => (scanned += n));

  let highestAction: FingerprintScanResult["highestAction"] = "none";
  let highestSeverity: FingerprintScanResult["highestSeverity"] = "none";
  for (const m of matches) {
    if ((ACTION_RANK[m.action] ?? 0) > (ACTION_RANK[highestAction] ?? 0)) highestAction = m.action;
    if ((SEVERITY_RANK[m.severity] ?? 0) > (SEVERITY_RANK[highestSeverity] ?? 0))
      highestSeverity = m.severity;
  }

  if (matches.length > 0) {
    log.warn(
      `[fingerprint] documento protegido: "${matches[0].document_name}" ` +
        `(severity=${highestSeverity}, action=${highestAction})`
    );
  }

  return {
    matched: matches.length > 0,
    matches,
    highestAction,
    highestSeverity,
    scanned_chunks: scanned,
  };
}
