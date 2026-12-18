import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import {
  duracaoEmMinutos,
  escopoAtendido,
  respostaDoToken,
  variavelDoEscopo,
} from "./tokenRules.ts";

/**
 * Token do Mapbox para o mapa da plataforma.
 *
 * Correcoes desta versao (detalhe em `tokenRules.ts`): a validade passa a vir
 * de `duration_minutes` (antes era 30 min fixos) e `scope=restricted` deixa de
 * receber o token publico com nome de token de servidor.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const clientIP = req.headers.get("x-forwarded-for") || "unknown";
    const rateLimitResult = await checkRateLimit(clientIP, "get-mapbox-token", 30, 60);
    if (!rateLimitResult.allowed) {
      return json({ error: "rate_limit_exceeded", retry_after: rateLimitResult.retryAfter }, 429);
    }

    try {
      await requireUserOrServiceRole(req);
    } catch {
      return json({ error: "Unauthorized" }, 401);
    }

    const url = new URL(req.url);
    const escopoPedido = url.searchParams.get("scope");
    const escopo = escopoAtendido(escopoPedido);
    if (!escopo) {
      // `restricted` prometia token de servidor e entregava o publico: agora
      // recusa com a razao, em vez de mentir sobre a restricao.
      return json(
        {
          error: "escopo_nao_atendido",
          detail:
            escopoPedido === "restricted"
              ? "Token restrito de servidor nao e distribuido por esta edge; use scope=public para o mapa ou scope=temporary."
              : `Escopo invalido: ${escopoPedido}. Use public ou temporary.`,
        },
        400
      );
    }

    const minutos = duracaoEmMinutos(url.searchParams.get("duration_minutes"));
    const nomeVariavel = variavelDoEscopo(escopo);
    const token = Deno.env.get(nomeVariavel);

    if (!token) {
      // Antes: `temporary` sem secret caia calado no publico. Quem monitora o
      // mapa ficava com token publico achando que tinha token temporario.
      const publico = Deno.env.get("MAPBOX_PUBLIC_TOKEN");
      if (escopo === "temporary" && publico) {
        return json({
          ...respostaDoToken("public", publico, minutos, Date.now()),
          aviso: `${nomeVariavel} nao configurado; servindo o token publico, que nao expira.`,
        });
      }
      return json(
        { error: "nao_configurado", detail: `Variavel de ambiente ${nomeVariavel} ausente.` },
        503
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      await supabase.from("edge_function_logs").insert({
        function_name: "get-mapbox-token",
        status_code: 200,
        error_message: null,
        executed_at: new Date().toISOString(),
      });
    }

    return json(respostaDoToken(escopo, token, minutos, Date.now()));
  } catch (error) {
    console.error("get-mapbox-token error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return json({ error: "internal_error", detail: message }, 500);
  }
});
