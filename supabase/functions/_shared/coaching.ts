// ------------------------------------------------------------------ coaching
//
// Nudge e um empurrao curto, no contexto, para quem esta a beira de um
// problema que o produto ja sabe medir (burnout, foco perdido, risco de
// saida). O calculo e puro e mora aqui para poder ser testado sem banco: a
// edge `coaching-nudge` so busca a serie, chama `montarNudges` e grava o que
// saiu com `ja_enviado_at`.

export interface CoachingContexto {
  /** Colaborador avaliado. */
  colaboradorId: string;
  nome: string;
  /** Nivel de burnout devolvido por `assessBurnout`, quando houver. */
  burnoutNivel?: "low" | "moderate" | "high" | null;
  burnoutSinais?: string[];
  /** Horas de foco profundo por dia, na ordem dos dias. */
  focoHoras?: number[];
  /** Dias do periodo; usado para achar quebra de foco. */
  diasPeriodo?: number;
  /** Risco de saida 0-100 vindo do `attrition`. */
  riscoSaida?: number | null;
  /** Dias desde o ultimo 1:1 registrado, quando houver registro. */
  diasSemUmAUm?: number | null;
}

export type NudgeTom = "pausa" | "foco" | "conversa";

export interface Nudge {
  id: string;
  tom: NudgeTom;
  titulo: string;
  mensagem: string;
  /** O que fazer, concretamente, nas proximas 24h. */
  acao: string;
  prioridade: number;
}

const FOCO_MINIMO_HORAS = 1;
const FOCO_QUEBRA_DIAS = 3;
const RISCO_SAIDA_ALTO = 60;
const UM_A_UM_ATRASADO = 30;

function media(nros: number[]): number {
  if (nros.length === 0) return 0;
  return nros.reduce((s, n) => s + n, 0) / nros.length;
}

export function nudgeDePausa(ctx: CoachingContexto): Nudge | null {
  const nivel = ctx.burnoutNivel ?? "low";
  if (nivel === "low") return null;
  const alto = nivel === "high";
  const sinais = (ctx.burnoutSinais ?? []).join(", ");
  return {
    id: "pausa",
    tom: "pausa",
    titulo: alto ? "Pausa antes de continuar" : "Atencao ao ritmo",
    mensagem: alto
      ? `O ritmo de ${ctx.nome} acendeu sinais fortes de desgaste${sinais ? ` (${sinais})` : ""}.`
      : `${ctx.nome} esta com sinais leves de desgaste${sinais ? ` (${sinais})` : ""}.`,
    acao: alto
      ? "Redistribuir demandas das proximas 48h e marcar uma conversa de acompanhamento."
      : "Conferir a carga do dia e sugerir encerrar no horario.",
    prioridade: alto ? 100 : 60,
  };
}

export function nudgeDeFoco(ctx: CoachingContexto): Nudge | null {
  const horas = ctx.focoHoras ?? [];
  const dias = ctx.diasPeriodo ?? horas.length;
  if (dias <= 0 || horas.length === 0) return null;
  const med = media(horas);
  if (med >= FOCO_MINIMO_HORAS) return null;
  const zerados = horas.filter((h) => h <= 0).length;
  if (zerados < FOCO_QUEBRA_DIAS) return null;
  return {
    id: "foco",
    tom: "foco",
    titulo: "Blocos de foco sumiram",
    mensagem: `${zerados} dos ${dias} dias sem nenhum bloco de foco; a media do periodo ficou em ${med.toFixed(1)}h.`,
    acao: "Bloquear dois periodos de 90 minutos na agenda e silenciar notificacoes neles.",
    prioridade: 55,
  };
}

export function nudgeDeConversa(ctx: CoachingContexto): Nudge | null {
  const risco = ctx.riscoSaida ?? 0;
  const semUmAUm = ctx.diasSemUmAUm ?? 0;
  const riscoAlto = risco >= RISCO_SAIDA_ALTO;
  const atrasado = semUmAUm >= UM_A_UM_ATRASADO;
  if (!riscoAlto && !atrasado) return null;
  const partes: string[] = [];
  if (riscoAlto) partes.push(`risco de saida em ${risco}/100`);
  if (atrasado) partes.push(`${semUmAUm} dias sem 1:1`);
  return {
    id: "conversa",
    tom: "conversa",
    titulo: "Conversa pendente",
    mensagem: `${ctx.nome}: ${partes.join(" e ")}.`,
    acao: riscoAlto
      ? "Agendar 1:1 nesta semana e perguntar de carga, reconhecimento e plano de carreira."
      : "Agendar o 1:1 que esta atrasado.",
    prioridade: riscoAlto ? 90 : 50,
  };
}

/** Nudges acionados, do mais urgente para o menos urgente. */
export function montarNudges(ctx: CoachingContexto): Nudge[] {
  return [nudgeDePausa(ctx), nudgeDeFoco(ctx), nudgeDeConversa(ctx)]
    .filter((n): n is Nudge => n !== null)
    .sort((a, b) => b.prioridade - a.prioridade);
}
