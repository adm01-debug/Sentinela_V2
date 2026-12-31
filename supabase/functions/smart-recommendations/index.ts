import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { callerCompanyScope, withCompanyScope } from "../_shared/auth.ts";
import {
  LIMIAR_ATIVIDADE_MINIMA,
  classificarViolacoes,
  coberturaInsuficiente,
  contarSeveridade,
  filtraPorContexto,
  mediaProdutividade,
  normalizarContexto,
  normalizarLimite,
  ordenarPorPrioridade,
  razaoDeProdutividade,
  rotuloSeguro,
} from "./recommendationRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Recommendation {
  id: string;
  type: "policy" | "workflow" | "security" | "productivity" | "resource";
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
  effort: "low" | "medium" | "high";
  priority: number;
  actions: string[];
  metrics?: Record<string, any>;
}

interface EmployeeRow {
  id: string;
  name: string;
}

interface ViolationRow {
  severity?: string | null;
  violation_type?: string | null;
  policy_name?: string | null;
}

interface KeystrokeRow {
  employee_name: string;
  app_name: string | null;
  active_time_seconds: number | null;
  idle_time_seconds: number | null;
  recorded_at: string | null;
  created_at: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // verify_jwt = true aceita a chave publicavel no gateway; o gate real
    // acontece aqui (ver _shared/auth.ts).
    let auth: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
    try {
      auth = await requireUserOrServiceRole(req);
    } catch {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    // service_role ignora RLS: sem este escopo as analises leem logs de todas as empresas
    const scope = await callerCompanyScope(supabase, auth);

    const pedido = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const context = normalizarContexto(pedido.context);
    const limit = normalizarLimite(pedido.limit);
    const recommendations: Recommendation[] = [];

    const [activitiesRes, violationsRes, employeesRes] = await Promise.all([
      withCompanyScope(
        supabase
          .from("keystroke_logs")
          .select("*")
          .order("recorded_at", { ascending: false })
          .limit(1000),
        scope
      ),
      withCompanyScope(
        supabase
          .from("security_violations")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200),
        scope
      ),
      withCompanyScope(supabase.from("employees").select("*").eq("status", "active"), scope),
    ]);

    const activities = (activitiesRes.data || []) as KeystrokeRow[];
    const violations = (violationsRes.data || []) as ViolationRow[];
    const employees = (employeesRes.data || []) as EmployeeRow[];

    // Analyze violation patterns for policy recommendations
    const topViolationType = classificarViolacoes(violations);
    if (topViolationType && topViolationType.total > 10) {
      const rotulo = rotuloSeguro(topViolationType.chave);
      recommendations.push({
        id: crypto.randomUUID(),
        type: "policy",
        title: `Address Frequent ${rotulo} Violations`,
        description: `${topViolationType.total} violations of type "${rotulo}" detected. Consider updating policies.`,
        impact: "high",
        effort: "medium",
        priority: 90,
        actions: [
          "Review current policy for this violation type",
          "Communicate updated guidelines to employees",
          "Consider automated prevention measures",
        ],
        metrics: { violationCount: topViolationType.total, type: rotulo },
      });
    }

    // Productivity recommendations
    const productivityRatios = activities
      .map((a) => razaoDeProdutividade(a.active_time_seconds, a.idle_time_seconds))
      .filter((v): v is number => v !== null);
    const avgProductivity = mediaProdutividade(productivityRatios);

    if (avgProductivity < 50) {
      recommendations.push({
        id: crypto.randomUUID(),
        type: "productivity",
        title: "Low Overall Productivity Detected",
        description: `Average productivity is ${avgProductivity.toFixed(1)}%. Multiple areas need attention.`,
        impact: "high",
        effort: "high",
        priority: 85,
        actions: [
          "Identify top time-consuming non-productive applications",
          "Implement focus time policies",
          "Review and optimize workflows",
          "Consider productivity training",
        ],
        metrics: { avgProductivity },
      });
    }

    // Security recommendations
    const criticalViolations = contarSeveridade(violations, "critical");
    const highViolations = contarSeveridade(violations, "high");

    if (criticalViolations > 0 || highViolations > 5) {
      recommendations.push({
        id: crypto.randomUUID(),
        type: "security",
        title: "Strengthen Security Measures",
        description: `${criticalViolations} critical and ${highViolations} high severity violations need attention.`,
        impact: "high",
        effort: "medium",
        priority: 95,
        actions: [
          "Review and address all critical violations immediately",
          "Implement stricter access controls",
          "Enable additional monitoring for sensitive operations",
          "Conduct security awareness training",
        ],
        metrics: { criticalViolations, highViolations },
      });
    }

    // Resource optimization
    const atividadesPorFuncionario: Record<string, number> = {};
    activities.forEach((a) => {
      if (typeof a.employee_name !== "string") return;
      atividadesPorFuncionario[a.employee_name] =
        (atividadesPorFuncionario[a.employee_name] ?? 0) + 1;
    });
    const employeesWithLowActivity = employees.filter(
      (e) => (atividadesPorFuncionario[e.name] ?? 0) < LIMIAR_ATIVIDADE_MINIMA
    ).length;

    const cobertura = coberturaInsuficiente(
      employees.length,
      employeesWithLowActivity,
      activities.length
    );

    if (cobertura.sugerir) {
      recommendations.push({
        id: crypto.randomUUID(),
        type: "resource",
        title: "Optimize Monitoring Coverage",
        description: `${employeesWithLowActivity} employees have minimal monitored activity. Verify agent status.`,
        impact: "medium",
        effort: "low",
        priority: 70,
        actions: [
          "Verify agent installation on affected devices",
          "Check network connectivity issues",
          "Review employee work patterns",
          "Update monitoring policies if needed",
        ],
        metrics: { lowActivityCount: employeesWithLowActivity, totalEmployees: employees.length },
      });
    }

    // Sort by priority, respeita o contexto pedido e limita
    const sortedRecommendations = ordenarPorPrioridade(
      filtraPorContexto(recommendations, context)
    ).slice(0, limit);

    return new Response(
      JSON.stringify({
        recommendations: sortedRecommendations,
        metadata: {
          context,
          contextMatched: sortedRecommendations.length,
          generatedAt: new Date().toISOString(),
          dataAnalyzed: {
            activities: activities.length,
            violations: violations.length,
            employees: employees.length,
          },
        },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
