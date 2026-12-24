import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { queryKeys } from "@/lib/queryClient";

/** Corpo de sucesso do `get-mapbox-token` (ver `supabase/functions/get-mapbox-token/tokenRules.ts`). */
export interface MapboxTokenResponse {
  token: string;
  scope: "public" | "temporary";
  duration_minutes: number;
  /** Validade da RESPOSTA: quando o cliente deve pedir outro token. */
  expires_at: string;
  expira_em: "temporario" | "nao_expira";
  aviso?: string;
}

/**
 * Estado do mapa quando o token nao foi configurado no projeto.
 *
 * A edge responde 503 `nao_configurado` quando `MAPBOX_PUBLIC_TOKEN` nao existe.
 * Isso nao e falha do app: o mapa cai no motor de tiles OSM, que nao precisa de
 * token. O hook traduz o 503 nesse estado em vez de propagar um erro que
 * derrubaria a tela inteira.
 */
const NAO_CONFIGURADO = "nao_configurado";

export interface MapboxTokenState {
  /** Token pronto para uso, ou `null` quando o projeto ainda nao tem Mapbox. */
  token: string | null;
  /** `true` quando a edge respondeu que a variavel de ambiente nao existe. */
  naoConfigurado: boolean;
  /** Aviso devolvido pela edge (ex.: `temporary` caindo para o publico). */
  aviso: string | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Token do Mapbox para o mapa da plataforma.
 *
 * O token nunca fica no bundle: `get-mapbox-token` e a unica fonte e ela exige
 * sessao autenticada. Enquanto nao houver `MAPBOX_PUBLIC_TOKEN` no projeto, o
 * hook devolve `token: null` sem erro — o mapa usa o motor OSM.
 */
export function useMapboxToken(enabled = true) {
  const query = useQuery<MapboxTokenResponse | null>({
    queryKey: queryKeys.mapbox.token(),
    enabled,
    // O token publico do Mapbox nao expira; pedir outro a cada navegacao so
    // gastaria rate limit da edge.
    staleTime: (query1) => query1?.state.data?.duration_minutes,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("get-mapbox-token", {
        body: { scope: "public" },
      });

      if (error) {
        // 503 `nao_configurado` e ausencia de configuracao, nao quebra.
        const body = (await extrairCorpo(error)) as { error?: string } | null;
        if (body?.error === NAO_CONFIGURADO) return null;
        throw new Error(body?.error ?? error.message);
      }

      const resposta = data as MapboxTokenResponse | { error?: string } | null;
      if (resposta && "token" in resposta && resposta.token) {
        return resposta;
      }
      return null;
    },
  });

  const naoConfigurado =
    query.isFetched && !query.isError && (query.data ?? null) === null;
  const error = query.error instanceof Error ? query.error : null;

  return {
    token: query.data?.token ?? null,
    naoConfigurado,
    aviso: query.data?.aviso ?? null,
    isLoading: query.isLoading,
    error,
  } satisfies MapboxTokenState;
}

/** O corpo do erro vem no `context` do FunctionsHttpError; le so se existir. */
async function extrairCorpo(error: unknown): Promise<unknown> {
  const contexto = (error as { context?: { json?: () => Promise<unknown> } }).context;
  if (!contexto?.json) return null;
  try {
    return await contexto.json();
  } catch {
    return null;
  }
}
