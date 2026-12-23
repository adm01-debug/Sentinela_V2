/**
 * Regras puras do TAXII 2.1 — o parse de rota e de janela fica aqui para ser
 * testado sem subir Supabase.
 */

export const MEDIA_TAXII = "application/stix+json;version=2.1";
export const TAXII_VERSAO = "2.1";

export type RotaTaxii =
  | { tipo: "raiz" }
  | { tipo: "collections" }
  | { tipo: "collection"; collectionId: string }
  | { tipo: "objects"; collectionId: string }
  | { tipo: "objeto"; collectionId: string; objectId: string }
  | { tipo: "manifest"; collectionId: string }
  | { tipo: "desconhecida" };

/**
 * A collection tem que ser funcao determinista da empresa: assim o consumidor
 * configura a URL uma vez e ela nao muda, e pedir collection de outra empresa
 * da 404 em vez de "vazio" (que o consumidor leria como "nao houve ataque").
 */
export function collectionDe(companyId: string): string {
  const limpo = companyId.replace(/[^0-9a-fA-F]/g, "").toLowerCase();
  return limpo.length >= 32 ? limpo.slice(0, 32) : limpo.padEnd(32, "0");
}

export function idColecaoValido(valor: string): boolean {
  return /^[0-9a-f]{32}$/.test(valor);
}

export function rotaTaxii(pathname: string): RotaTaxii {
  const partes = pathname.split("/").filter(Boolean);
  const i = partes.indexOf("stix-taxii");
  if (i < 0) return { tipo: "desconhecida" };
  const resto = partes.slice(i + 1);

  if (resto.length === 0) return { tipo: "raiz" };
  if (resto[0] !== "collections") return { tipo: "desconhecida" };

  if (resto.length === 1) return { tipo: "collections" };
  const collectionId = resto[1];
  if (!idColecaoValido(collectionId)) return { tipo: "desconhecida" };
  if (resto.length === 2) return { tipo: "collection", collectionId };

  if (resto[2] === "manifest" && resto.length === 3) return { tipo: "manifest", collectionId };
  if (resto[2] !== "objects") return { tipo: "desconhecida" };
  if (resto.length === 3) return { tipo: "objects", collectionId };
  if (resto.length === 4) return { tipo: "objeto", collectionId, objectId: resto[3] };
  return { tipo: "desconhecida" };
}

export interface Janela {
  de: string;
  ate: string;
}

/**
 * Janela da exportacao.
 *
 * `added_after` e o parametro TAXII; quando ausente usamos `dias_padrao`.
 * Recusamos janela maior que 365 dias em vez de truncar em silencio: o
 * consumidor precisa saber que recebeu menos do que pediu.
 */
export function janelaDe(
  params: URLSearchParams,
  diasPadrao: number,
  agora: Date
): Janela | { erro: string } {
  const ate = agora.toISOString();
  const addedAfter = params.get("added_after");

  if (addedAfter) {
    const data = new Date(addedAfter);
    if (Number.isNaN(data.getTime())) {
      return { erro: "added_after invalido (use ISO 8601)" };
    }
    if (data.getTime() > agora.getTime()) {
      return { erro: "added_after no futuro" };
    }
    const dias = (agora.getTime() - data.getTime()) / 86_400_000;
    if (dias > 365) {
      return { erro: "janela maxima de 365 dias" };
    }
    return { de: data.toISOString(), ate };
  }

  const dias = Number.isFinite(diasPadrao) ? Math.min(Math.max(diasPadrao, 1), 365) : 30;
  return { de: new Date(agora.getTime() - dias * 86_400_000).toISOString(), ate };
}

export function cabecalhosTaxii(
  agora: Date,
  base: Record<string, string>
): Record<string, string> {
  return {
    ...base,
    "X-TAXII-Date": agora.toISOString(),
    "X-TAXII-Version": TAXII_VERSAO,
    "X-TAXII-Spec-Version": TAXII_VERSAO,
  };
}

/** Erro no formato que o TAXII define (`{title, description, http_status}`). */
export function erroTaxii(
  status: number,
  titulo: string,
  descricao: string,
  agora: Date,
  headers: Record<string, string>
): Response {
  return new Response(
    JSON.stringify({ title: titulo, description: descricao, http_status: String(status) }),
    {
      status,
      headers: {
        ...cabecalhosTaxii(agora, headers),
        "Content-Type": "application/taxii+json;version=2.1",
      },
    }
  );
}
