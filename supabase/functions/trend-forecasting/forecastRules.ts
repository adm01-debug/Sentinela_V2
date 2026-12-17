/**
 * Regras puras da previsao de tendencia.
 *
 * Os tres blocos de `trend-forecasting` (atividade, violacoes, produtividade)
 * repetiam a mesma regressao linear com o mesmo defeito: os indices usados no
 * `sumX`/`sumX2` sao a POSICAO no array de dias com dado, nao o dia real. Um
 * periodo com feriado, fim de semana ou falha de coleta encolhe o eixo X, e a
 * reta (e a previsao) sai olhando para uma linha do tempo que nao existe.
 */

export type Tendencia = "increasing" | "decreasing" | "stable";

export type PontoSerie = { date: string; value: number };

export type Previsao = {
  slope: number;
  intercept: number;
  previsao: number;
  tendencia: Tendencia;
  confianca: number;
};

/** Data `YYYY-MM-DD` valida e o dia inteiro em milissegundos (UTC). */
export function diaEmMs(data: string): number | null {
  if (typeof data !== "string" || data.length !== 10) return null;
  const ms = Date.parse(`${data}T00:00:00Z`);
  return Number.isFinite(ms) ? ms : null;
}

export function diaValido(data: unknown): data is string {
  return typeof data === "string" && diaEmMs(data) !== null;
}

/**
 * Completa a serie com zero nos dias sem registro.
 *
 * Antes a serie so tinha dias com atividade: um periodo de 30 dias em que a
 * empresa parou 10 dias virava uma serie de 20 pontos, e a previsao
 * extrapolava os 20 pontos como se fossem 20 dias seguidos de operacao. Dia
 * sem registro e zero de atividade, nao "dia que nao existiu".
 */
