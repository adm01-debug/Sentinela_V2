// ---------------------------------------------------------------- attrition
//
// "Risco de saida" nao e um modelo de ML: e a leitura de sinais que o produto
// ja mede por colaborador - queda de engajamento (produtividade), sobrecarga
// (horas e fim de semana), afastamento recente da tela e tempo de casa em
// ciclo de renovacao. O calculo vive na edge `behavior-pattern`, unico lugar
// com a serie diaria do periodo, e o resultado viaja junto dos padroes para a
// tela (`AttritionRiskCard`) e e gravado em `attrition_risk_snapshots` para
// virar tendencia entre analises.

/** Janela (dias) sem nenhuma atividade que conta como afastamento. */
const AFASTAMENTO_DIAS = 5;
/** Dias de casa a partir dos quais o ciclo de renovacao entra como sinal. */
const CICLO_RENOVACAO_MESES = 12;

export interface AttritionSignals {
  /** Media de produtividade da primeira metade do periodo. */
  productivityFirstHalf: number | null;
  /** Media de produtividade da segunda metade do periodo. */
  productivityLastHalf: number | null;
  /** Queda percentual de produtividade entre as metades (negativo = piorou). */
  productivityDeltaPct: number | null;
  /** Dias corridos desde a ultima atividade registrada. */
  daysSinceLastActivity: number | null;
  /** Meses completos desde a admissao (null sem `hire_date`). */
  tenureMonths: number | null;
  longDays: number;
  weekendDays: number;
}

export type AttritionLevel = "low" | "moderate" | "high";

export interface AttritionSignal {
  id: "engagement_drop" | "overload" | "absence" | "tenure_cycle";
  label: string;
  detail: string;
  weight: number;
}

export interface AttritionAssessment {
  level: AttritionLevel;
  /** 0 a 100: soma dos pesos dos sinais acionados, limitada a 100. */
  score: number;
  signals: AttritionSignal[];
  summary: string;
}

/**
 * Dias corridos entre `ultimaAtividade` e `agora`, contados por dia de
 * calendario. Registro ausente devolve `null` (nao da para afirmar).
 */
export function diasDesde(ultimaAtividade: string | null, agora = Date.now()): number | null {
  if (!ultimaAtividade) return null;
  const data = new Date(ultimaAtividade);
  if (!Number.isFinite(data.getTime())) return null;
  const diaAtual = new Date(agora);
  const meiaNoiteAtual = Date.UTC(
    diaAtual.getUTCFullYear(),
    diaAtual.getUTCMonth(),
    diaAtual.getUTCDate()
  );
  const meiaNoiteUltima = Date.UTC(data.getUTCFullYear(), data.getUTCMonth(), data.getUTCDate());
  const dias = Math.round((meiaNoiteAtual - meiaNoiteUltima) / (24 * 60 * 60 * 1000));
  return dias < 0 ? 0 : dias;
}

/** Meses completos de casa a partir da data de admissao (AAAA-MM-DD). */
export function mesesDeCasa(admissao: string | null, agora = Date.now()): number | null {
  if (!admissao) return null;
  const data = new Date(`${admissao}T00:00:00Z`);
  if (!Number.isFinite(data.getTime())) return null;
  const hoje = new Date(agora);
  const meses =
    (hoje.getUTCFullYear() - data.getUTCFullYear()) * 12 +
    (hoje.getUTCMonth() - data.getUTCMonth());
  if (hoje.getUTCDate() < data.getUTCDate()) return Math.max(0, meses - 1);
  return Math.max(0, meses);
}

function metades(valores: readonly number[]): { primeira: number | null; segunda: number | null } {
  const validos = valores.filter((v) => Number.isFinite(v));
  if (validos.length < 4) return { primeira: null, segunda: null };
  const meio = Math.floor(validos.length / 2);
  const media = (s: readonly number[]) => s.reduce((a, b) => a + b, 0) / s.length;
  return { primeira: media(validos.slice(0, meio)), segunda: media(validos.slice(-meio)) };
}

