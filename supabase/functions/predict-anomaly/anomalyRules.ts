/**
 * Regras puras da predict-anomaly: estatistica por hora e por funcionario,
 * severidade e probabilidade. O handler so consulta e devolve.
 */

export type LinhaAtividade = {
  employee_name?: string | null;
  recorded_at?: string | null;
  created_at?: string | null;
};

export type Severidade = 'low' | 'medium' | 'high' | 'critical';

export type Previsao = {
  id: string;
  type: string;
  probability: number;
  severity: Severidade;
  description: string;
  affectedEntities: string[];
  suggestedActions: string[];
  timestamp: string;
};

export const HORAS_POR_JANELA: Record<string, number> = {
  '24h': 24,
  '7d': 168,
  '30d': 720,
};

export const MAX_REGISTROS = 1000;

/** Janela efetivamente usada, para o metadata nao mentir o que foi analisado. */
export const Z_SCORE_MINIMO = 2;
export const Z_SCORE_USUARIO = 2.5;

/** Janela pedida pela tela em horas; valor desconhecido cai em 24 h. */
export function horasDaJanela(timeRange: unknown): number {
  if (typeof timeRange === 'string' && timeRange in HORAS_POR_JANELA) {
    return HORAS_POR_JANELA[timeRange];
  }
  return HORAS_POR_JANELA['24h'];
}

/**
 * Limite da tela em 0 < threshold <= 1. Fora disso o chamador nao filtra nada
 * (`threshold: 0` despejava toda variacao como anomalia).
 */
export function limiteDeProbabilidade(valor: unknown): number {
  const numero = typeof valor === 'number' ? valor : Number(valor);
  if (!Number.isFinite(numero) || numero <= 0 || numero > 1) return 0.7;

  return numero;
}

export function media(valores: number[]): number {
  if (!valores.length) return 0;
  return valores.reduce((soma, valor) => soma + valor, 0) / valores.length;
}

/**
 * Desvio padrao populacional. Antes, com um unico grupo, o desvio virava 0 e o
 * `|| 1` mascarava; aqui o retorno e 0 e quem divide trata o caso.
 */
export function desvioPadrao(valores: number[]): number {
  if (valores.length < 2) return 0;
  const centro = media(valores);

  return Math.sqrt(valores.reduce((soma, valor) => soma + (valor - centro) ** 2, 0) / valores.length);
}

/** Agrupa atividade por hora do dia (0..23) usando o horario UTC. */
export function agruparPorHora(linhas: LinhaAtividade[]): Record<number, number> {
  const grupos: Record<number, number> = {};

  for (const linha of linhas) {
    const carimbo = linha.recorded_at ?? linha.created_at;
    if (!carimbo) continue;
    const tempo = Date.parse(carimbo);
    if (Number.isNaN(tempo)) continue;
    const hora = new Date(tempo).getUTCHours();
    grupos[hora] = (grupos[hora] || 0) + 1;
  }

  return grupos;
}

/** Agrupa atividade por funcionario, ignorando nome vazio. */
export function agruparPorFuncionario(linhas: LinhaAtividade[]): Record<string, number> {
  const grupos: Record<string, number> = {};

  for (const linha of linhas) {
    const nome = typeof linha.employee_name === 'string' ? linha.employee_name.trim() : '';
    if (!nome) continue;
    grupos[nome] = (grupos[nome] || 0) + 1;
  }

  return grupos;
}

export function probabilidadePorZScore(zScore: number): number {
  return Math.min(0.99, 0.5 + Math.abs(zScore) * 0.1);
}

export function severidadePorZScore(zScore: number): Severidade {
  const abs = Math.abs(zScore);
  if (abs > 3) return 'high';
  if (abs > 2.5) return 'medium';
  return 'low';
}

export function severidadeDeUsuario(zScore: number): Severidade {
  if (zScore > 4) return 'critical';
  if (zScore > 3) return 'high';
  return 'medium';
}

function novoId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export type OpcoesDeDeteccao = {
  threshold: number;
  agora?: string;
};

