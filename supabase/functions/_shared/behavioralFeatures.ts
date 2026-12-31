/**
 * Contrato de features comportamentais do UEBA.
 *
 * Por que isto existe num modulo compartilhado: o baseline e a metrica atual
 * sao calculados em funcoes diferentes (`behavioral-baseline-builder` grava
 * `behavioral_baselines`, `risk-score-calculator` compara contra ela). O
 * calculo faz `current[feature] ?? 0`, entao qualquer divergencia entre os dois
 * lados nao da erro: da **anomalia inventada**. Ja aconteceu duas vezes neste
 * codigo:
 *
 *  1. o builder gravava `work_hours_start`/`work_hours_end` e o calculador nao
 *     produzia essas chaves — `cur = 0` contra media ~13h e desvio ~4 dava
 *     z ~= -3,2 para **todo** funcionario, inflando o score de todos;
 *  2. `screenshot_violations_per_day` era declarada nos dois lados e nunca
 *     preenchida em nenhum: constante 0, sempre `insufficient_data`.
 *
 * A regra que este arquivo impoe: **uma funcao unica gera as duas pontas**.
 *
 * Granularidade: toda feature e um valor POR DIA. Consequencia pratica para o
 * consumidor: a metrica da janela atual tem de ser a **media dos dias**, nunca
 * o total da janela — um total de 7 dias comparado com a media diaria do
 * baseline produz z-score ~7x maior e alerta em todo mundo.
 */

export const BEHAVIORAL_FEATURES = [
  "daily_keystrokes",
  "daily_clicks",
  "daily_apps_used",
  "weekend_activity_ratio",
  "night_activity_ratio",
  "clipboard_dlp_matches_per_day",
  "screenshot_violations_per_day",
  "work_hours_start",
  "work_hours_end",
] as const;

export type BehavioralFeature = (typeof BEHAVIORAL_FEATURES)[number];

/** Fora deste intervalo (UTC) a atividade conta como fora de horario. */
export const NIGHT_START_HOUR = 22;
export const NIGHT_END_HOUR = 6;

export interface KeystrokeRow {
  recorded_at: string;
  keystrokes_count?: number | null;
}

export interface ClickRow {
  recorded_at: string;
  app_name?: string | null;
}

export interface TimestampRow {
  at: string;
}

export interface FeatureSources {
  keystrokes: KeystrokeRow[];
  clicks: ClickRow[];
  /** `dlp_incidents.detected_at` */
  dlpIncidents: TimestampRow[];
  /** `security_violations.created_at` com `screenshot_url` preenchido */
  screenshotViolations: TimestampRow[];
}

export type DailySeries = Record<BehavioralFeature, number[]>;

const dayKey = (ts: string): string => new Date(ts).toISOString().slice(0, 10);

const isNight = (hour: number): boolean => hour < NIGHT_END_HOUR || hour > NIGHT_START_HOUR;

const isWeekend = (dow: number): boolean => dow === 0 || dow === 6;

interface DayBucket {
  keystrokes: number;
  clicks: number;
  apps: Set<string>;
  events: number;
  nightEvents: number;
  weekendEvents: number;
  hours: number[];
  dlp: number;
  screenshots: number;
}

const emptyBucket = (): DayBucket => ({
  keystrokes: 0,
  clicks: 0,
  apps: new Set<string>(),
  events: 0,
  nightEvents: 0,
  weekendEvents: 0,
  hours: [],
  dlp: 0,
  screenshots: 0,
});

/**
 * Agrupa as fontes por dia. Dia sem nenhum evento nao entra: ausencia de coleta
 * (agente desligado, fim de semana sem trabalho) nao e "zero atividade" e nao
 * pode entrar na media do baseline como se fosse.
 */
function bucketByDay(src: FeatureSources): Map<string, DayBucket> {
  const days = new Map<string, DayBucket>();
  const bucket = (ts: string): DayBucket => {
    const key = dayKey(ts);
    const existing = days.get(key);
    if (existing) return existing;
    const created = emptyBucket();
    days.set(key, created);
    return created;
  };

  const countActivity = (b: DayBucket, ts: string) => {
    const d = new Date(ts);
    const hour = d.getUTCHours();
    b.events += 1;
    if (isNight(hour)) b.nightEvents += 1;
    if (isWeekend(d.getUTCDay())) b.weekendEvents += 1;
    b.hours.push(hour);
  };

  for (const k of src.keystrokes) {
    if (!k?.recorded_at) continue;
    const b = bucket(k.recorded_at);
    b.keystrokes += k.keystrokes_count ?? 0;
    countActivity(b, k.recorded_at);
  }

  for (const c of src.clicks) {
    if (!c?.recorded_at) continue;
    const b = bucket(c.recorded_at);
    b.clicks += 1;
    if (c.app_name) b.apps.add(c.app_name);
    countActivity(b, c.recorded_at);
  }

  for (const d of src.dlpIncidents) {
    if (!d?.at) continue;
    bucket(d.at).dlp += 1;
  }

  for (const s of src.screenshotViolations) {
    if (!s?.at) continue;
    bucket(s.at).screenshots += 1;
  }

  return days;
}

/**
 * Serie diaria de cada feature, em ordem de data. E a entrada do calculo
 * estatistico do baseline (media, desvio, percentis).
 */
