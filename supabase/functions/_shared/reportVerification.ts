/**
 * Regras do portal publico de verificacao de relatorio.
 *
 * Por que existe: o laudo de caso forense (issue-forensic-report) leva um QR para
 * `/verify-report?id=...&sig=...`, para um
 * auditor externo conferir que o documento nao foi adulterado. Duas coisas
 * impediam isso de funcionar:
 *
 *  1. a rota estava DENTRO do bloco AuthGuard + MFAGuard, entao quem escaneava
 *     o QR caia em /auth;
 *  2. a pagina lia `report_signatures` direto pelo cliente, e o SELECT da
 *     tabela e `TO authenticated` e por empresa
 *     (20261122030000:105-112) — nem logado um auditor de fora veria a linha.
 *
 * A verificacao passa a ser feita por uma edge publica que responde APENAS o
 * veredito e metadado nao sensivel. Tudo aqui e funcao pura, para o contrato
 * ser testavel sem rede e sem banco.
 */

/** Formato do identificador impresso no PDF: `SNL-` + 8 a 40 alfanumericos. */
export const REPORT_ID_RE = /^SNL-[A-Z0-9-]{4,40}$/i;

/** SHA-256 em hexadecimal. */
export const SIGNATURE_RE = /^[a-f0-9]{64}$/i;

export interface VerificationInput {
  report_id?: unknown;
  signature?: unknown;
  /** SHA-256 do arquivo PDF, calculado no navegador de quem confere. */
  file_sha256?: unknown;
}

export type ParsedInput =
  | { ok: true; reportId: string; signature: string | null; fileHash: string | null }
  | { ok: false; reason: string };

/**
 * Valida a entrada antes de qualquer consulta. O formato fechado do
 * `report_id` tambem serve de barreira a varredura: nao da para iterar ids
 * arbitrarios esperando acerto.
 */
export function parseVerificationInput(body: VerificationInput): ParsedInput {
  const rawId = typeof body.report_id === "string" ? body.report_id.trim() : "";
  if (!rawId) return { ok: false, reason: "informe o identificador do relatorio" };
  if (!REPORT_ID_RE.test(rawId)) {
    return { ok: false, reason: "identificador de relatorio em formato invalido" };
  }

  const rawSig = typeof body.signature === "string" ? body.signature.trim() : "";
  if (rawSig && !SIGNATURE_RE.test(rawSig)) {
    return { ok: false, reason: "assinatura deve ser um SHA-256 em hexadecimal" };
  }

  const rawFile = typeof body.file_sha256 === "string" ? body.file_sha256.trim() : "";
  if (rawFile && !SIGNATURE_RE.test(rawFile)) {
    return { ok: false, reason: "impressao do arquivo deve ser um SHA-256 em hexadecimal" };
  }

  return {
    ok: true,
    reportId: rawId,
    signature: rawSig ? rawSig.toLowerCase() : null,
    fileHash: rawFile ? rawFile.toLowerCase() : null,
  };
}

export interface SignatureRow {
  report_id: string;
  report_type: string | null;
  signature: string | null;
  event_count: number | null;
  period_label: string | null;
  created_at: string | null;
  payload?: { file_sha256?: unknown } | null;
}

export interface VerificationResult {
  found: boolean;
  /** `null` quando o chamador nao enviou assinatura para comparar. */
  signature_matches: boolean | null;
  /** `null` quando nao veio arquivo, ou o laudo nao guardou a impressao dele. */
  file_matches: boolean | null;
  report_id: string;
  report_type?: string | null;
  event_count?: number | null;
  period_label?: string | null;
  created_at?: string | null;
}

/**
 * Monta a resposta publica. A assinatura ARMAZENADA nunca sai daqui: o portal
 * confirma ou nega a que o portador apresentou, e nao entrega o valor a quem
 * so tem o identificador.
 */
export function buildVerificationResult(
  reportId: string,
  providedSignature: string | null,
  row: SignatureRow | null,
  fileHash: string | null = null
): VerificationResult {
  if (!row) {
    return { found: false, signature_matches: null, file_matches: null, report_id: reportId };
  }

  const stored = (row.signature ?? "").toLowerCase();
  const matches =
    providedSignature === null ? null : stored.length > 0 && stored === providedSignature;

  const arquivo = typeof row.payload?.file_sha256 === "string" ? row.payload.file_sha256 : "";

  return {
    found: true,
    signature_matches: matches,
    file_matches: fileHash === null || !arquivo ? null : arquivo === fileHash,
    report_id: row.report_id,
    report_type: row.report_type ?? null,
    event_count: row.event_count ?? null,
    period_label: row.period_label ?? null,
    created_at: row.created_at ?? null,
  };
}