export function serieDiaria(
  contagens: Record<string, number>,
  diasNoPeriodo: number,
  agora = Date.now()
): PontoSerie[] {
  const total = Number.isFinite(diasNoPeriodo) && diasNoPeriodo > 0 ? Math.floor(diasNoPeriodo) : 0;
  if (total === 0) return [];

  const diaFinal = new Date(agora);
  const pontos: PontoSerie[] = [];
  for (let i = total - 1; i >= 0; i--) {
    const dia = new Date(diaFinal.getTime() - i * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const valor = contagens[dia];
    pontos.push({ date: dia, value: Number.isFinite(valor) ? valor : 0 });
  }
  return pontos;
}

/**
 * Regressao linear sobre o dia real de cada ponto.
 *
 * Devolve `null` quando nao ha variacao no eixo X (todos os pontos no mesmo
 * dia) ou quando o calculo degenerou em `NaN`/`Infinity`.
 */
export function regressao(pontos: readonly PontoSerie[]): { slope: number; intercept: number } | null {
  const validos = pontos.filter((p) => diaEmMs(p.date) !== null && Number.isFinite(p.value));
  if (validos.length < 2) return null;

  const base = diaEmMs(validos[0].date)!;
  const xs = validos.map((p) => (diaEmMs(p.date)! - base) / (24 * 60 * 60 * 1000));
  const ys = validos.map((p) => p.value);
  const n = xs.length;

  const mediaX = xs.reduce((s, x) => s + x, 0) / n;
  const mediaY = ys.reduce((s, y) => s + y, 0) / n;

  let numerador = 0;
  let denominador = 0;
  for (let i = 0; i < n; i++) {
    numerador += (xs[i] - mediaX) * (ys[i] - mediaY);
    denominador += (xs[i] - mediaX) ** 2;
  }
  if (denominador === 0) return null;

  const slope = numerador / denominador;
  const intercept = mediaY - slope * mediaX;
  if (!Number.isFinite(slope) || !Number.isFinite(intercept)) return null;
  return { slope, intercept };
}

/**
 * Confianca limitada pela fracao real de dias com dado.
 *
 * A formula antiga (`0.5 + n/60`) crescia com o numero de pontos, mas nunca
 * olhava se a serie tinha buracos: 14 pontos espalhados em 30 dias davam
 * confianca maxima, os mesmos 14 pontos concentrados em 2 semanas davam outra
 * coisa. Agora a base e a cobertura do periodo.
 */
export function confianca(
  pontosComDado: number,
  diasNoPeriodo: number,
  teto: number,
  piso = 0.2
): number {
  if (diasNoPeriodo <= 0) return 0;
  const cobertura = Math.min(1, pontosComDado / diasNoPeriodo);
  const amostra = Math.min(1, pontosComDado / 14);
  const bruta = piso + (teto - piso) * cobertura * amostra;
  return Math.round(Math.min(teto, Math.max(piso, bruta)) * 100) / 100;
}

export function classificarTendencia(slope: number, minimo: number): Tendencia {
  if (!Number.isFinite(slope)) return "stable";
  if (slope > minimo) return "increasing";
  if (slope < -minimo) return "decreasing";
  return "stable";
}

/**
 * Previsao completa.
 *
 * `minimo` e o menor passo diario que conta como tendencia (1 item/dia para
 * atividade, 0,5 para violacao e produtividade). O valor previsto e arredondado
 * e limitado entre `piso` e `teto`.
 */
export function prever(
  pontos: readonly PontoSerie[],
  diasNoPeriodo: number,
  opcoes: { horizonte: number; minimo: number; teto: number; tetoConfianca: number; piso?: number }
): Previsao | null {
  const modelo = regressao(pontos);
  if (!modelo) return null;

  const horizonte =
    Number.isFinite(opcoes.horizonte) && opcoes.horizonte > 0 ? Math.floor(opcoes.horizonte) : 0;
  const ultimo = pontos[pontos.length - 1];
  const base = diaEmMs(pontos[0].date);
  const alvo = ultimo && base !== null ? diaEmMs(ultimo.date)! : null;
  if (alvo === null) return null;

  const xFuturo = (alvo - base) / (24 * 60 * 60 * 1000) + horizonte;
  const cru = modelo.intercept + modelo.slope * xFuturo;
  const teto = opcoes.teto;
  const piso = opcoes.piso ?? 0;
  const previsao = Number.isFinite(cru)
    ? Math.min(teto, Math.max(piso, Math.round(cru)))
    : piso;

  const comDado = pontos.filter((p) => p.value > 0).length;
  return {
    slope: modelo.slope,
    intercept: modelo.intercept,
    previsao,
    tendencia: classificarTendencia(modelo.slope, opcoes.minimo),
    confianca: confianca(comDado, diasNoPeriodo, opcoes.tetoConfianca),
  };
}

/**
 * Lista de metricas pedida.
 *
 * `metrics` vinha cru: uma string (`"activity"`) fazia `metrics.includes("activity")`
 * casar por substring, mas `forecastDays` como string virava concatenacao em
 * `n + forecastDays` ("30" + "7") e o ponto previsto saia em outro seculo.
 * Valor invalido agora cai no padrao em vez de gerar previsao absurda.
 */
export const METRICAS_VALIDAS = ["activity", "violations", "productivity"] as const;
export const HORIZONTE_PADRAO_DIAS = 7;
export const HORIZONTE_MAXIMO_DIAS = 90;

export function normalizarMetricas(valor: unknown): string[] {
  const lista = Array.isArray(valor) ? valor : typeof valor === "string" ? [valor] : [];
  const pedidas = lista
    .filter((m): m is string => typeof m === "string")
    .filter((m) => (METRICAS_VALIDAS as readonly string[]).includes(m));
  return pedidas.length > 0 ? Array.from(new Set(pedidas)) : [...METRICAS_VALIDAS];
}

export function normalizarHorizonte(valor: unknown): number {
  const numero = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) return HORIZONTE_PADRAO_DIAS;
  const inteiro = Math.floor(numero);
  return inteiro > HORIZONTE_MAXIMO_DIAS ? HORIZONTE_MAXIMO_DIAS : inteiro;
}