export function dailyFeatureSeries(src: FeatureSources): DailySeries {
  const days = bucketByDay(src);
  const series = Object.fromEntries(
    BEHAVIORAL_FEATURES.map((f) => [f, [] as number[]])
  ) as DailySeries;

  for (const key of Array.from(days.keys()).sort()) {
    const b = days.get(key)!;
    series.daily_keystrokes.push(b.keystrokes);
    series.daily_clicks.push(b.clicks);
    series.daily_apps_used.push(b.apps.size);
    // Razao, nao contagem: fracao da atividade do dia que caiu fora de horario
    // ou no fim de semana. Sem escala, o desvio nao depende do volume do dia.
    series.weekend_activity_ratio.push(b.events > 0 ? b.weekendEvents / b.events : 0);
    series.night_activity_ratio.push(b.events > 0 ? b.nightEvents / b.events : 0);
    series.clipboard_dlp_matches_per_day.push(b.dlp);
    series.screenshot_violations_per_day.push(b.screenshots);
    // Primeira e ultima hora com atividade no dia — e isso que "inicio" e "fim"
    // de jornada significam. A versao anterior empilhava a hora de TODO evento
    // e tirava a media, o que media o centro do dia, nao as pontas.
    if (b.hours.length > 0) {
      series.work_hours_start.push(Math.min(...b.hours));
      series.work_hours_end.push(Math.max(...b.hours));
    }
  }

  return series;
}

/**
 * Metricas da janela, na mesma unidade do baseline (media por dia) e com
 * "sem dado" distinto de zero.
 *
 * Por que `null` em vez de 0: janela sem coleta (folga, feriado, agente
 * desligado) nao e atividade zero. Com 0, `work_hours_start`/`work_hours_end`
 * passavam a significar "jornada comecou e terminou a meia-noite" e o z-score
 * contra media ~13h ia para a casa de -26: score ~98, nivel critical, alerta
 * disparado. Toda segunda-feira e todo feriado, o painel acusava quem tirou
 * folga.
 */
export interface WindowMetrics {
  /** Media diaria por feature. `null` = nenhum dia observado para ela. */
  features: Record<BehavioralFeature, number | null>;
  /** Quantidade de dias (UTC) com atividade na janela. 0 = sem dado nenhum. */
  observedDays: number;
}

export function windowMetrics(src: FeatureSources): WindowMetrics {
  const series = dailyFeatureSeries(src);
  const features = {} as Record<BehavioralFeature, number | null>;
  let observedDays = 0;
  for (const feature of BEHAVIORAL_FEATURES) {
    const values = series[feature];
    features[feature] =
      values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : null;
    if (values.length > observedDays) observedDays = values.length;
  }
  return { features, observedDays };
}

/**
 * Leitura por nome vindo do banco (`behavioral_baselines.feature_name` e
 * `string`). Nome desconhecido devolve `null` — "sem dado", nunca 0.
 */
export function featureValue(
  features: Record<BehavioralFeature, number | null>,
  name: string
): number | null {
  const v = (features as Record<string, number | null | undefined>)[name];
  return v === undefined ? null : v;
}

/**
 * Features que sao RAZAO em [0,1]. Desvio zero nelas nao pode virar 1: com
 * `std_dev || 1`, funcionario de horario comercial (baseline mean=0, std=0)
 * tinha |z| <= 1 por construcao e nunca passava do limiar 1,5 — um sabado
 * inteiro trabalhado de madrugada nao contribuia nada e a tecnica MITRE T1078
 * nunca era gravada.
 */
export const RATIO_FEATURES: readonly BehavioralFeature[] = [
  "weekend_activity_ratio",
  "night_activity_ratio",
];

/** Piso de desvio por tipo de feature: 0,05 para razao, 1 para o resto. */
export function effectiveStdDev(feature: string, stdDev: number | null | undefined): number {
  if (typeof stdDev === "number" && stdDev > 0) return stdDev;
  return (RATIO_FEATURES as readonly string[]).includes(feature) ? 0.05 : 1;
}

/**
 * Limites da janela de comparacao: `days` dias UTC COMPLETOS, terminando no
 * inicio do dia UTC de `now`.
 *
 * Por que dia inteiro: o baseline e por dia UTC. Uma janela rolante de 24h
 * atravessa a meia-noite UTC e parte em dois baldes parciais, e a media divide
 * a atividade de um dia por 2 — metade do valor real contra a media cheia do
 * baseline. Com o Brasil em UTC-3, o horario comercial cai sempre nessa faixa.
 */
export function utcDayWindow(now: Date, days: number): { since: string; until: string } {
  const until = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  );
  const since = new Date(until.getTime() - Math.max(1, days) * 86_400_000);
  return { since: since.toISOString(), until: until.toISOString() };
}

export interface FeatureStats {
  mean: number;
  std_dev: number;
  min: number;
  max: number;
  p25: number;
  p50: number;
  p75: number;
}

export function computeStats(values: number[]): FeatureStats {
  if (values.length === 0) {
    return { mean: 0, std_dev: 0, min: 0, max: 0, p25: 0, p50: 0, p75: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  const pct = (p: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
  return {
    mean,
    std_dev: Math.sqrt(variance),
    min: sorted[0],
    max: sorted[sorted.length - 1],
    p25: pct(25),
    p50: pct(50),
    p75: pct(75),
  };
}
