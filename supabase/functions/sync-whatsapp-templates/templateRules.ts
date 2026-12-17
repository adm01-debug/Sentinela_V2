/**
 * Regras da sincronizacao de templates com a Meta.
 *
 * Defeitos encontrados na execucao:
 *
 * - **Sincronizacao parava nos primeiros 100.** A Meta pagina
 *   (`paging.next`); a edge lia uma pagina so. Conta com mais de 100
 *   templates ficava com a lista incompleta para sempre — os templates novos
 *   simplesmente nao apareciam na tela.
 * - **100 upserts em serie.** Uma requisicao por template dentro do `for`:
 *   com timeout da edge, metade da conta era sincronizada.
 * - **Mensagem da Meta repassada ao cliente**, incluindo o texto que cita o
 *   token. Fora do contrato de nao expor erro do provedor.
 * - **`result?.data` podia nao ser lista** (erro da Meta com HTTP 200) e o
 *   `for` estourava com 500.
 * - **Catch devolvia `err.message` cru** ao chamador.
 * - **Sem credencial respondia 500** em vez de 503.
 * - **Cota por header inteiro de `x-forwarded-for`** (primeiro item e do
 *   cliente): trocando o header a sincronizacao nao batia no limite.
 */

export const TEMPLATES_POR_PAGINA = 100;
export const MAX_PAGINAS = 20;
export const TAMANHO_DO_LOTE = 100;

export interface TemplateMeta {
  template_id: string;
  name: string;
  language: string;
  status: string;
  category: string | null;
}

const HOST_META = "graph.facebook.com";

/** Lista de templates da pagina, descartando item sem id/nome. */
export function templatesDaPagina(corpo: unknown): {
  templates: TemplateMeta[];
  descartados: number;
} {
  const obj = corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>) : {};
  const lista = Array.isArray(obj.data) ? obj.data : [];
  const templates: TemplateMeta[] = [];
  let descartados = 0;
  for (const item of lista) {
    const t = item && typeof item === "object" ? (item as Record<string, unknown>) : null;
    const id = typeof t?.id === "string" ? t.id.trim() : "";
    const nome = typeof t?.name === "string" ? t.name.trim() : "";
    if (!id || !nome) {
      descartados += 1;
      continue;
    }
    templates.push({
      template_id: id,
      name: nome.slice(0, 200),
      language: typeof t?.language === "string" && t.language.trim() ? t.language.trim() : "pt_BR",
      status: typeof t?.status === "string" && t.status.trim() ? t.status.trim() : "pending",
      category: typeof t?.category === "string" && t.category.trim() ? t.category.trim() : null,
    });
  }
  return { templates, descartados };
}

/**
 * URL da proxima pagina. So aceita o host da Meta por https: o `next` vem do
 * provedor, mas um corpo adulterado no meio do caminho nao pode virar POST
 * para outro host.
 */
export function proximaPagina(corpo: unknown): string | null {
  const obj = corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>) : {};
  const paging =
    obj.paging && typeof obj.paging === "object" ? (obj.paging as Record<string, unknown>) : {};
  const next = typeof paging.next === "string" ? paging.next.trim() : "";
  if (!next) return null;
  try {
    const url = new URL(next);
    if (url.protocol !== "https:" || url.hostname !== HOST_META) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Motivo de falha da Meta sem o texto cru do provedor. */
export function motivoDaMeta(http: number, corpo: unknown): string {
  const obj = corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>) : {};
  const erro =
    obj.error && typeof obj.error === "object" ? (obj.error as Record<string, unknown>) : {};
  if (typeof erro.code === "number") return `meta_error_${erro.code}`;
  if (typeof erro.type === "string" && erro.type.trim()) {
    return `meta_${erro.type
      .trim()
      .toLowerCase()
      .replace(/[^a-z_]/g, "_")
      .slice(0, 40)}`;
  }
  return `meta_http_${http}`;
}

/** Linhas do upsert (contrato de `whatsapp_templates`). */
export function linhasDoUpsert(
  templates: readonly TemplateMeta[],
  agoraIso: string
): Record<string, unknown>[] {
  return templates.map((t) => ({ ...t, updated_at: agoraIso }));
}

/** Lotes para nao fazer um upsert por template. */
export function lotes<T>(linhas: readonly T[], tamanho = TAMANHO_DO_LOTE): T[][] {
  const saida: T[][] = [];
  for (let i = 0; i < linhas.length; i += tamanho) saida.push(linhas.slice(i, i + tamanho));
  return saida;
}

export interface TotaisDaSincronizacao {
  paginas: number;
  recebidos: number;
  descartados: number;
  gravados: number;
  falhas: number;
  truncada: boolean;
}

/**
 * Resposta honesta: 200 com tudo gravado; 207 quando parte falhou, quando
 * houve template invalido ou quando a paginacao parou no teto (lista
 * incompleta, e o admin precisa saber).
 */
export function resumoDaSincronizacao(t: TotaisDaSincronizacao): {
  status: number;
  body: Record<string, unknown>;
} {
  const body: Record<string, unknown> = {
    pages: t.paginas,
    fetched: t.recebidos,
    upserted: t.gravados,
    failed: t.falhas,
    discarded: t.descartados,
  };
  const completo = t.falhas === 0 && t.descartados === 0 && !t.truncada;
  if (completo) return { status: 200, body: { success: true, ...body } };
  const reasons: string[] = [];
  if (t.falhas > 0) reasons.push("partial_upsert");
  if (t.descartados > 0) reasons.push("invalid_templates");
  if (t.truncada) reasons.push("pagination_truncated");
  return { status: 207, body: { success: false, ...body, reasons } };
}
