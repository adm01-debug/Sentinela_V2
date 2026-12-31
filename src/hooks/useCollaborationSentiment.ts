import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Tom qualitativo do sentimento — espelha `tomDaNota` de `_shared/sentiment.ts`. */
export type SentimentoTom = "positivo" | "neutro" | "tensionado" | "critico";

export interface SentimentoPessoa {
  pessoa: string;
  media: number | null;
  tom: SentimentoTom | null;
  /** Eventos que tinham sinal de tom. */
  eventos: number;
  /** Todos os eventos da pessoa no periodo, com ou sem sinal. */
  eventos_periodo: number;
  cobertura: number | null;
  /** `false` quando menos da metade dos eventos tem sinal: a media nao descreve a pessoa. */
  confiavel: boolean;
  pior_evento: number | null;
  melhor_evento: number | null;
}

export interface SentimentoDia {
  dia: string;
  media: number | null;
  eventos: number;
  tensos: number;
  criticos: number;
}

export const TOM_LABEL: Record<SentimentoTom, string> = {
  positivo: "Positivo",
  neutro: "Neutro",
  tensionado: "Tensionado",
  critico: "Critico",
};

export const TOM_CLASSE: Record<SentimentoTom, string> = {
  positivo: "text-success-text",
  neutro: "text-muted-foreground",
  tensionado: "text-warning-text",
  critico: "text-destructive",
};

function numeroOuNulo(valor: unknown): number | null {
  if (valor === null || valor === undefined) return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

/**
 * Sentimento por pessoa no periodo.
 *
 * O calculo e do banco (`collaboration_sentiment`), que le o metadado
 * ESTRUTURADO do evento — a edge de ingestao recusa o texto da conversa, entao
 * nao ha analise de conteudo. Ausencia de sinal nao vira "neutro": a RPC so
 * devolve linhas que tem ao menos um evento com sinal, e `confiavel` diz se a
 * media pode ser lida como a pessoa ou como uma minoria dela.
 */
export function useCollaborationSentiment(companyId: string | null, de: string, ate: string) {
  return useQuery<SentimentoPessoa[]>({
    queryKey: ["collaboration-sentiment", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("collaboration_sentiment", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return ((data ?? []) as SentimentoPessoa[]).map((linha) => ({
        pessoa: linha.pessoa,
        media: numeroOuNulo(linha.media),
        tom: (linha.tom as SentimentoTom | null) ?? null,
        eventos: Number(linha.eventos ?? 0),
        eventos_periodo: Number(linha.eventos_periodo ?? 0),
        cobertura: numeroOuNulo(linha.cobertura),
        confiavel: Boolean(linha.confiavel),
        pior_evento: numeroOuNulo(linha.pior_evento),
        melhor_evento: numeroOuNulo(linha.melhor_evento),
      }));
    },
  });
}

/** Serie diaria do tom da equipe. */
export function useCollaborationSentimentDaily(companyId: string | null, de: string, ate: string) {
  return useQuery<SentimentoDia[]>({
    queryKey: ["collaboration-sentiment-daily", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("collaboration_sentiment_daily", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return ((data ?? []) as SentimentoDia[]).map((linha) => ({
        dia: linha.dia,
        media: numeroOuNulo(linha.media),
        eventos: Number(linha.eventos ?? 0),
        tensos: Number(linha.tensos ?? 0),
        criticos: Number(linha.criticos ?? 0),
      }));
    },
  });
}

/** Quantas pessoas estao confiaveis, tensionadas ou criticas — cartoes do topo. */
export function resumoDeSentimento(pessoas: SentimentoPessoa[]): {
  total: number;
  confiaveis: number;
  tensionadas: number;
  criticas: number;
  cobrindoQue: number;
} {
  const confiaveis = pessoas.filter((p) => p.confiavel);
  return {
    total: pessoas.length,
    confiaveis: confiaveis.length,
    tensionadas: confiaveis.filter((p) => p.tom === "tensionado").length,
    criticas: confiaveis.filter((p) => p.tom === "critico").length,
    // Sem confiavel, nenhuma leitura e honesta: a tela diz isso em vez de zerar.
    cobrindoQue: pessoas.length === 0 ? 0 : Math.round((confiaveis.length / pessoas.length) * 100),
  };
}
