/**
 * Regras puras da analise de padrao comportamental.
 *
 * A edge `behavior-pattern` era a unica fonte do painel de burnout e de
 * "padroes de trabalho" do admin. Cinco defeitos abaixo nasciam aqui.
 */

export type FaixaHoraria = { inicio: number; fim: number; horas: number[] };

/** Janela de analise padrao, em dias. */
export const PERIODO_PADRAO_DIAS = 30;
export const PERIODO_MAXIMO_DIAS = 366;

/**
 * Periodo de analise valido.
 *
 * `analysisPeriod` vinha cru do corpo: `NaN` (ou string) virava `Date` invalida,
 * `since` era `Invalid Date`, o `.gte("recorded_at", ...)` derrubava a query e
 * a edge respondia `patterns: []` — o painel mostrava "sem atividades" para
 * todo mundo. `0` e negativo tambem passavam e devolviam `since` no futuro.
 */
export function normalizarPeriodo(valor: unknown): { dias: number; ajustado: boolean } {
  const numero = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) {
    return { dias: PERIODO_PADRAO_DIAS, ajustado: valor !== undefined && valor !== null };
  }
  const inteiro = Math.floor(numero);
  if (inteiro > PERIODO_MAXIMO_DIAS) return { dias: PERIODO_MAXIMO_DIAS, ajustado: true };
  return { dias: inteiro, ajustado: inteiro !== numero };
}

/** `since` calculado a partir do periodo normalizado. */
export function inicioDaJanela(dias: number, agora = Date.now()): string {
  return new Date(agora - dias * 24 * 60 * 60 * 1000).toISOString();
}

/**
 * Hora local do registro.
 *
 * `new Date(ts).getHours()` depende do fuso do isolate (UTC no Deno Deploy).
 * Um colaborador que entra as 8h em Sao Paulo caia as 11h na distribuicao, e o
 * "horario tipico de trabalho" saia 3 horas errado — em UTC o turno da noite
 * deixa de ser noite. A analise passa a olhar Brasilia, que e onde o time esta.
 */
export const FUSO_ANALISE = "America/Sao_Paulo";

const formatadorHora = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO_ANALISE,
  hour: "2-digit",
  hour12: false,
});

const formatadorDia = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO_ANALISE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function horaLocal(ts: string): number | null {
  const data = new Date(ts);
  if (!Number.isFinite(data.getTime())) return null;
  const hora = Number(formatadorHora.format(data).replace(/\D/g, ""));
  return Number.isFinite(hora) ? hora % 24 : null;
}

export function diaLocal(ts: string): string | null {
  const data = new Date(ts);
  if (!Number.isFinite(data.getTime())) return null;
  const partes = formatadorDia.formatToParts(data);
  const pegar = (tipo: string) => partes.find((p) => p.type === tipo)?.value ?? "";
  const dia = `${pegar("year")}-${pegar("month")}-${pegar("day")}`;
  return dia.length === 10 ? dia : null;
}

export function diaDaSemanaLocal(ts: string): number | null {
  const data = new Date(ts);
  if (!Number.isFinite(data.getTime())) return null;
  // `getUTCDay` sobre o dia local convertido em meia-noite UTC evita o fuso
  // do isolate decidir o dia da semana.
  const dia = diaLocal(ts);
  if (!dia) return null;
  return new Date(`${dia}T00:00:00Z`).getUTCDay();
}

/**
 * Distribuicao de hora, ignorando registro sem data valida.
 *
 * Antes `new Date("")` dava `NaN` e `getHours()` devolvia `NaN`, criando a
 * chave `"NaN"` no mapa; `Math.min`/`Math.max` sobre ela davam `NaN` e o
 * padrao saia como "Typical work hours: NaN:00 to NaN:00".
 */
export function distribuicaoPorHora(
  timestamps: readonly (string | null)[]
): Record<number, number> {
  const mapa: Record<number, number> = {};
  for (const ts of timestamps) {
    if (!ts) continue;
    const hora = horaLocal(ts);
    if (hora === null) continue;
    mapa[hora] = (mapa[hora] ?? 0) + 1;
  }
  return mapa;
}

const HORAS_ORDENADAS = Array.from({ length: 24 }, (_, i) => i);

/**
 * Faixa horaria de trabalho.
 *
 * Antes o `endHour` era o maior indice presente. Quem trabalhava de 8h a 22h
 * com um unico acesso as 3h da manha "trabalhava das 3h as 22h". A faixa agora
 * e o maior bloco contiguo (com 1 hora de tolerancia) e o `endHour` e o fim
 * desse bloco, nao o maximo global.
 */
