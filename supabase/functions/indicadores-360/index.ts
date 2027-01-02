/**
 * Porta `indicadores-360` do Sentinela — contrato do Promo 360 (Q70, etapa E318).
 *
 * GET somente-leitura. A chave do consumidor vai em `Authorization: Bearer`,
 * como manda o contrato, ou em `X-Indicadores-Chave` (aceito antes disso; tem
 * prioridade). Chave errada ou ausente: 401.
 *
 * A conta NAO e feita aqui: `indicadores_360_sentinela` (migrations
 * 20261230010000 e 20261230120000) ja calcula. Chave invalida ela DEVOLVE
 * (`credencial_ok: false`), em vez de lancar erro: lan?ar desfaria o registro
 * da recusa na vigilia. Quem vira 401 e esta funcao. O Promo 360 le por
 * `GET <url>?desde=<gerado_em>`, como manda o contrato.
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CABECALHO_DA_CHAVE = "x-indicadores-chave";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": `authorization, apikey, content-type, ${CABECALHO_DA_CHAVE}`,
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

/** SHA-256 em hexadecimal: mesmo formato gravado em `indicadores_360_chaves.chave_hash`. */
export async function hashChave(chave: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chave));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function json(body: unknown, status: number, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json", ...extra },
  });
}

/**
 * `desde` e ajuda, nao obrigacao (contrato, secao 1): a porta pode sempre
 * devolver o retrato atual. Devolvemos o retrato inteiro e usamos `desde`
 * apenas para recusar valor que nao seja instante — lixo de entrada nao pode
 * virar 500 na cara de quem consome.
 */
function desdeValido(desde: string | null): boolean {
  if (desde === null || desde === "") return true;
  return !Number.isNaN(Date.parse(desde));
}

/** A porta devolve `credencial_ok: false` quando a chave nao vale. */
function isRecusa(data: unknown): boolean {
  return (
    typeof data === "object" &&
    data !== null &&
    (data as { credencial_ok?: unknown }).credencial_ok === false
  );
}

export interface Dependencias {
  clientDeServico: () => {
    rpc: (
      fn: string,
      params: Record<string, unknown>
    ) => Promise<{
      data: unknown;
      error: { message?: string; code?: string } | null;
    }>;
  };
}

export function createHandler(deps: Dependencias): (req: Request) => Promise<Response> {
  return async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
    if (req.method !== "GET") {
      return json(
        {
          erro: "metodo_nao_permitido",
          mensagem: "Use GET nesta porta.",
        },
        405
      );
    }

    const bearer = /^Bearer\s+(.+)$/i.exec(req.headers.get("authorization") ?? "")?.[1];
    const chave = (req.headers.get(CABECALHO_DA_CHAVE) || bearer || "").trim();
    if (!chave) {
      return json(
        {
          erro: "credencial_ausente",
          mensagem: "Informe a chave em Authorization: Bearer.",
        },
        401
      );
    }

    const url = new URL(req.url);
    if (!desdeValido(url.searchParams.get("desde"))) {
      return json(
        {
          erro: "desde_invalido",
          mensagem: "O parametro desde precisa ser um instante ISO-8601.",
        },
        400
      );
    }

    const { data, error } = await deps.clientDeServico().rpc("indicadores_360_sentinela", {
      p_chave: chave,
    });

    if (!error && isRecusa(data)) {
      return json(
        {
          erro: "credencial_recusada",
          mensagem: "Chave de leitura invalida ou revogada.",
        },
        401
      );
    }

    if (error) {
      // Versao anterior da funcao (banco ainda sem a 20261230120000) lancava
      // 42501 em vez de devolver a recusa.
      if (error.code === "42501" || error.message?.includes("chave invalida")) {
        return json(
          {
            erro: "credencial_recusada",
            mensagem: "Chave de leitura invalida ou revogada.",
          },
          401
        );
      }
      return json(
        {
          erro: "falha_na_porta",
          mensagem: "Nao foi possivel montar os indicadores agora.",
        },
        503
      );
    }

    return json(data, 200, { "Cache-Control": "no-store" });
  };
}

serve(
  createHandler({
    clientDeServico: () => {
      const cliente = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );
      return {
        // O builder do supabase-js e "thenable": await devolve { data, error }.
        rpc: async (fn, params) => {
          const { data, error } = await cliente.rpc(fn, params);
          return { data, error };
        },
      };
    },
  })
);
