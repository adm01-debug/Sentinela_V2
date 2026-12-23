/**
 * Sentimento de colaboracao a partir de sinais ESTRUTURADOS.
 *
 * Por que nao ha analise de texto aqui: o conector entrega o evento para
 * `ingest-collaboration-event`, e aquela edge RECUSA qualquer payload que
 * carregue o texto da conversa (ver `validarEvento`). Isso e desenho de
 * privacidade, nao limitacao — o Sentinela nao guarda o que foi dito.
 *
 * Logo, o sentimento tem que sair do que a ferramenta de fato publica como
 * metadado: reacao, tom declarado pelo proprio usuario, prazo estourado,
 * mencao de bloqueio. Nada disso e conteudo.
 *
 * Regra de honestidade: sinal ausente NAO vira `neutro`. Devolvemos `null`.
 * "Nao sabemos" e diferente de "esta tudo bem", e confundir os dois esconde
 * exatamente o caso que o gestor precisa ver.
 */

export type SentimentoTom = "positivo" | "neutro" | "tensionado" | "critico";

export interface SinaisDeTom {
  /** Reacoes da ferramenta: "+1"/"thumbsup"/"like" positivo, "-1"/"thumbsdown" negativo. */
  reacoes?: string[];
  /** Tom declarado explicitamente pelo autor do evento (ex.: emoji de humor). */
  tom_declarado?: string | null;
  /** Prazo estourado no item vinculado (issue/comment). */
  prazo_estourado?: boolean | null;
  /** Assunto marcado como bloqueio/incidente. */
  bloqueio?: boolean | null;
  /** Quantas idas e voltas ate o assunto fechar. Conversa muito longa pesa. */
  interacoes?: number | null;
}

const POSITIVAS = new Set([
  "1",
  "+1",
  "thumbsup",
  "like",
  "heart",
  "clap",
  "done",
  "approved",
  "check",
  "ok",
]);
const NEGATIVAS = new Set([
  "-1",
  "thumbsdown",
  "dislike",
  "angry",
  "confused",
  "x",
  "failed",
  "rejected",
  "blocked",
]);
const POSITIVAS_TEXTO = new Set([
  "positivo",
  "bom",
  "otimo",
  "ótimo",
  "satisfeito",
  "happy",
  "positive",
  "good",
]);
const NEGATIVAS_TEXTO = new Set([
  "negativo",
  "ruim",
  "insatisfeito",
  "frustrado",
  "angry",
  "negative",
  "bad",
  "tenso",
]);

/** Peso de cada sinal na nota. Positivo soma, negativo subtrai. */
const PESO_REACAO = 2;
const PESO_TOM = 3;
const PESO_PRAZO = 2;
const PESO_BLOQUEIO = 3;
const LIMITE_INTERACOES_LONGAS = 8;
const PESO_CONVERSA_LONGA = 1;

function normalizar(valor: string): string {
  return valor.trim().toLowerCase();
}

function pesoReacao(reacoes: string[] | undefined): number {
  if (!reacoes) return 0;
  let soma = 0;
  for (const r of reacoes) {
    const n = normalizar(r);
    if (POSITIVAS.has(n)) soma += PESO_REACAO;
    else if (NEGATIVAS.has(n)) soma -= PESO_REACAO;
  }
  return soma;
}

function pesoTomDeclarado(tom: string | null | undefined): number {
  if (!tom) return 0;
  const n = normalizar(tom);
  if (POSITIVAS_TEXTO.has(n)) return PESO_TOM;
  if (NEGATIVAS_TEXTO.has(n)) return -PESO_TOM;
  return 0;
}

/**
 * Calcula a nota de sentimento de um evento. Devolve `null` quando nao ha
 * nenhum sinal utilizavel — ausencia de dado nao e neutralidade.
 *
 * Escala de -10 a +10, cortada nesses extremos para um unico evento nao
 * dominar a media (um evento com 5 reacoes negativas nao deve zerar o mes).
 */
export function pontuarEvento(sinais: SinaisDeTom): number | null {
  // Reacao que nao esta em nenhuma das listas (ex.: "eyes") nao carrega tom:
  // contar a sua presenca como sinal faria um evento sem informacao virar
  // "neutro". O que conta e o PESO, nao a quantidade.
  const temSinal =
    pesoReacao(sinais.reacoes) !== 0 ||
    pesoTomDeclarado(sinais.tom_declarado) !== 0 ||
    sinais.prazo_estourado === true ||
    sinais.bloqueio === true ||
    (sinais.interacoes ?? 0) > LIMITE_INTERACOES_LONGAS;

  if (!temSinal) return null;

  let nota = 0;
  nota += pesoReacao(sinais.reacoes);
  nota += pesoTomDeclarado(sinais.tom_declarado);
  if (sinais.prazo_estourado === true) nota -= PESO_PRAZO;
  if (sinais.bloqueio === true) nota -= PESO_BLOQUEIO;
  if ((sinais.interacoes ?? 0) > LIMITE_INTERACOES_LONGAS) nota -= PESO_CONVERSA_LONGA;

  return Math.max(-10, Math.min(10, nota));
}

/** Converte a nota no tom qualitativo. */
export function tomDaNota(nota: number): SentimentoTom {
  if (nota >= 2) return "positivo";
  if (nota <= -5) return "critico";
  if (nota <= -2) return "tensionado";
  return "neutro";
}

export interface ResumoSentimento {
  media: number;
  tom: SentimentoTom;
  eventos: number;
  /** Quanto do periodo tem sinal. Abaixo de 0.5 o resumo nao e confiavel. */
  cobertura: number;
  confiavel: boolean;
}

/**
 * Resume uma sequencia de notas de evento.
 *
 * `cobertura` e `notas.length / eventosTotais`: se a ferramenta so publica
 * reacao em 10% dos eventos, a media descreve esses 10%, nao a equipe. A tela
 * mostra o resumo como NAO confiavel nesse caso, em vez de dar um numero
 * bonito que ninguem pode defender.
 */
export function resumir(notas: (number | null)[], eventosTotais: number): ResumoSentimento | null {
  const validas = notas.filter((n): n is number => n !== null);
  if (validas.length === 0) return null;

  const media = validas.reduce((a, b) => a + b, 0) / validas.length;
  const cobertura = eventosTotais > 0 ? validas.length / eventosTotais : 0;

  return {
    media: Math.round(media * 10) / 10,
    tom: tomDaNota(media),
    eventos: validas.length,
    cobertura: Math.round(cobertura * 100) / 100,
    confiavel: cobertura >= 0.5,
  };
}

/**
 * Extrai os sinais de um evento persistido. Os metadados sao LIVRES por
 * desenho (o conector manda o que tiver), entao cada campo e lido com
 * tolerancia: tipo errado vira ausencia, nao erro.
 */
export function sinaisDoEvento(metadata: unknown): SinaisDeTom {
  if (!metadata || typeof metadata !== "object") return {};
  const m = metadata as Record<string, unknown>;

  const reacoes = Array.isArray(m.reacoes)
    ? m.reacoes.filter((r): r is string => typeof r === "string")
    : undefined;

  return {
    reacoes,
    tom_declarado: typeof m.tom_declarado === "string" ? m.tom_declarado : null,
    prazo_estourado: typeof m.prazo_estourado === "boolean" ? m.prazo_estourado : null,
    bloqueio: typeof m.bloqueio === "boolean" ? m.bloqueio : null,
    interacoes:
      typeof m.interacoes === "number" && Number.isFinite(m.interacoes) ? m.interacoes : null,
  };
}
