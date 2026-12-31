/**
 * Regras de escalonamento do SLA de contestacao.
 *
 * O escalonamento tinha uma faixa morta: `warning` (12h ou menos para estourar)
 * so era registrado em log — o push so saia para `critical` e `breached`. Um
 * caso que entrava em `warning` e saia de `critical` na rodada seguinte podia
 * perder o aviso inteiro se a chave FCM estivesse ausente ou o aparelho
 * desligado. A faixa `warning` e a unica chance de agir antes do estrago.
 */

export const SLA_HOURS = 72;
export const WARNING_H = 12;
export const CRITICAL_H = 4;
export const DEDUP_HOURS = 6;

export type SeveridadeContestacao = "warning" | "critical" | "breached";

/** Ordem de urgencia: `breached` > `critical` > `warning`. */
const ORDEM: Record<SeveridadeContestacao, number> = { warning: 1, critical: 2, breached: 3 };

export function severidadeDeSla(horasAteEstourar: number): SeveridadeContestacao | null {
  if (!Number.isFinite(horasAteEstourar)) return null;
  if (horasAteEstourar <= 0) return "breached";
  if (horasAteEstourar <= CRITICAL_H) return "critical";
  if (horasAteEstourar <= WARNING_H) return "warning";
  return null;
}

/**
 * Horas ate estourar, a partir da abertura. Data invalida nunca vira `NaN`
 * silencioso: `severidadeDeSla(NaN)` devolveva null e o caso nunca era escalado
 * — desaparecia da varredura sem registro.
 */
export function horasAteEstourar(
  criadoEm: string,
  agoraMs: number,
  slaHoras: number = SLA_HOURS
): number | null {
  const t = new Date(criadoEm).getTime();
  if (!Number.isFinite(t)) return null;
  return slaHoras - (agoraMs - t) / 3_600_000;
}

/** Arredonda para 1 casa SEM transformar 0.04 em 0 (que viraria "breached" na tela). */
export function arredondarHoras(horas: number): number {
  const r = Math.round(horas * 10) / 10;
  return r === 0 && horas > 0 ? 0.1 : r;
}

/**
 * Canais por severidade. `email` em toda faixa; push e Slack a partir de
 * `critical`. Antes o `warning` nao tinha canal nenhum.
 */
export function canaisDe(severidade: SeveridadeContestacao): {
  email: boolean;
  push: boolean;
  slack: boolean;
} {
  if (severidade === "warning") return { email: true, push: false, slack: false };
  return { email: true, push: true, slack: true };
}

export function tituloDe(severidade: SeveridadeContestacao, horas: number): string {
  if (severidade === "breached") return "SLA de contestacao VIOLADO";
  if (severidade === "critical") return `SLA em ${horas}h - critico`;
  return `SLA em ${horas}h - atencao`;
}

/**
 * A rodada anterior avisou? So conta se ela ENTREGOU por algum canal. A rodada
 * que registrou o caso mas nao entregou nada (sem chave FCM, aparelho
 * desligado, Slack fora do ar) nao pode bloquear a reescalada — senao a
 * contestacao fica orfa pelas 6h seguintes.
 */
export function jaAvisado(
  resumo: {
    dedup_key?: unknown;
    push_delivered?: number;
    slack_delivered?: number;
    email_delivered?: number;
  } | null
): string | null {
  if (!resumo || typeof resumo.dedup_key !== "string") return null;
  if (!resumo.dedup_key) return null;
  const entregou =
    (resumo.push_delivered ?? 0) > 0 ||
    (resumo.slack_delivered ?? 0) > 0 ||
    (resumo.email_delivered ?? 0) > 0;
  return entregou ? resumo.dedup_key : null;
}

/**
 * Dedup por severidade deixava a progressao passar duas vezes no mesmo minuto:
 * `critical` as 11h59 e `breached` as 12h01 sao dois alertas de alta prioridade
 * para o mesmo caso em 2 minutos. Vale a chave do caso: uma vez avisado em
 * `critical`, o `breached` ainda sai (e o mais grave), mas o mesmo par
 * `caso:severidade` nao repete.
 */
export function chaveDeDedup(disputeId: string, severidade: SeveridadeContestacao): string {
  return `${disputeId}:${severidade}`;
}

/** Uma escalada menos grave NAO cancela uma mais grave ja enviada no periodo. */
export function deveReescaladar(
  anterior: SeveridadeContestacao,
  atual: SeveridadeContestacao
): boolean {
  return ORDEM[atual] >= ORDEM[anterior];
}

/** Disputa encerrada nao pode ser escalada, mesmo com a linha vinda da consulta. */
export function estaAberta(status: string | null | undefined): boolean {
  return status === "pending" || status === "under_review";
}
