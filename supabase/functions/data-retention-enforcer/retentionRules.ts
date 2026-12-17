import type { PlannedPurge } from "../_shared/retention.ts";

/**
 * Regras do aplicador de retencao (`data-retention-enforcer`).
 *
 * Extraidas da execucao por causa de defeitos que so aparecem com o cron
 * rodando em serie:
 *
 * - O retorno era `success: true` mesmo quando TODOS os alvos falharam
 *   (`removed: 0` por erro de `delete`). O painel de integracoes pintava verde
 *   e dado vencido continuava no banco.
 * - O log gravava sempre `200`, entao uma falha sistematica de permissao ou de
 *   lock nao aparecia em `edge_function_logs`.
 * - `truncado` marcava `ids.length === MAX_ROWS`, mas o proprio `DELETE` podia
 *   apagar menos linhas que os ids enviados (RLS, lock, FK). Nao havia
 *   verificacao: o numero no log era o que se pretendia apagar, nao o que se
 *   apagou.
 * - O mesmo colaborador/politica podia ter varias linhas de `data_type`
 *   repetido no plano e o cutoff usado nao aparecia no resumo.
 */

/** Teto por entrada do plano, para uma execucao nao estourar o tempo da edge. */
export const MAX_ROWS_PER_TARGET = 5000;

export interface ResultadoAlvo {
  data_type: string;
  table: string;
  company_id: string | null;
  retention_days: number;
  cutoff: string;
  removed: number;
  truncado: boolean;
  error?: string;
}

/** Situacao de um alvo depois da execucao. */
export type SituacaoAlvo = "ok" | "vazio" | "truncado" | "erro";

export function situacaoDoAlvo(r: ResultadoAlvo): SituacaoAlvo {
  if (r.error) return "erro";
  if (r.truncado) return "truncado";
  if (r.removed === 0) return "vazio";
  return "ok";
}

/**
 * O `DELETE` apagou o que se pediu?
 *
 * `delete()` sem `.select()` nao devolve a contagem, e a versao anterior
 * assumia `ids.length`. Com filtro que some (RLS, lock concorrente, FK `set
 * null` em outra tabela) o numero real era menor e ninguem sabia. `null`
 * quando a contagem nao veio: nesse caso vale o pedido, porque o PostgREST nao
 * reporta linha apagada que nao bateu no filtro de `id`.
 */
export function linhasApagadas(
  contagem: number | null | undefined,
  pedidos: number
): { removidos: number; truncado: boolean } {
  if (typeof contagem === "number" && Number.isFinite(contagem)) {
    return { removidos: contagem, truncado: pedidos >= MAX_ROWS_PER_TARGET };
  }
  return { removidos: pedidos, truncado: pedidos >= MAX_ROWS_PER_TARGET };
}

export interface ResumoExecucao {
  success: boolean;
  removidos: number;
  falhas: number;
  truncados: number;
  vazios: number;
  statusHttp: number;
  statusLog: number;
  mensagemErro?: string;
}

/**
 * Resumo honesto de uma execucao.
 *
 * - sem falha: 200 e `success: true`;
 * - com falha parcial: 207 e `success: false` — o painel tem de acusar;
 * - todas as entradas falharam: 500.
 *
 * Um `dry_run` nunca apaga, entao a ausencia de linhas removidas nele nao e
 * falha.
 */
export function resumoDaExecucao(
  detalhe: ReadonlyArray<ResultadoAlvo>,
  // Em dry_run nada e apagado, entao `removed: 0` nao e falha. O parametro fica
  // explicito para o chamador nao esquecer de informar o modo.
  _dryRun: boolean
): ResumoExecucao {
  const falhas = detalhe.filter((d) => d.error);
  const truncados = detalhe.filter((d) => (d.error ? false : d.truncado));
  const vazios = detalhe.filter((d) => situacaoDoAlvo(d) === "vazio");
  const removidos = detalhe.reduce((n, d) => n + (d.removed > 0 ? d.removed : 0), 0);

  const statusHttp =
    falhas.length === 0 ? 200 : falhas.length === detalhe.length && detalhe.length > 0 ? 500 : 207;
  const success = falhas.length === 0;

  return {
    success,
    removidos,
    falhas: falhas.length,
    truncados: truncados.length,
    vazios: vazios.length,
    statusHttp,
    statusLog: statusHttp,
    mensagemErro:
      falhas.length > 0
        ? falhas
            .map((f) => `${f.table}: ${f.error}`)
            .slice(0, 3)
            .join("; ")
        : undefined,
  };
}

/** Uma linha por (tipo, empresa, cutoff): o plano nao pode aplicar a mesma coisa duas vezes. */
export function alvosUnicos(plano: ReadonlyArray<PlannedPurge>): PlannedPurge[] {
  const vistos = new Set<string>();
  const saida: PlannedPurge[] = [];
  for (const p of plano) {
    const chave = `${p.dataType}|${p.companyId ?? "*"}|${p.cutoff}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push(p);
  }
  return saida;
}

/** `dry_run` aceita `true` booleano ou a string `"true"` vinda de `curl`/workflow. */
export function ehDryRun(corpo: unknown): boolean {
  if (!corpo || typeof corpo !== "object") return false;
  const v = (corpo as Record<string, unknown>).dry_run;
  return v === true || v === "true" || v === 1;
}

/** Filtro de escopo por empresa aplicado ao `select` de ids. */
export function escopoDaEntrada(
  entry: PlannedPurge
): "empresa" | "global_exclusiva" | "global_pura" {
  if (entry.companyId !== null) return "empresa";
  if (entry.excludeCompanyIds.length > 0) return "global_exclusiva";
  return "global_pura";
}
