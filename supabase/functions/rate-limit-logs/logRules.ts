/**
 * Regras de leitura do dashboard de rate limiting.
 *
 * Defeitos encontrados na execucao:
 *
 * - **Erro cru do banco voltava ao cliente.** O catch devolvia
 *   `error.message`: um filtro malformado fazia o PostgREST responder
 *   "invalid input syntax for type timestamp with time zone" e o dashboard
 *   exibia isso ao admin. Fora do contrato de nao expor mensagem interna.
 * - **Data sem validacao.** `from`/`to` iam direto para `.gte/.lte`; uma data
 *   invalida derrubava a consulta inteira (500) em vez de 400 dizendo qual
 *   filtro esta errado.
 * - **`search` com curinga.** `ilike("%" + search + "%")` deixava o usuario
 *   digitar `%` ou `_` e o padrao virava coringa — buscar "_" listava tudo.
 * - **Filtro que nao e string.** `endpoint: {...}` ia para `.eq()` e o
 *   PostgREST recusava a requisicao inteira.
 * - **GET ignorava a query.** A edge aceita GET, mas os filtros so eram lidos
 *   do corpo; um GET com `?endpoint=` devolvia a lista sem filtro, calado.
 */

export const LIMITE_PADRAO = 100;
export const LIMITE_MAXIMO = 500;

/** Texto de filtro: string util ou `null` (objeto/array nunca vai ao banco). */
export function textoFiltro(valor: unknown, limite = 120): string | null {
  if (typeof valor !== "string") return null;
  const t = valor.trim();
  if (!t) return null;
  return t.length > limite ? t.slice(0, limite) : t;
}

/**
 * Data de filtro em ISO. `{ erro: true }` quando veio algo que nao e data:
 * melhor 400 apontando o filtro do que 500 generico do banco.
 */
export function dataFiltro(valor: unknown): { valor: string | null } | { erro: true } {
  const t = textoFiltro(valor, 40);
  if (!t) return { valor: null };
  const ms = Date.parse(t);
  if (!Number.isFinite(ms)) return { erro: true };
  return { valor: new Date(ms).toISOString() };
}

/**
 * Escapa os coringas do `ilike` para que a busca seja literal. `%` e `_` do
 * usuario passam a ser caractere, nao padrao; `\` do Postgres e escapado
 * primeiro.
 */
export function buscaLiteral(valor: unknown): string | null {
  const t = textoFiltro(valor, 120);
  if (!t) return null;
  return t.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

/** `limit` numerico dentro da faixa; lixo cai no padrao. */
export function limiteDeLeitura(valor: unknown): number {
  const n = typeof valor === "number" ? valor : parseInt(String(valor ?? ""), 10);
  if (!Number.isFinite(n)) return LIMITE_PADRAO;
  return Math.min(Math.max(Math.trunc(n), 1), LIMITE_MAXIMO);
}

/** "all" (valor do seletor do dashboard) equivale a sem filtro. */
export function filtroAtivo(valor: unknown): string | null {
  const t = textoFiltro(valor);
  return t && t !== "all" ? t : null;
}

/**
 * Filtros finais, lidos do corpo (POST) ou da query (GET) — o dashboard usa
 * POST, mas GET com `?endpoint=` deixa de devolver a lista inteira calada.
 */
export interface FiltrosDeLog {
  endpoint: string | null;
  identifierType: string | null;
  search: string | null;
  from: string | null;
  to: string | null;
  limit: number;
}

export function filtrosDeLog(fonte: Record<string, unknown>): FiltrosDeLog | { erro: string } {
  const de = dataFiltro(fonte.from);
  if ("erro" in de) return { erro: "invalid_from_filter" };
  const ate = dataFiltro(fonte.to);
  if ("erro" in ate) return { erro: "invalid_to_filter" };
  if (de.valor && ate.valor && de.valor > ate.valor) return { erro: "from_after_to" };
  return {
    endpoint: filtroAtivo(fonte.endpoint),
    identifierType: filtroAtivo(fonte.identifierType ?? fonte.identifier_type),
    search: buscaLiteral(fonte.search),
    from: de.valor,
    to: ate.valor,
    limit: limiteDeLeitura(fonte.limit),
  };
}

/** Resposta de falha sem vazar mensagem do banco. */
export function respostaDeFalha(erro: unknown): {
  status: number;
  body: { error: string; code: string };
} {
  const mensagem = erro instanceof Error ? erro.message : String(erro ?? "");
  const codigo = /permission denied|rls|not authorized/i.test(mensagem)
    ? "permission_denied"
    : "read_failed";
  return {
    status: codigo === "permission_denied" ? 403 : 500,
    body: { error: "internal", code: codigo },
  };
}
