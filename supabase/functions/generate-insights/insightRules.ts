/**
 * Regras dos insights gerados por `generate-insights`.
 *
 * Nasceram de defeitos reais na montagem da leitura:
 *
 * - `recorded_at` nulo ou invalido virava `Invalid Date`; `Invalid Date > x` e
 *   falso, entao a amostra sumia da contagem de hoje sem erro nenhum.
 * - As janelas de 24/48h usavam `Date.now()` (hora de agora) e comparavam com
 *   `recorded_at` gravado em UTC. Para qualquer fuso != UTC a "janela de hoje"
 *   nao batia com o dia do colaborador.
 * - `active_time_seconds` vem do agente como inteiro, mas pode chegar nulo ou
 *   negativo (relogio do endpoint voltando). `active + idle > 0` com valor
 *   negativo produzia produtividade acima de 100% ou `NaN`.
 * - Nome do funcionario era comparado exato. Amostra com espaco sobrando ou
 *   caixa diferente nao casava com o cadastro, e o colaborador aparecia como
 *   "inativo" no card de recomendacao.
 * - `insightTypes` do corpo nao tinha validacao: `"trend"` no lugar de
 *   `["trend"]` fazia `.includes` estourar (string nao tem includes de array
 *   sem o mesmo tipo) e `null` derrubava o handler com 500.
 */

export type InsightType = "trend" | "anomaly" | "recommendation" | "prediction";

/** Tipos que a edge sabe produzir hoje. `prediction` existe no contrato do cliente. */
export const TIPOS_VALIDOS: readonly InsightType[] = ["trend", "anomaly", "recommendation"];

export const TIPOS_PADRAO: readonly InsightType[] = ["trend", "anomaly", "recommendation"];

/** Teto de linhas analisadas por consulta. */
export const TETO_AMOSTRAS = 500;
export const TETO_VIOLACOES = 100;

/** Variacao minima para virar insight de tendencia (em %). */
export const VARIACAO_MINIMA = 20;
/** Variacao a partir da qual a tendencia e `high`. */
export const VARIACAO_ALTA = 50;
/** Violacoes criticas a partir das quais o alerta de anomalia dispara. */
export const CRITICAS_LIMITE = 5;
/** Fracao de colaboradores sem atividade que vira recomendacao. */
export const INATIVOS_FRACAO = 0.1;
/** Produtividade (0-100) abaixo da qual vale recomendacao. */
export const PRODUTIVIDADE_MINIMA = 60;

export interface Amostra {
  employee_name: string | null;
  device?: string | null;
  recorded_at: string | null;
  created_at?: string | null;
  active_time_seconds: number | null;
  idle_time_seconds: number | null;
}

/** Instante valido de uma amostra; `null` quando nada serve. */
export function instanteDaAmostra(amostra: Amostra): number | null {
  for (const bruto of [amostra.recorded_at, amostra.created_at]) {
    if (!bruto) continue;
    const t = new Date(bruto).getTime();
    if (Number.isFinite(t)) return t;
  }
  return null;
}

