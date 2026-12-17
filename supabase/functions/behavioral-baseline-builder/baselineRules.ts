import { nomeNormalizado } from "../generate-insights/insightRules.ts";

/**
 * Regras do construtor de baseline comportamental (UEBA).
 *
 * Nasceram de defeitos na execucao:
 *
 * - A ligacao com as quatro fontes era `.eq("employee_name", emp.name)`, igual
 *   exata. "JOSE DA SILVA" no cadastro nunca casa com "José da Silva" nos logs:
 *   o colaborador com acento ficava sem baseline, `risk-score-calculator`
 *   devolvia null e o painel UEBA mostrava "sem historico" para quem tem.
 * - Nenhuma consulta filtrava `company_id`. Duas empresas com "Maria Silva"
 *   misturavam atividade: o baseline de uma era calculado com o teclado da
 *   outra.
 * - `const { data } = await` sem o `error`: uma consulta falhando virava serie
 *   vazia e o `upsert` gravava `insufficient_data` por cima de um baseline bom.
 * - O `upsert` gravava TODAS as features, inclusive as sem amostra, entao um
 *   mes sem coleta apagava o historico anterior.
 * - `employees` sem paginacao: o PostgREST corta em 1000 e o resto da empresa
 *   nunca recebia baseline.
 */

export const PAGINA_EMPLOYEES = 1000;
export const TETO_EMPLOYEES = 20000;

/**
 * Padrao `ilike` que casa o nome sem depender de acento ou caixa.
 *
 * O PostgREST nao normaliza acento, mas o curinga `_` do `ilike` casa uma letra
 * qualquer. Trocando cada letra por `_` e mantendo os espacos, "jose da silva"
 * casa "José da Silva", "JOSE DA SILVA" e "Jose  da Silva". Os falsos positivos
 * do curinga sao descartados depois em memoria por `nomeCombina`.
 */
export function padraoDeBusca(nome: string): string | null {
  const limpo = String(nome ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[%_\\]/g, "")
    .trim()
    .replace(/\s+/g, " ");
  if (limpo.length < 2) return null;
  return limpo.replace(/[^\s]/g, "_");
}

/** O nome do log e o mesmo colaborador? Compara sem acento, caixa e espaco extra. */
export function nomeCombina(nomeDoLog: unknown, nomeDoColaborador: string): boolean {
  const a = nomeNormalizado(typeof nomeDoLog === "string" ? nomeDoLog : "");
  const b = nomeNormalizado(nomeDoColaborador);
  return a !== "" && a === b;
}

/** Mantem apenas as linhas cujo `employee_name` e do colaborador. */
export function filtrarPorNome<T extends Record<string, unknown>>(
  linhas: ReadonlyArray<T>,
  nome: string,
  chave = "employee_name"
): T[] {
  return linhas.filter((l) => nomeCombina(l[chave], nome));
}

export interface BaselineGravavel {
  feature_name: string;
  insufficient_data: boolean;
}

/**
 * Features que podem ser gravadas: so as com amostra suficiente.
 *
 * Gravar `insufficient_data` por cima de um baseline valido apaga o historico
 * do colaborador (mes sem coleta, ferias, agente desligado) e o risco volta a
 * ser "sem baseline".
 */
export function featuresGravaveis<T extends BaselineGravavel>(baselines: ReadonlyArray<T>): T[] {
  return baselines.filter((b) => !b.insufficient_data);
}

/** Faixas `[inicio, fim]` do `range()` do PostgREST para varrer os colaboradores. */
export function faixasDePagina(
  teto = TETO_EMPLOYEES,
  tamanho = PAGINA_EMPLOYEES
): Array<[number, number]> {
  const faixas: Array<[number, number]> = [];
  for (let inicio = 0; inicio < teto; inicio += tamanho) {
    faixas.push([inicio, inicio + tamanho - 1]);
  }
  return faixas;
}

/** Nome vazio nao identifica ninguem: nao pode virar baseline nem consulta. */
export function nomeUtilizavel(nome: unknown): boolean {
  return nomeNormalizado(typeof nome === "string" ? nome : "").length >= 2;
}

export interface ResumoBaseline {
  processed: number;
  skipped: number;
  total: number;
  failed: number;
}

/** Resultado da execucao, gravado no logger. */
export function resumoDaExecucao(r: ResumoBaseline, features: number, dias: number) {
  return {
    success: r.failed === 0,
    processed: r.processed,
    skipped: r.skipped,
    total: r.total,
    features,
    period_days: dias,
    failed: r.failed,
  };
}
