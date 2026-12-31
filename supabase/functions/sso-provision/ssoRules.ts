/**
 * Regras de espelhamento do provedor de SSO no GoTrue.
 *
 * Separadas do handler porque envolvem decidir qual provedor do Auth
 * corresponde ao do painel, e errar isso sobrescreve configuracao de outra
 * empresa.
 */

export interface GoTrueProvider {
  id: string;
  domains?: { domain?: string }[];
}

export interface ProviderRow {
  id: string;
  company_id: string;
  protocol: string;
  idp_metadata_url: string | null;
  idp_metadata_xml: string | null;
  domains: string[] | null;
  attribute_mapping: Record<string, unknown> | null;
  is_active: boolean;
}

export function domainsOf(provider: GoTrueProvider): string[] {
  return (provider.domains ?? []).map((d) => (d.domain ?? "").toLowerCase()).filter(Boolean);
}

/** Dominios do painel normalizados: minusculo, sem espaco, sem repeticao. */
export function normalizarDominios(domains: readonly string[] | null | undefined): string[] {
  const vistos = new Set<string>();
  for (const bruto of domains ?? []) {
    const d = String(bruto ?? "")
      .trim()
      .toLowerCase();
    if (d) vistos.add(d);
  }
  return [...vistos];
}

/**
 * Acha o provedor do GoTrue que corresponde a este do painel.
 *
 * O casamento antigo aceitava **qualquer** dominio em comum:
 *
 *   alvo = {acme.com, beta.com}   GoTrue: gp-A = [acme.com]
 *   find(...) -> gp-A             // PUT em gp-A, reescrevendo o provedor
 *
 * Ou seja, adicionar um dominio a um provedor do painel podia sequestrar o
 * provedor de outra empresa que compartilhasse so um dos dominios. O vinculo
 * correto e o conjunto inteiro: so os mesmos dominios significam "o mesmo
 * provedor", e um provedor sem dominios nunca casa (senao o primeiro provider
 * do GoTrue serviria de alvo de qualquer PUT).
 */
export function findExisting(
  providers: readonly GoTrueProvider[],
  domains: readonly string[] | null | undefined
): GoTrueProvider | undefined {
  const alvo = normalizarDominios(domains);
  if (alvo.length === 0) return undefined;
  const chave = [...alvo].sort().join(",");
  return providers.find((p) => {
    const d = domainsOf(p);
    return d.length > 0 && [...d].sort().join(",") === chave;
  });
}

/** Motivo de recusa do sync, na ordem em que as checagens acontecem. */
export type Recusa =
  | { error: "provider_id_required" }
  | { error: "protocol_not_supported"; detail: string }
  | { error: "missing_metadata"; detail: string }
  | { error: "missing_domain"; detail: string };

/**
 * Valida o provedor antes de falar com o GoTrue.
 *
 * Ordem importa: um OIDC sem metadados precisa reclamar do protocolo (que e a
 * causa raiz), nao do XML que nunca seria usado.
 */
export function validarProvedor(provider: ProviderRow): Recusa | null {
  if (provider.protocol !== "saml") {
    return {
      error: "protocol_not_supported",
      detail:
        "O Supabase Auth deste projeto aceita apenas SAML. Provedor OIDC precisa ser configurado no IdP externo.",
    };
  }
  const xml = (provider.idp_metadata_xml ?? "").trim();
  const url = (provider.idp_metadata_url ?? "").trim();
  if (!xml && !url) {
    return {
      error: "missing_metadata",
      detail: "Informe o XML de metadados ou a URL de metadados do IdP.",
    };
  }
  if (normalizarDominios(provider.domains).length === 0) {
    return { error: "missing_domain", detail: "Informe ao menos um domínio de e-mail." };
  }
  return null;
}

/** Corpo mandado ao GoTrue. XML tem precedencia sobre URL. */
export function payloadGoTrue(provider: ProviderRow): Record<string, unknown> | null {
  if (validarProvedor(provider)) return null;
  const domains = normalizarDominios(provider.domains);
  const xml = (provider.idp_metadata_xml ?? "").trim();
  const payload: Record<string, unknown> = { type: "saml", domains };
  if (xml) payload.metadata_xml = xml;
  else payload.metadata_url = (provider.idp_metadata_url ?? "").trim();
  const mapping = provider.attribute_mapping;
  if (mapping && Object.keys(mapping).length > 0) payload.attribute_mapping = mapping;
  return payload;
}

/** Remover do Auth quando o pedido e delete OU o provedor foi desativado. */
export function deveRemover(action: string, isActive: boolean): boolean {
  return action === "delete" || !isActive;
}

/** Status HTTP do erro capturado no handler, sem expor stack. */
export function statusDoErro(mensagem: string): number {
  return /authorization|invalid token/i.test(mensagem) ? 401 : 500;
}
