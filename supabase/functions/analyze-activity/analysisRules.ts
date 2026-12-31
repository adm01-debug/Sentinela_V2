/**
 * Regras puras da analyze-activity: soma de produtividade, agregacao de apps e
 * deteccao de anomalia. O handler so orquestra; a conta e a decisao ficam aqui
 * para serem testadas sem banco.
 */

export type LinhaProdutividade = {
  productive_time_seconds?: number | null;
  unproductive_time_seconds?: number | null;
  neutral_time_seconds?: number | null;
  apps_used?: Record<string, number> | null;
};

export type LinhaTeclado = {
  keystrokes_count?: number | null;
  active_time_seconds?: number | null;
  idle_time_seconds?: number | null;
};

export type LinhaClique = { app_name?: string | null };

function numeroSeguro(valor: unknown): number {
  return typeof valor === "number" && Number.isFinite(valor) && valor > 0 ? valor : 0;
}

export function resumoDeProdutividade(linhas: LinhaProdutividade[] | null | undefined) {
  const registros = linhas ?? [];
  let produtivo = 0;
  let improdutivo = 0;
  let neutro = 0;

  for (const linha of registros) {
    produtivo += numeroSeguro(linha.productive_time_seconds);
    improdutivo += numeroSeguro(linha.unproductive_time_seconds);
    neutro += numeroSeguro(linha.neutral_time_seconds);
  }

  const total = produtivo + improdutivo + neutro;

  return {
    productive_seconds: produtivo,
    unproductive_seconds: improdutivo,
    neutral_seconds: neutro,
    total_seconds: total,
    score: total > 0 ? Math.round((produtivo / total) * 100) : 0,
    records_count: registros.length,
  };
}

export function resumoDeTeclado(linhas: LinhaTeclado[] | null | undefined) {
  const registros = linhas ?? [];

  return {
    total_keystrokes: registros.reduce(
      (soma, linha) => soma + numeroSeguro(linha.keystrokes_count),
      0
    ),
    total_active_seconds: registros.reduce(
      (soma, linha) => soma + numeroSeguro(linha.active_time_seconds),
      0
    ),
    total_idle_seconds: registros.reduce(
      (soma, linha) => soma + numeroSeguro(linha.idle_time_seconds),
      0
    ),
    records_count: registros.length,
  };
}

export type AppContado = { name: string; count: number };
export type AppCronometrado = { name: string; seconds: number; hours: number };

function topoDoMapa(mapa: Map<string, number>, limite: number) {
  return Array.from(mapa.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limite);
}

/** Top de apps por numero de cliques. */
export function topAppsPorClique(
  linhas: LinhaClique[] | null | undefined,
  limite = 10
): AppContado[] {
  const contagem = new Map<string, number>();

  for (const linha of linhas ?? []) {
    const nome = typeof linha.app_name === "string" ? linha.app_name.trim() : "";
    if (!nome) continue;
    contagem.set(nome, (contagem.get(nome) || 0) + 1);
  }

  return topoDoMapa(contagem, limite).map(([name, count]) => ({ name, count }));
}

/** Top de apps por tempo de uso, em segundos (o `hours` e o que a tela mostra). */
export function topAppsPorTempo(
  linhas: LinhaProdutividade[] | null | undefined,
  limite = 10
): AppCronometrado[] {
  const segundos = new Map<string, number>();

  for (const linha of linhas ?? []) {
    const apps = linha.apps_used;
    if (!apps || typeof apps !== "object" || Array.isArray(apps)) continue;

    for (const [nome, valor] of Object.entries(apps)) {
      const chave = nome.trim();
      if (!chave) continue;
      segundos.set(chave, (segundos.get(chave) || 0) + numeroSeguro(valor));
    }
  }

  return topoDoMapa(segundos, limite).map(([name, total]) => ({
    name,
    seconds: total,
    // 2 casas: com 1 casa, 60 s virava 0.0 h e o app sumia do relatorio.
    hours: Math.round((total / 3600) * 100) / 100,
  }));
}

export type ProdutividadeResumida = ReturnType<typeof resumoDeProdutividade>;
export type TecladoResumido = ReturnType<typeof resumoDeTeclado>;

/**
 * Anomalias que o analista humano precisa ver. Regra explicita, porque o
 * `analysis_type: 'anomalies'` sozinho calculava produtividade ausente e nunca
 * acusava nada.
 */
export function detectarAnomalias(entrada: {
  produtividade?: ProdutividadeResumida;
  teclado?: TecladoResumido;
}): string[] {
  const anomalias: string[] = [];
  const { produtividade, teclado } = entrada;

  if (produtividade && produtividade.records_count > 0) {
    if (produtividade.score < 30) anomalias.push("Very low productivity score");
    if (produtividade.unproductive_seconds > produtividade.productive_seconds * 2) {
      anomalias.push("Excessive unproductive time");
    }
  }

  if (teclado && teclado.records_count > 0) {
    if (teclado.total_idle_seconds > teclado.total_active_seconds * 2) {
      anomalias.push("Excessive idle time");
    }
  }

  return anomalias;
}

/**
 * Uma analise de produtividade so faz sentido com a medida de produtividade na
 * mao. Antes `analysis_type: 'anomalies'` (ou 'patterns') devolvia apenas
 * `anomalies: []`, sem nada para o analista comparar.
 */
export function precisaDeProdutividade(tipo: string): boolean {
  return (
    tipo === "productivity" ||
    tipo === "summary" ||
    tipo === "all" ||
    tipo === "anomalies" ||
    tipo === "patterns"
  );
}

export function ehPeriodoValido(de: string, ate: string): boolean {
  const inicio = Date.parse(de);
  const fim = Date.parse(ate);

  if (Number.isNaN(inicio) || Number.isNaN(fim)) return false;

  return inicio <= fim;
}

/** Data que o PostgREST aceita em `recorded_at`/`recorded_date`. */
export function dataParaFiltro(valor: string): string | null {
  const tempo = Date.parse(valor);
  if (Number.isNaN(tempo)) return null;

  return new Date(tempo).toISOString();
}

export const MAX_ANALISES_POR_MINUTO = 20;

/**
 * Cota por minuto. A varredura de unitarios roda o handler varias vezes com o
 * mesmo usuario; em teste a cota vem de `ANALYZE_RATE_LIMIT` (inteiro 1..200),
 * fora disso vale o padrao.
 */
export function limiteDeAnalises(valor: string | undefined | null): number {
  const numero = Number.parseInt(String(valor ?? "").trim(), 10);
  if (!Number.isFinite(numero) || numero < 1 || numero > 200) return MAX_ANALISES_POR_MINUTO;

  return numero;
}
