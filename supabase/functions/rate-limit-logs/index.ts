import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { filtrosDeLog, respostaDeFalha } from "./logRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RateLimitLog {
  id: string;
  identifier: string;
  identifier_type: string;
  endpoint: string;
  request_count: number | null;
  window_start: string;
  created_at: string;
}

/**
 * rate_limit_logs e somente service_role por RLS (USING (false)), entao o
 * dashboard de rate limiting nao consegue ler a tabela direto pelo PostgREST.
 * Esta funcao faz a leitura com service_role e exige um usuario admin ou a
 * propria service_role (cron/monitoramento).
 */
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  let caller: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
  try {
    caller = await requireUserOrServiceRole(req);
  } catch {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    if (!caller.isServiceRole && caller.user) {
      const { data: roles, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", caller.user.id);
      if (roleError) throw roleError;
      const isAdmin = (roles ?? []).some((row) => row.role === "admin");
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // GET passa a ler a query: antes os filtros vinham somente do corpo e um
    // GET com `?endpoint=` devolvia a lista inteira, calado.
    const url = new URL(req.url);
    const fonte: Record<string, unknown> =
      req.method === "POST" ? await req.json().catch(() => ({})) : {};
    if (req.method !== "POST") {
      for (const [chave, valor] of url.searchParams) fonte[chave] = valor;
    }

    const filtros = filtrosDeLog(fonte);
    if ("erro" in filtros) {
      return new Response(JSON.stringify({ error: filtros.erro }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { endpoint, identifierType, search, from, to, limit } = filtros;

    let query = supabase
      .from("rate_limit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (endpoint) query = query.eq("endpoint", endpoint);
    if (identifierType) query = query.eq("identifier_type", identifierType);
    // `search` ja vem com `%`/`_` escapados: o texto do usuario e literal.
    if (search) query = query.ilike("identifier", `%${search}%`);
    if (from) query = query.gte("created_at", from);
    if (to) query = query.lte("created_at", to);

    const { data, error } = await query;
    if (error) throw error;

    const logs = (data ?? []) as RateLimitLog[];

    // Totais da janela lida: a tabela guarda um contador por janela, entao a
    // soma de request_count e o volume real de requisicoes observadas.
    const totalRequests = logs.reduce((sum, log) => sum + (log.request_count ?? 0), 0);
    const uniqueIdentifiers = new Set(logs.map((log) => log.identifier)).size;
    const topEndpoints = Object.entries(
      logs.reduce<Record<string, number>>((acc, log) => {
        acc[log.endpoint] = (acc[log.endpoint] ?? 0) + (log.request_count ?? 0);
        return acc;
      }, {})
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const topIdentifiers = Object.entries(
      logs.reduce<Record<string, number>>((acc, log) => {
        acc[log.identifier] = (acc[log.identifier] ?? 0) + (log.request_count ?? 0);
        return acc;
      }, {})
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return new Response(
      JSON.stringify({
        logs,
        stats: { totalRequests, uniqueIdentifiers, topEndpoints, topIdentifiers },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    // Mensagem do Postgres nao sai daqui: o dashboard exibia o texto cru do
    // banco ao admin.
    console.error("rate-limit-logs:", error instanceof Error ? error.message : error);
    const falha = respostaDeFalha(error);
    return new Response(JSON.stringify(falha.body), {
      status: falha.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