/** Anomalia de volume por hora do dia. */
export function preverPorHora(
  linhas: LinhaAtividade[],
  opcoes: OpcoesDeDeteccao,
): Previsao[] {
  const grupos = agruparPorHora(linhas);
  const valores = Object.values(grupos);
  // Com menos de 3 horas com atividade nao existe distribuicao: todo desvio
  // vira "anomalia" e o painel enche de falso positivo.
  if (valores.length < 3) return [];

  const centro = mediana(valores);
  const dispersao = desvioAbsolutoMedio(valores);
  if (dispersao === 0 && valores.every((valor) => valor === centro)) return [];

  const agora = opcoes.agora ?? new Date().toISOString();
  const previsoes: Previsao[] = [];

  for (const [hora, quantidade] of Object.entries(grupos)) {
    const zScore = zScoreRobusto(quantidade, centro, dispersao);
    if (!(zScore > Z_SCORE_MINIMO)) continue;

    const probabilidade = probabilidadePorZScore(zScore);
    if (probabilidade < opcoes.threshold) continue;

    previsoes.push({
      id: novoId(),
      type: quantidade > centro ? 'unusual_high_activity' : 'unusual_low_activity',
      probability: probabilidade,
      severity: severidadePorZScore(zScore),
      description:
        `Unusual activity level detected at hour ${hora}: ${quantidade} activities (expected ~${Math.round(centro)})`,
      affectedEntities: [],
      suggestedActions: [
        'Review activity logs for this time period',
        'Check if scheduled tasks were running',
        'Verify user behavior patterns',
      ],
      timestamp: agora,
    });
  }

  return previsoes;
}

/** Funcionario com volume muito acima do grupo. */
export function preverPorFuncionario(
  linhas: LinhaAtividade[],
  opcoes: OpcoesDeDeteccao,
): Previsao[] {
  const grupos = agruparPorFuncionario(linhas);
  const valores = Object.values(grupos);
  if (valores.length < 3) return [];

  const centro = mediana(valores);
  const dispersao = desvioAbsolutoMedio(valores);
  if (dispersao === 0 && valores.every((valor) => valor === centro)) return [];

  const agora = opcoes.agora ?? new Date().toISOString();
  const previsoes: Previsao[] = [];

  for (const [funcionario, quantidade] of Object.entries(grupos)) {
    const zScore = zScoreRobusto(quantidade, centro, dispersao);
    if (!(zScore > Z_SCORE_USUARIO)) continue;

    const probabilidade = Math.min(0.99, 0.6 + zScore * 0.08);
    if (probabilidade < opcoes.threshold) continue;

    previsoes.push({
      id: novoId(),
      type: 'abnormal_user_activity',
      probability: probabilidade,
      severity: severidadeDeUsuario(zScore),
      description:
        `User ${funcionario} has unusually high activity: ${quantidade} actions (expected ~${Math.round(centro)})`,
      affectedEntities: [funcionario],
      suggestedActions: [
        "Review user's recent activities",
        'Check for automated or scripted behavior',
        'Verify account security',
      ],
      timestamp: agora,
    });
  }

  return previsoes;
}

/**
 * Mediana desvio absoluto. Media e desvio padrao sao contaminados pelo proprio
 * outlier: numa serie de horas com 1 e 60 registros o z-score nunca passa de 2
 * e a anomalia real nunca aparece. Mediana + MAD resiste ao outlier.
 */
export function mediana(valores: number[]): number {
  if (!valores.length) return 0;
  const ordenado = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenado.length / 2);
  return ordenado.length % 2 ? ordenado[meio] : (ordenado[meio - 1] + ordenado[meio]) / 2;
}

export function desvioAbsolutoMedio(valores: number[]): number {
  if (valores.length < 2) return 0;
  const centro = mediana(valores);
  return mediana(valores.map((valor) => Math.abs(valor - centro)));
}

/**
 * Z-score robusto (0,6745 * 1,4826 calibra MAD para a escala do desvio padrao
 * de uma normal). Sem dispersao, a distancia a mediana e a propria medida.
 */
export function zScoreRobusto(valor: number, centro: number, mad: number): number {
  if (mad > 0) return Math.abs(valor - centro) / (1.4826 * mad);
  return Math.abs(valor - centro) === 0 ? 0 : Number.POSITIVE_INFINITY;
}
