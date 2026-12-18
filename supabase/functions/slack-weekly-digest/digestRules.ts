/**
 * Regras do digest semanal para o Slack.
 *
 * Nasceram de defeitos na execucao:
 *
 * - A severidade da mensagem era `critical > 0 ? 'critical' : high > 5 ? 'warning' : 'warning'`:
 *   o segundo e o terceiro ramo sao identicos, entao o digest saia `warning`
 *   (amarelo) em 100% das semanas, inclusive nas sem nenhuma violacao.
 * - Toda consulta era `const { data } = await ...` sem o `error`: banco fora
 *   do ar produzia "0 violacoes" — o pior tipo de verde, porque e o digest que
 *   a diretoria le na segunda-feira.
 * - Os titulos e a mensagem iam para o Slack com `?` no lugar do acento.
 * - Violacao sem `severity` era contada como `medium`, inflando a linha de
 *   media e escondendo que o dado chegou incompleto.
 */

export type SeveridadeSlack = "warning" | "critical" | "breached";

export const SEVERIDADES_CONHECIDAS = ["low", "medium", "high", "critical"] as const;

export const DIAS_DO_DIGEST = 7;

export interface ContagemSeveridade {
  total: number;
  low: number;
  medium: number;
  high: number;
  critical: number;
  /** Linha com severidade ausente ou fora da lista conhecida. */
  sem_severidade: number;
}

/** Conta violacoes por severidade sem transformar dado incompleto em `medium`. */
export function contarSeveridades(
  linhas: ReadonlyArray<Record<string, unknown>>
): ContagemSeveridade {
  const c: ContagemSeveridade = {
    total: 0,
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
    sem_severidade: 0,
  };
  for (const l of linhas) {
    c.total += 1;
    const s = typeof l.severity === "string" ? l.severity.trim().toLowerCase() : "";
    if (s === "low") c.low += 1;
    else if (s === "medium") c.medium += 1;
    else if (s === "high") c.high += 1;
    else if (s === "critical") c.critical += 1;
    else c.sem_severidade += 1;
  }
  return c;
}

/**
 * Severidade da mensagem. O contrato de `slack-notify` aceita apenas
 * `warning`, `critical` e `breached` — nao existe `info`.
 */
export function severidadeDoDigest(c: ContagemSeveridade): SeveridadeSlack {
  if (c.critical > 0) return "critical";
  // Mais de cinco altas na semana tambem merece vermelho: era o que o ramo
  // morto (`high > 5 ? 'warning' : 'warning'`) tentava fazer e nunca acontecia.
  if (c.high > 5) return "critical";
  return "warning";
}

export interface TotaisDigest {
  violations: number;
  by_severity: ContagemSeveridade;
  disputes_open: number;
  dlq_pending: number;
  dlq_replayed_7d: number;
  mttr_p95_avg_seconds: number;
}

/**
 * Motivo para nao enviar o digest, ou `null` quando ha algo a reportar.
 *
 * Semana sem violacao, sem disputa e sem fila pendente nao precisa acender um
 * alerta amarelo no canal: o digest semanal perdia valor justamente por nunca
 * distinguir "semana limpa" de "semana com problema".
 */
export function motivoDePular(totais: TotaisDigest): string | null {
  if (totais.violations > 0) return null;
  if (totais.disputes_open > 0) return null;
  if (totais.dlq_pending > 0) return null;
  return "semana sem violacao, disputa ou fila pendente";
}

/** Duracao legivel: segundos ate 59, minutos ate 59, depois horas. */
export function duracaoLegivel(segundos: number): string {
  const s = Number.isFinite(segundos) && segundos > 0 ? Math.round(segundos) : 0;
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.round(s / 60)}min`;
  const horas = Math.floor(s / 3600);
  const minutos = Math.round((s % 3600) / 60);
  return minutos > 0 ? `${horas}h${minutos}min` : `${horas}h`;
}

/** Janela do digest: inicio dos ultimos 7 dias. */
export function inicioDaJanela(agora: Date = new Date()): string {
  return new Date(agora.getTime() - DIAS_DO_DIGEST * 24 * 3600 * 1000).toISOString();
}

export function rotuloDeEscopo(nome: string | null, companyId: string | null): string {
  if (companyId === null) return "Global (todas as empresas)";
  return `Empresa: ${nome ?? companyId}`;
}

/** Mensagem de uma linha que abre o card no Slack. */
export function mensagemDoDigest(totais: TotaisDigest, nome: string | null): string {
  if (totais.violations === 0) {
    const onde = nome ? ` em ${nome}` : " em toda a plataforma";
    return `Nenhuma violacao registrada nos ultimos ${DIAS_DO_DIGEST} dias${onde}.`;
  }
  const onde = nome ? ` em ${nome}` : " em toda a plataforma";
  const criticas = totais.by_severity.critical;
  return (
    `Resumo dos ultimos ${DIAS_DO_DIGEST} dias: ${totais.violations} violacao(oes)${onde}` +
    (criticas > 0 ? `, ${criticas} critica(s)` : "") +
    "."
  );
}

/** Titulo do card, sem quebra de linha vinda do nome da empresa. */
export function tituloDoDigest(nome: string | null): string {
  const limpo =
    typeof nome === "string"
      ? nome
          .replace(/[\r\n]+/g, " ")
          .trim()
          .slice(0, 80)
      : "";
  return limpo ? `Digest semanal - ${limpo}` : "Digest semanal - visao global";
}

export interface Execucao {
  scope: "global" | "company";
  company_id: string | null;
  dispatched: boolean;
  skipped: boolean;
  status: number;
  motivo: string | null;
}

/** Status HTTP da execucao: 200 so quando tudo saiu ou foi dispensado. */
export function statusDaExecucao(runs: ReadonlyArray<Execucao>): number {
  return runs.every((r) => r.dispatched || r.skipped) ? 200 : 207;
}

/** Resumo gravado em `edge_function_logs`. */
export function resumoDaExecucao(runs: ReadonlyArray<Execucao>): Record<string, number | boolean> {
  return {
    runs_total: runs.length,
    companies_processed: runs.filter((r) => r.scope === "company").length,
    dispatched_total: runs.filter((r) => r.dispatched).length,
    skipped_total: runs.filter((r) => r.skipped).length,
    global_dispatched: runs.find((r) => r.scope === "global")?.dispatched ?? false,
  };
}
