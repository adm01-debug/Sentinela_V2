/**
 * Regras de classificacao de transferencia de arquivo (DLP).
 *
 * `matchPolicy` devolvia a PRIMEIRA politica que casava. Um arquivo casa com
 * varias ao mesmo tempo (uma generica de "receita" e uma de dados restritos
 * que tambem contem "receita"), entao quem decidia bloquear ou nao era a
 * ordem de insercao no banco -- `select` sem `order by`. A politica branda
 * cadastrada antes escondia a restritiva: o arquivo saia `allowed` e o
 * incidente nascia `low`, abaixo do limiar que notifica o gestor.
 *
 * Agora todas as politicas que casam sao avaliadas e vence a de maior
 * severidade; empate de severidade vence `block`.
 */

/** Escopos de politica DLP que se aplicam a movimentacao de arquivos. */
export const FILE_SCOPES: ReadonlySet<string> = new Set([
  "file",
  "upload",
  "usb",
  "file_transfer",
  "print",
  "email",
]);

export interface TransferLike {
  file_name: string;
  file_extension?: string;
  source_path?: string;
  destination_path?: string;
  destination_domain?: string;
}

export interface DlpPolicyLike {
  id: string;
  name: string;
  keywords: string[] | null;
  custom_pattern: string | null;
  severity: string;
  action: string;
  scope: string[] | null;
}

const PESO_SEVERIDADE: Record<string, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

/** Acao mais restritiva vence empate de severidade. */
const PESO_ACAO: Record<string, number> = {
  alert: 1,
  audit: 1,
  log: 1,
  quarantine: 2,
  warn: 2,
  block: 3,
  deny: 3,
};

export function severidadePeso(severity: string | null | undefined): number {
  return PESO_SEVERIDADE[(severity ?? "").trim().toLowerCase()] ?? 0;
}

function acaoPeso(action: string | null | undefined): number {
  return PESO_ACAO[(action ?? "").trim().toLowerCase()] ?? 0;
}

export function normalizarExtensao(input: {
  file_name: string;
  file_extension?: string | null;
}): string | null {
  if (input.file_extension) return input.file_extension.replace(/^\./, "").toLowerCase() || null;
  const match = input.file_name.match(/\.([A-Za-z0-9]{1,12})$/);
  return match ? match[1].toLowerCase() : null;
}

/** Texto avaliado pelas regras: nome do arquivo + caminhos + destino. */
export function textoAvaliado(input: TransferLike): string {
  return [input.file_name, input.source_path, input.destination_path, input.destination_domain]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function noEscopoDeArquivo(scope: string[] | null | undefined): boolean {
  return (scope ?? []).some((s) => FILE_SCOPES.has(s));
}

export function regraCasou(policy: DlpPolicyLike, texto: string): boolean {
  const keywordHit = (policy.keywords ?? []).some(
    (kw) => kw.trim().length > 0 && texto.includes(kw.trim().toLowerCase())
  );
  if (keywordHit) return true;
  if (!policy.custom_pattern) return false;
  try {
    return new RegExp(policy.custom_pattern, "i").test(texto);
  } catch {
    // Padrao invalido cadastrado pelo usuario: ignora sem derrubar a ingestao.
    return false;
  }
}

/** Mais grave primeiro; empate resolve pela acao mais restritiva. */
export function maisSevera<T extends DlpPolicyLike>(a: T, b: T): T {
  const ds = severidadePeso(a.severity) - severidadePeso(b.severity);
  if (ds !== 0) return ds > 0 ? a : b;
  return acaoPeso(a.action) >= acaoPeso(b.action) ? a : b;
}

/**
 * Politica vencedora entre todas as que casam. `null` quando nenhuma casa.
 * Deterministico: nao depende da ordem em que o banco devolveu.
 */
export function politicaVencedora<T extends DlpPolicyLike>(
  input: TransferLike,
  policies: T[]
): T | null {
  const texto = textoAvaliado(input);
  let vencedora: T | null = null;
  for (const policy of policies) {
    if (!noEscopoDeArquivo(policy.scope)) continue;
    if (!regraCasou(policy, texto)) continue;
    vencedora = vencedora === null ? policy : maisSevera(vencedora, policy);
  }
  return vencedora;
}

/**
 * Veredito final do evento. O servidor sinaliza, nunca inventa bloqueio: so o
 * agente instalado consegue impedir uma transferencia. Por isso `blocked` no
 * evento e copia do que o agente informou -- politica de bloqueio casa e o
 * agente disse `allowed` vira `flagged`, nunca `blocked`.
 */
export function vereditoFinal(
  vereditoDoAgente: "allowed" | "blocked" | "flagged",
  policy: DlpPolicyLike | null
): "allowed" | "blocked" | "flagged" {
  if (!policy) return vereditoDoAgente;
  return vereditoDoAgente === "allowed" ? "flagged" : vereditoDoAgente;
}
