import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { callerCompanyScope, withCompanyScope } from "../_shared/auth.ts";
import {
  extrairPalavras,
  filtroIlike,
  mensagemErroPublica,
  normalizarLimite,
  normalizarTabelas,
  pontuar,
  ranquear,
} from "./queryRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SearchResult {
  id: string;
  type: string;
  title: string;
  description?: string;
  score: number;
  metadata?: Record<string, unknown>;
}

const COLUNAS_EMPREGAADO = ["name", "email", "department"] as const;
const COLUNAS_VIOLACAO = [
  "violation_type",
  "policy_name",
  "description",
  "severity",
  "employee_name",
] as const;
const COLUNAS_ATIVIDADE = ["app_name", "employee_name", "device"] as const;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Missing or invalid authorization header" }, 401);
    }

    const token = authHeader.replace("Bearer ", "");
    const anonClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );
    const {
      data: { user },
      error: authError,
    } = await anonClient.auth.getUser(token);
    if (authError || !user) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    // service_role ignora RLS: sem este escopo a busca le devolve dados de todas as empresas
    const scope = await callerCompanyScope(supabase, { user, isServiceRole: false });

    const body = await req.json().catch(() => ({}));
    const { query } = body ?? {};

    if (typeof query !== "string" || !query.trim()) {
      return json({ error: "Field 'query' is required and must be a non-empty string" }, 400);
    }

    // `tables`, `maxResults` e a propria pergunta vinham crus para o filtro do
    // PostgREST. As regras normalizam antes de qualquer consulta.
    const tabelas = normalizarTabelas(body?.tables);
    const limite = normalizarLimite(body?.maxResults);
    const keywords = extrairPalavras(query);

    if (keywords.length === 0) {
      return json({
        results: [],
        query,
        keywords: [],
        totalResults: 0,
        generatedAt: new Date().toISOString(),
      });
    }

    const results: SearchResult[] = [];
    // Filtro nulo = nenhum termo utilizavel sobrou. Antes, `.or("")` chegava ao
    // PostgREST e a busca devolvia a tabela inteira sem filtro nenhum.
    const filtroEmpregado = filtroIlike(COLUNAS_EMPREGAADO, keywords);
    const filtroViolacao = filtroIlike(COLUNAS_VIOLACAO, keywords);
    const filtroAtividade = filtroIlike(COLUNAS_ATIVIDADE, keywords);

    if (filtroEmpregado && tabelas.includes("employees")) {
      const { data: employees, error } = await withCompanyScope(
        supabase
          .from("employees")
          .select("id, name, email, department, position, status")
          .or(filtroEmpregado)
          .limit(limite),
        scope
      );
      if (error) throw error;

      for (const emp of employees ?? []) {
        results.push({
          id: emp.id,
          type: "employee",
          title: emp.name ?? "(sem nome)",
          description: `${emp.position || "Funcion\u00e1rio"} - ${emp.department || "N/A"} (${emp.status})`,
          score: pontuar(
            [
              { texto: emp.name, peso: 1 },
              { texto: emp.email, peso: 0.7 },
              { texto: emp.department, peso: 0.5 },
            ],
            keywords
          ),
          metadata: emp,
        });
      }
    }

    if (filtroViolacao && tabelas.includes("violations")) {
      const { data: violations, error } = await withCompanyScope(
        supabase
          .from("security_violations")
          .select(
            "id, violation_type, policy_name, severity, description, employee_name, created_at"
          )
          .or(filtroViolacao)
          .limit(limite),
        scope
      );
      if (error) throw error;

      for (const vio of violations ?? []) {
        const descricao = typeof vio.description === "string" ? vio.description : "";
        results.push({
          id: vio.id,
          type: "violation",
          title: vio.violation_type ?? "(sem tipo)",
          description: `${vio.severity ?? "N/A"} - ${descricao.substring(0, 100)}`,
          score: pontuar(
            [
              { texto: vio.violation_type, peso: 1 },
              { texto: vio.policy_name, peso: 0.8 },
              { texto: vio.employee_name, peso: 0.8 },
              { texto: descricao, peso: 0.5 },
              { texto: vio.severity, peso: 0.3 },
            ],
            keywords
          ),
          metadata: vio,
        });
      }
    }

    if (filtroAtividade && tabelas.includes("activities")) {
      const { data: activities, error } = await withCompanyScope(
        supabase
          .from("keystroke_logs")
          .select("id, app_name, employee_name, device, recorded_at")
          .or(filtroAtividade)
          .limit(limite),
        scope
      );
      if (error) throw error;

      for (const act of activities ?? []) {
        const nome = act.employee_name ?? "(sem nome)";
        const app = act.app_name ?? "Sem aplicativo";
        results.push({
          id: act.id,
          type: "activity",
          title: `${nome} - ${app}`,
          description: `Atividade: ${app}`,
          score: pontuar(
            [
              { texto: act.employee_name, peso: 1 },
              { texto: act.app_name, peso: 0.7 },
              { texto: act.device, peso: 0.4 },
            ],
            keywords
          ),
          metadata: act,
        });
      }
    }

    const sortedResults = ranquear(results, limite);

    return json({
      results: sortedResults,
      query,
      keywords,
      totalResults: sortedResults.length,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    // Detalhe do banco (nome de tabela/coluna, filtro) nao vai para o cliente.
    return json({ error: mensagemErroPublica(error) }, 500);
  }
});
