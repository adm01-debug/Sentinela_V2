import { duracaoLegivel } from "../slack-weekly-digest/digestRules.ts";

/**
 * Regras do monitor de MTTR do Slack.
 *
 * Nasceram de defeitos na execucao:
 *
 * - A deduplicacao contava qualquer linha em `edge_function_logs` para a
 *   mesma integracao e severidade, inclusive as que registraram FALHA no
 *   `slack-notify`. Quando o Slack estava fora, o alerta era engolido por 6h
 *   justamente na hora em que o webhook estava quebrado.
 * - Os textos chegavam ao canal com `?` no lugar do acento (`CR?TICO`,
 *   `recupera??o`).
 * - `integration_name` nulo produzia titulo "MTTR CRITICO ? null".
 * - Todo p95 era formatado em minutos arredondados: 1810s virava "30min",
 *   escondendo que passou do limite.
 */

export const WARNING_THRESHOLD = 1800;
export const CRITICAL_THRESHOLD = 3600;
export const DEDUP_WINDOW_HOURS = 6;

export type SeveridadeMttr = "warning" | "critical";

/** Severidade do alerta a partir do p95, ou null quando esta dentro do limite. */
export function severidadeDoMttr(p95Segundos: unknown): SeveridadeMttr | null {
  const p95 = Number(p95Segundos);
  if (!Number.isFinite(p95) || p95 <= 0) return null;
  if (p95 >= CRITICAL_THRESHOLD) return "critical";
  if (p95 >= WARNING_THRESHOLD) return "warning";
  return null;
}

/** Inicio da janela de deduplicacao. */
export function inicioDaDedupe(agora: Date = new Date()): string {
  return new Date(agora.getTime() - DEDUP_WINDOW_HOURS * 3600 * 1000).toISOString();
}

/** Nome exibivel: cai no id quando a view nao trouxe o nome. */
export function nomeDaIntegracao(nome: unknown, id: unknown): string {
  const limpo = typeof nome === "string" ? nome.replace(/[\r\n]+/g, " ").trim() : "";
  if (limpo) return limpo.slice(0, 80);
  const ident = typeof id === "string" ? id.trim() : "";
  return ident ? ident.slice(0, 80) : "integracao sem nome";
}

/** Titulo do alerta no canal. */
export function tituloDoAlerta(nome: string, severidade: SeveridadeMttr): string {
  return `MTTR ${severidade === "critical" ? "CRITICO" : "degradado"} - ${nome}`;
}

/**
 * Mensagem do alerta. Mostra o valor real em unidade legivel e o limite, para
 * que 1810s apareca como "30min" e 45min como "45min", sem virar "30min".
 */
export function mensagemDoAlerta(severidade: SeveridadeMttr, p95Segundos: number): string {
  const limite = severidade === "critical" ? CRITICAL_THRESHOLD : WARNING_THRESHOLD;
  return `Tempo de recuperacao p95 = ${duracaoLegivel(p95Segundos)} (limite: ${duracaoLegivel(limite)}).`;
}

/** Campos do card no Slack. */
export function camposDoAlerta(linha: Record<string, unknown>): Record<string, string> {
  const p50 = segundos(linha.mttr_p50_seconds);
  const p95 = segundos(linha.mttr_p95_seconds);
  const max = segundos(linha.mttr_max_seconds);
  const eventos = segundos(linha.recovery_events);
  return {
    integration: nomeDaIntegracao(linha.integration_name, linha.integration_id),
    eventos_recuperacao: String(eventos),
    p50: duracaoLegivel(p50),
    p95: duracaoLegivel(p95),
    max: duracaoLegivel(max),
  };
}

function segundos(valor: unknown): number {
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n);
}
