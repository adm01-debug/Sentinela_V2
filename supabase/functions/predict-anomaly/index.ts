import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { callerCompanyId, companyScope } from "../_shared/auth.ts";
import {
  MAX_REGISTROS,
  horasDaJanela,
  limiteDeProbabilidade,
  preverPorFuncionario,
  preverPorHora,
  type LinhaAtividade,
  type Previsao,
} from "./anomalyRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const JSON_HEADERS = { ...corsHeaders, "Content-Type": "application/json" };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // verify_jwt = true aceita a chave publicavel no gateway; o gate real
  // acontece aqui (ver _shared/auth.ts).
  let auth: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
  try {
    auth = await requireUserOrServiceRole(req);
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }

  let corpo: Record<string, unknown> = {};
  try {
    corpo = (await req.json()) as Record<string, unknown>;
  } catch {
    // Corpo vazio: a tela pode chamar sem argumento e valem os padroes.
    corpo = {};
  }

  const timeRange = typeof corpo.timeRange === "string" ? corpo.timeRange : "24h";
  const threshold = limiteDeProbabilidade(corpo.threshold);
  const horas = horasDaJanela(timeRange);
  const since = new Date(Date.now() - horas * 60 * 60 * 1000).toISOString();

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );
  // service_role ignora RLS: sem este escopo as analises leem logs de todas as empresas
  const escopo = auth.isServiceRole || !auth.user
    ? null
    : companyScope(await callerCompanyId(supabase, auth));

  const consulta = supabase
    .from("keystroke_logs")
    .select("employee_name, recorded_at, created_at")
    .gte("recorded_at", since)
    .order("recorded_at", { ascending: false })
    .limit(MAX_REGISTROS);

  const { data, error } = await (escopo ? consulta.or(escopo) : consulta);

  // Erro de banco lido como "sem atividade" produzia painel vazio e confiante
  // ("nenhuma anomalia detectada"). Agora e 500 com codigo estavel.
  if (error) {
    console.error("predict-anomaly: consulta falhou", error.code ?? "");
    return json({ error: "anomaly_query_failed" }, 500);
  }

  const atividades = (data ?? []) as LinhaAtividade[];
  const agora = new Date().toISOString();
  const opcoes = { threshold, agora };

  const predictions: Previsao[] = [
    ...preverPorHora(atividades, opcoes),
    ...preverPorFuncionario(atividades, opcoes),
  ];

  return json({
    predictions,
    metadata: {
      analyzedRecords: atividades.length,
      timeRange,
      threshold,
      janelaHoras: horas,
      generatedAt: agora,
    },
  });
}

serve(handleRequest);