export function faixaHoraria(
  distribuicao: Record<number, number>,
  totalAtividades: number,
  fracaoMinima = 0.01
): FaixaHoraria | null {
  const limite = totalAtividades * fracaoMinima;
  const relevantes = HORAS_ORDENADAS.filter((h) => (distribuicao[h] ?? 0) > limite);
  if (relevantes.length === 0) return null;

  let melhorInicio = relevantes[0];
  let melhorFim = relevantes[0];
  let inicioAtual = relevantes[0];
  let anterior = relevantes[0];

  for (const hora of relevantes.slice(1)) {
    if (hora - anterior <= 2) {
      anterior = hora;
      continue;
    }
    if (anterior - inicioAtual > melhorFim - melhorInicio) {
      melhorInicio = inicioAtual;
      melhorFim = anterior;
    }
    inicioAtual = hora;
    anterior = hora;
  }
  if (anterior - inicioAtual > melhorFim - melhorInicio) {
    melhorInicio = inicioAtual;
    melhorFim = anterior;
  }

  return {
    inicio: melhorInicio,
    fim: melhorFim,
    horas: HORAS_ORDENADAS.filter(
      (h) => h >= melhorInicio && h <= melhorFim && (distribuicao[h] ?? 0) > limite
    ),
  };
}

/**
 * Razao de produtividade de um dia.
 *
 * `active / (active + idle)` com os dois zerados dava `NaN`; `NaN` entrava no
 * array de medias, `reduce` dava `NaN` e o burnout de todo o periodo virava
 * `NaN` (serializado como `null`). O dia sem registro agora simplesmente nao
 * entra na media.
 */
export function razaoDeProdutividade(active: unknown, idle: unknown): number | null {
  const a = Number(active ?? 0);
  const i = Number(idle ?? 0);
  if (!Number.isFinite(a) || !Number.isFinite(i)) return null;
  const total = a + i;
  if (total <= 0) return null;
  return (Math.max(0, a) / total) * 100;
}

/** Media ignorando dias sem dado, para nao contaminar com `NaN`. */
export function mediaValida(valores: readonly number[]): number {
  const validos = valores.filter((v) => Number.isFinite(v));
  if (validos.length === 0) return 0;
  return validos.reduce((s, v) => s + v, 0) / validos.length;
}

/**
 * Indicio de trabalho de fim de semana.
 *
 * Antes comparava a soma bruta: com 30 dias no periodo sao ~4,3 dias de semana
 * e 8,6 de fim de semana, entao o fim de semana ja carregava o dobro do peso e
 * a regra disparava sozinha (falso positivo de "burnout"). Agora a comparacao
 * e por dia — media diaria de fim de semana contra media diaria de dia util.
 */
export function fimDeSemanaPesado(
  atividadesPorDiaDaSemana: Record<number, number>,
  diasNoPeriodo: number,
  razaoMinima = 0.3
): { pesado: boolean; razao: number } {
  if (diasNoPeriodo <= 0) return { pesado: false, razao: 0 };
  const diasUteis = Math.max(1, Math.round((diasNoPeriodo * 5) / 7));
  const diasFimDeSemana = Math.max(1, diasNoPeriodo - diasUteis);
  const totalUtil = [1, 2, 3, 4, 5].reduce((s, d) => s + (atividadesPorDiaDaSemana[d] ?? 0), 0);
  const totalFim = [0, 6].reduce((s, d) => s + (atividadesPorDiaDaSemana[d] ?? 0), 0);
  const mediaUtil = totalUtil / diasUteis;
  const mediaFim = totalFim / diasFimDeSemana;
  if (mediaUtil <= 0) return { pesado: mediaFim > 0, razao: mediaFim > 0 ? 1 : 0 };
  const razao = mediaFim / mediaUtil;
  return { pesado: razao > razaoMinima, razao };
}

/** Tendencia so vale a pena quando ha dias suficientes e nao tudo zerado. */
export function compararSemanas(medias: readonly number[]): { delta: number; confiavel: boolean } {
  if (medias.length < 7) return { delta: 0, confiavel: false };
  const inicio = mediaValida(medias.slice(0, 7));
  const fim = mediaValida(medias.slice(-7));
  return { delta: fim - inicio, confiavel: true };
}