const RESUMO_POR_NIVEL: Record<AttritionLevel, string> = {
  low: "Sem sinal de saida nos dados do periodo.",
  moderate:
    "Sinais iniciais de desengajamento: vale uma conversa antes que vire pedido de demissao.",
  high: "Risco alto de saida: engajamento, sobrecarga e afastamento apontam todos para o mesmo lado - trate como prioridade de retencao.",
};

/**
 * Avalia o risco de saida a partir dos sinais medidos.
 *
 * Pesos: queda de engajamento >= 15% (45), sobrecarga - jornada longa ou fim
 * de semana (25), afastamento >= 5 dias sem atividade (20), ciclo de
 * renovacao - 12 meses ou mais de casa (10). Cada sinal entra no maximo uma
 * vez. Nivel: `high >= 60`, `moderate >= 30`.
 */
export function assessAttritionRisk(sinais: AttritionSignals): AttritionAssessment {
  const encontrados: AttritionSignal[] = [];

  const delta = sinais.productivityDeltaPct;
  if (delta !== null && delta <= -15) {
    encontrados.push({
      id: "engagement_drop",
      label: "Queda de engajamento",
      detail: `Produtividade caiu ${Math.abs(delta).toFixed(1)}% entre a primeira e a segunda metade do periodo.`,
      weight: 45,
    });
  }

  if (sinais.longDays > 0 || sinais.weekendDays > 0) {
    const partes: string[] = [];
    if (sinais.longDays > 0) partes.push(`${sinais.longDays} dia(s) acima de 10h`);
    if (sinais.weekendDays > 0) partes.push(`${sinais.weekendDays} dia(s) de fim de semana`);
    encontrados.push({
      id: "overload",
      label: "Sobrecarga",
      detail: `${partes.join(" e ")} no periodo.`,
      weight: 25,
    });
  }

  const dias = sinais.daysSinceLastActivity;
  if (dias !== null && dias >= AFASTAMENTO_DIAS) {
    encontrados.push({
      id: "absence",
      label: "Afastamento da tela",
      detail: `${dias} dias sem nenhuma atividade registrada - confirme se e ferias, afastamento ou desligamento nao comunicado.`,
      weight: 20,
    });
  }

  const meses = sinais.tenureMonths;
  if (meses !== null && meses >= CICLO_RENOVACAO_MESES) {
    encontrados.push({
      id: "tenure_cycle",
      label: "Ciclo de renovacao",
      detail: `${meses} meses de casa: a janela de 12 a 24 meses e a de maior rotatividade voluntaria.`,
      weight: 10,
    });
  }

  const score = Math.min(
    100,
    encontrados.reduce((soma, s) => soma + s.weight, 0)
  );
  const level: AttritionLevel = score >= 60 ? "high" : score >= 30 ? "moderate" : "low";

  return { level, score, signals: encontrados, summary: RESUMO_POR_NIVEL[level] };
}

/** Monta os sinais de entrada a partir das series diarias ja calculadas. */
export function attritionSignalsFromSeries(input: {
  productividadePorDia: readonly number[];
  longDays: number;
  weekendDays: number;
  ultimaAtividade: string | null;
  admissao: string | null;
  agora?: number;
}): { sinais: AttritionSignals; avaliacao: AttritionAssessment } {
  const { primeira, segunda } = metades(input.productividadePorDia);
  const delta =
    primeira !== null && segunda !== null && primeira > 0
      ? ((segunda - primeira) / primeira) * 100
      : null;

  const sinais: AttritionSignals = {
    productivityFirstHalf: primeira,
    productivityLastHalf: segunda,
    productivityDeltaPct: delta,
    daysSinceLastActivity: diasDesde(input.ultimaAtividade, input.agora),
    tenureMonths: mesesDeCasa(input.admissao, input.agora),
    longDays: input.longDays,
    weekendDays: input.weekendDays,
  };

  return { sinais, avaliacao: assessAttritionRisk(sinais) };
}