/** Nome normalizado para casar amostra com cadastro. */
export function nomeNormalizado(nome: string | null | undefined): string {
  return String(nome ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/** Segundos nao-negativos; valor invalido conta como 0. */
export function segundos(valor: unknown): number {
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n);
}

/**
 * Lista de tipos pedida pelo cliente.
 *
 * `null`/ausente devolve o padrao (todas as regras). String solta e aceita como
 * um tipo unico. Tipo desconhecido e descartado, nao derruba a chamada.
 */
export function normalizarTipos(bruto: unknown): InsightType[] {
  if (bruto == null) return [...TIPOS_PADRAO];
  const lista = typeof bruto === "string" ? [bruto] : Array.isArray(bruto) ? bruto : [];
  const vistos = new Set<string>();
  const saida: InsightType[] = [];
  for (const item of lista) {
    if (typeof item !== "string") continue;
    const tipo = item.trim().toLowerCase();
    if (!(TIPOS_VALIDOS as readonly string[]).includes(tipo)) continue;
    if (vistos.has(tipo)) continue;
    vistos.add(tipo);
    saida.push(tipo as InsightType);
  }
  return saida;
}

export interface JanelaTendencia {
  hoje: number;
  ontem: number;
  variacaoPercentual: number | null;
}

/**
 * Contagem de amostras nas ultimas 24h e nas 24h anteriores.
 *
 * `agora` e parametro (nao `Date.now()` interno) para o teste poder fixar o
 * relogio. Amostra com data invalida nao entra em nenhuma das duas janelas.
 */
export function janelaDeTendencia(amostras: readonly Amostra[], agora: number): JanelaTendencia {
  const dia = 24 * 60 * 60 * 1000;
  let hoje = 0;
  let ontem = 0;
  for (const a of amostras) {
    const t = instanteDaAmostra(a);
    if (t === null) continue;
    const idade = agora - t;
    if (idade < 0) continue; // amostra do futuro: relogio do endpoint adiantado
    if (idade < dia) hoje++;
    else if (idade < 2 * dia) ontem++;
  }
  const variacaoPercentual = ontem > 0 ? ((hoje - ontem) / ontem) * 100 : null;
  return { hoje, ontem, variacaoPercentual };
}

export interface TextoTendencia {
  subiu: boolean;
  severidade: "low" | "medium" | "high";
  texto: string;
}

/** Texto do insight de tendencia; `null` quando a variacao nao passa do limiar. */
export function textoDeTendencia(janela: JanelaTendencia): TextoTendencia | null {
  const v = janela.variacaoPercentual;
  if (v === null || !Number.isFinite(v)) return null;
  if (Math.abs(v) <= VARIACAO_MINIMA) return null;
  const subiu = v > 0;
  return {
    subiu,
    severidade: Math.abs(v) > VARIACAO_ALTA ? "high" : "medium",
    texto:
      `Activity ${subiu ? "increased" : "decreased"} by ${Math.abs(v).toFixed(1)}% ` +
      `compared to yesterday (${janela.hoje} vs ${janela.ontem})`,
  };
}

/** Conta violacoes por severidade, ignorando severidade vazia ou nula. */
export function contarSeveridade(violacoes: ReadonlyArray<{ severity?: string | null }>): {
  critica: number;
  alta: number;
  total: number;
} {
  let critica = 0;
  let alta = 0;
  for (const v of violacoes) {
    const s = String(v.severity ?? "")
      .trim()
      .toLowerCase();
    if (s === "critical") critica++;
    else if (s === "high") alta++;
  }
  return { critica, alta, total: violacoes.length };
}

export interface Colaborador {
  id?: string;
  name: string | null;
}

/**
 * Colaboradores ativos sem nenhuma amostra.
 *
 * Compara nome normalizado dos dois lados. Nome vazio no cadastro nao conta
 * como inativo (e dado faltando, nao colaborador parado).
 */
export function inativos(
  amostras: readonly Amostra[],
  colaboradores: readonly Colaborador[]
): Colaborador[] {
  const comAtividade = new Set<string>();
  for (const a of amostras) {
    const n = nomeNormalizado(a.employee_name);
    if (n) comAtividade.add(n);
  }
  return colaboradores.filter((c) => {
    const n = nomeNormalizado(c.name);
    return n !== "" && !comAtividade.has(n);
  });
}

/**
 * Produtividade media (0-100) das amostras com tempo medivel.
 *
 * Amostra sem tempo ativo nem inativo fica de fora (nao existe base para
 * calcular), em vez de entrar como zero e puxar a media para baixo.
 */
export function produtividadeMedia(amostras: readonly Amostra[]): number | null {
  let soma = 0;
  let comBase = 0;
  for (const a of amostras) {
    const ativo = segundos(a.active_time_seconds);
    const ocioso = segundos(a.idle_time_seconds);
    const total = ativo + ocioso;
    if (total <= 0) continue;
    soma += (ativo / total) * 100;
    comBase++;
  }
  if (comBase === 0) return null;
  const media = soma / comBase;
  return Math.min(100, Math.max(0, media));
}

/** Recorte de texto vindo do cliente antes de ir para o corpo da resposta. */
export function metadados(tamanhos: {
  amostras: number;
  violacoes: number;
  colaboradores: number;
  agora: number;
}): Record<string, string | number> {
  return {
    analyzedActivities: tamanhos.amostras,
    analyzedViolations: tamanhos.violacoes,
    analyzedEmployees: tamanhos.colaboradores,
    generatedAt: new Date(tamanhos.agora).toISOString(),
  };
}
