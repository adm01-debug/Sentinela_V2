// ------------------------------------------------------------------ burnout
//
// Burnout nao e um numero que sai do banco: e a leitura de tres sinais que o
// produto ja mede - excesso de horas, trabalho em fim de semana e queda de
// produtividade. A edge `behavior-pattern` e o unico lugar com a serie
// diaria do periodo inteiro, entao o calculo vive aqui e o resultado viaja
// junto dos padroes para a tela (`BehaviorPatternsPanel`).

/** Limiar de horas ativas por dia acima do qual o dia conta como sobrecarga. */
const BURNOUT_LONG_DAY_HOURS = 10;
/** Fracao minima dos dias do periodo em sobrecarga para acender o sinal. */
const BURNOUT_LONG_DAY_SHARE = 0.5;
/** Queda percentual de produtividade entre a primeira e a ultima semana. */
const BURNOUT_PRODUCTIVITY_DROP = 10;

export interface BurnoutDay {
  day: string;
  activeHours: number;
  productivity: number;
}

export interface BurnoutSignal {
  id: "long_hours" | "weekend_work" | "productivity_drop";
  label: string;
  detail: string;
  weight: number;
}

export type BurnoutLevel = "low" | "moderate" | "high";

export interface BurnoutAssessment {
  level: BurnoutLevel;
  /** 0 a 100: soma dos pesos dos sinais acionados, limitada a 100. */
  score: number;
  signals: BurnoutSignal[];
  longDays: number;
  weekendDays: number;
  productivityDeltaPct: number | null;
  summary: string;
}

export function assessBurnout(days: BurnoutDay[]): BurnoutAssessment {
  const empty: BurnoutAssessment = {
    level: "low",
    score: 0,
    signals: [],
    longDays: 0,
    weekendDays: 0,
    productivityDeltaPct: null,
    summary: "Sem sinal de sobrecarga no periodo analisado.",
  };
  if (days.length === 0) return empty;

  const signals: BurnoutSignal[] = [];
  const longDays = days.filter((d) => d.activeHours >= BURNOUT_LONG_DAY_HOURS).length;

  if (longDays / days.length >= BURNOUT_LONG_DAY_SHARE && longDays > 0) {
    signals.push({
      id: "long_hours",
      label: "Jornada longa recorrente",
      detail: `${longDays} de ${days.length} dias com ${BURNOUT_LONG_DAY_HOURS}h ou mais de atividade.`,
      weight: 40,
    });
  }

  // Domingo (0) e sabado (6). Data vem como AAAA-MM-DD e o `T00:00:00` forca
  // interpretacao local, evitando o dia anterior que o UTC produziria.
  const weekendDays = days.filter((d) => {
    const dow = new Date(`${d.day}T00:00:00`).getDay();
    return dow === 0 || dow === 6;
  }).length;

  if (weekendDays > 0) {
    signals.push({
      id: "weekend_work",
      label: "Trabalho em fim de semana",
      detail: `${weekendDays} dia(s) de atividade no sabado ou domingo.`,
      weight: 25,
    });
  }

  let productivityDeltaPct: number | null = null;
  if (days.length >= 7) {
    const half = Math.max(1, Math.floor(days.length / 2));
    const avg = (slice: BurnoutDay[]) =>
      slice.reduce((sum, d) => sum + d.productivity, 0) / slice.length;

    const firstAvg = avg(days.slice(0, half));
    const lastAvg = avg(days.slice(-half));
    if (firstAvg > 0) {
      productivityDeltaPct = ((lastAvg - firstAvg) / firstAvg) * 100;
      if (productivityDeltaPct <= -BURNOUT_PRODUCTIVITY_DROP) {
        signals.push({
          id: "productivity_drop",
          label: "Queda de produtividade",
          detail: `Produtividade caiu ${Math.abs(productivityDeltaPct).toFixed(1)}% entre a primeira e a segunda metade do periodo.`,
          weight: 35,
        });
      }
    }
  }

  const score = Math.min(
    100,
    signals.reduce((sum, s) => sum + s.weight, 0)
  );
  const level: BurnoutLevel = score >= 60 ? "high" : score >= 30 ? "moderate" : "low";

  const summary =
    level === "low"
      ? "Sem sinal de sobrecarga no periodo analisado."
      : level === "moderate"
        ? "Sinais iniciais de sobrecarga: vale conversar com o colaborador antes que vire afastamento."
        : "Risco alto de burnout: jornada, fim de semana e produtividade apontam para esgotamento.";

  return { level, score, signals, longDays, weekendDays, productivityDeltaPct, summary };
}
