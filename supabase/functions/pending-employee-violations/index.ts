import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { filtroDeNome, nomeDoAgente, violacaoDoAgente } from "../acknowledge-violation/ackRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/**
 * Violacoes pendentes do colaborador dono da chave de agente.
 *
 * Correcao: o filtro por `employee_name` era `.eq` (igualdade exata), entao o
 * colaborador cadastrado como "Jose da Silva" nunca via a violacao gravada como
 * "JOSE DA SILVA" ? a bandeja do agente ficava vazia e ele nao reconhecia nada.
 * Agora usa o mesmo casamento tolerante a acento/caixa de `acknowledge-violation`.
 */
// Exportado para o teste de comportamento exercitar sem subir a edge.
export async function handleRequest(
  req: Request,
  clienteExterno?: SupabaseClient
): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const agentKey = req.headers.get("x-agent-key");
    if (!agentKey) return json({ error: "Missing x-agent-key" }, 401);

    const supabase: SupabaseClient =
      clienteExterno ??
      createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { data: keyRow, error: keyErr } = await supabase
      .from("agent_keys")
      .select("company_id, employee_name, is_active")
      .eq("agent_key", agentKey)
      .maybeSingle();

    // Antes: erro de banco virava "Invalid agent key" (401) e o agente deduzia
    // chave revogada quando o problema era indisponibilidade do banco.
    if (keyErr) {
      console.error("pending-employee-violations key error:", keyErr);
      return json({ error: "Nao foi possivel validar a chave do agente" }, 503);
    }
    if (!keyRow || !keyRow.is_active) return json({ error: "Invalid agent key" }, 401);

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const padrao = filtroDeNome(keyRow.employee_name);

    let query = supabase
      .from("security_violations")
      .select(
        "id, violation_type, severity, policy_name, description, created_at, employee_notified_at, employee_name"
      )
      .eq("company_id", keyRow.company_id)
      .is("employee_acknowledged_at", null)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(20);

    if (padrao) query = query.ilike("employee_name", padrao);

    const { data, error } = await query;
    if (error) {
      console.error("pending-employee-violations query error:", error);
      return json({ error: "Nao foi possivel carregar as violacoes pendentes" }, 500);
    }

    // O curinga `_` do ilike casa qualquer letra: descarta em memoria o
    // homonimo de grafia parecida antes de entregar ao agente.
    const nome = nomeDoAgente(keyRow.employee_name);
    const violations = nome
      ? (data ?? []).filter((v) =>
          violacaoDoAgente(
            { company_id: keyRow.company_id, employee_name: v.employee_name },
            { company_id: keyRow.company_id, employee_name: nome }
          )
        )
      : (data ?? []);

    // `employee_name` vem no select so para o filtro em memoria; devolver a
    // linha crua entregava o nome e o `company_id` de outros colaboradores
    // quando a chave nao tem funcionario vinculado.
    return json({
      violations: violations.map((v) => ({
        id: v.id,
        violation_type: v.violation_type,
        severity: v.severity,
        policy_name: v.policy_name,
        description: v.description,
        created_at: v.created_at,
        employee_notified_at: v.employee_notified_at,
      })),
    });
  } catch (error) {
    console.error("pending-employee-violations error:", error);
    return json({ error: "Erro inesperado ao listar violacoes pendentes" }, 500);
  }
}

serve((req) => handleRequest(req));
