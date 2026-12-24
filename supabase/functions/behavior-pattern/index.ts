import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { callerCompanyId, callerCompanyScope, withCompanyScope } from "../_shared/auth.ts";
import { assessBurnout } from "../_shared/burnout.ts";
import {
  assessAttritionRisk,
  attritionSignalsFromSeries,
  mesesDeCasa,
  type AttritionAssessment,
} from "../_shared/attrition.ts";
import {
  compararSemanas,
  diaDaSemanaLocal,
  diaLocal,
  distribuicaoPorHora,
  faixaHoraria,
  fimDeSemanaPesado,
  inicioDaJanela,
  mediaValida,
  normalizarPeriodo,
  razaoDeProdutividade,
} from "./patternRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface KeystrokeRow {
  app_name: string | null;
  active_time_seconds: number | null;
  idle_time_seconds: number | null;
  recorded_at: string | null;
  created_at: string | null;
}

interface BehaviorPattern {
  id: string;
  type: "routine" | "deviation" | "trend" | "anomaly";
  description: string;
  confidence: number;
  frequency: "daily" | "weekly" | "occasional";
  affectedMetrics: string[];
  recommendations?: string[];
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
    const empresaDoChamador = await callerCompanyId(supabase, auth);

    const corpo = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const employeeNameBody = corpo.employeeName;
    const employeeId = corpo.employeeId;
    // `employeeId` segue aceito como alias: o bundle em cache envia o nome nesse campo.
    const employeeNameBruto = employeeNameBody ?? employeeId;
    const employeeName =
      typeof employeeNameBruto === "string" && employeeNameBruto.length > 0
        ? employeeNameBruto
        : undefined;
    const periodo = normalizarPeriodo(corpo.analysisPeriod);
    const analysisPeriod = periodo.dias;
    const since = inicioDaJanela(analysisPeriod);

    // Risco de saida depende do tempo de casa; sem a ficha do colaborador ele
    // sai so com os sinais de comportamento.
    const admissao = employeeName ? await buscarAdmissao(supabase, employeeName, scope) : null;

    // Fetch activities
    let query = supabase.from("keystroke_logs").select("*").gte("recorded_at", since);
    if (employeeName) query = query.eq("employee_name", employeeName);
    const { data: activitiesRaw } = await withCompanyScope(
      query.order("recorded_at", { ascending: true }),
      scope
    );
    const activities = (activitiesRaw ?? []) as KeystrokeRow[];

    const patterns: BehaviorPattern[] = [];

    if (!activities || activities.length === 0) {
      return new Response(
        JSON.stringify({
          patterns: [],
          burnout: assessBurnout([]),
          attrition: riskFrom(
            assessAttritionRisk({
              productivityFirstHalf: null,
              productivityLastHalf: null,
              productivityDeltaPct: null,
              daysSinceLastActivity: null,
              tenureMonths: mesesDeCasa(admissao),
              longDays: 0,
              weekendDays: 0,
            })
          ),
          message: "No activities found for analysis",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Analyze work hour patterns
    const hourDistribution = distribuicaoPorHora(
      activities.map((a) => a.recorded_at ?? a.created_at)
    );
    const faixa = faixaHoraria(hourDistribution, activities.length);

    if (faixa) {
      patterns.push({
        id: crypto.randomUUID(),
        type: "routine",
        description: `Typical work hours: ${faixa.inicio}:00 to ${faixa.fim}:00`,
        confidence: 0.85,
        frequency: "daily",
        affectedMetrics: ["work_hours", "availability"],
      });
    }

    // Analyze application usage patterns
    const appUsage: Record<string, { count: number; totalTime: number }> = {};
    activities.forEach((a) => {
      const app = a.app_name;
      if (app) {
        if (!appUsage[app]) appUsage[app] = { count: 0, totalTime: 0 };
        appUsage[app].count++;
        appUsage[app].totalTime += Number(a.active_time_seconds ?? 0);
      }
    });

    const topApps = Object.entries(appUsage)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 3);

    if (topApps.length > 0) {
      patterns.push({
        id: crypto.randomUUID(),
        type: "routine",
        description: `Primary tools: ${topApps.map(([app]) => app).join(", ")}`,
        confidence: 0.9,
        frequency: "daily",
        affectedMetrics: ["application_usage", "productivity"],
      });
    }

    // Detect productivity trends
    const dailyProductivity: Record<string, number[]> = {};
    /** Horas ativas por dia, alimentadas pelo mesmo laco (burnout). */
    const dailyActiveSeconds: Record<string, number> = {};
    activities.forEach((a) => {
      const ts = a.recorded_at ?? a.created_at;
      if (!ts) return;
      const active = Number(a.active_time_seconds ?? 0);
      const day = diaLocal(ts);
      if (!day) return;
      if (Number.isFinite(active) && active > 0) {
        dailyActiveSeconds[day] = (dailyActiveSeconds[day] ?? 0) + active;
      }
      const razao = razaoDeProdutividade(a.active_time_seconds, a.idle_time_seconds);
      if (razao !== null) {
        if (!dailyProductivity[day]) dailyProductivity[day] = [];
        dailyProductivity[day].push(razao);
      }
    });

    const dailyAverages = Object.entries(dailyProductivity)
      .map(([day, scores]) => ({
        day,
        avg: mediaValida(scores),
        activeHours: Number(((dailyActiveSeconds[day] ?? 0) / 3600).toFixed(2)),
      }))
      .sort((a, b) => a.day.localeCompare(b.day));

    const semanas = compararSemanas(dailyAverages.map((d) => d.avg));

    if (semanas.confiavel) {
      const trend = semanas.delta;

      if (Math.abs(trend) > 5) {
        patterns.push({
          id: crypto.randomUUID(),
          type: "trend",
          description: `Productivity ${trend > 0 ? "increasing" : "decreasing"} by ${Math.abs(trend).toFixed(1)}% over the period`,
          confidence: 0.75,
          frequency: "weekly",
          affectedMetrics: ["productivity"],
          recommendations:
            trend < 0
              ? [
                  "Review workload distribution",
                  "Check for blocking issues",
                  "Consider schedule optimization",
                ]
              : undefined,
        });
      }
    }

    // Detect unusual patterns (deviations)
    const dayOfWeekActivity: Record<number, number> = {};
    activities.forEach((a) => {
      const ts = a.created_at ?? a.recorded_at;
      if (!ts) return;
      const dow = diaDaSemanaLocal(ts);
      if (dow === null) return;
      dayOfWeekActivity[dow] = (dayOfWeekActivity[dow] ?? 0) + 1;
    });

    const fimDeSemana = fimDeSemanaPesado(dayOfWeekActivity, analysisPeriod);

    if (fimDeSemana.pesado) {
      patterns.push({
        id: crypto.randomUUID(),
        type: "deviation",
        description: "Significant weekend activity detected",
        confidence: 0.8,
        frequency: "weekly",
        affectedMetrics: ["work_life_balance", "overtime"],
        recommendations: [
          "Review weekend work necessity",
          "Monitor for burnout signs",
          "Consider workload redistribution",
        ],
      });
    }

    const burnout = assessBurnout(
      dailyAverages.map((d) => ({
        day: d.day,
        activeHours: d.activeHours,
        productivity: d.avg,
      }))
    );

    const ultimaAtividade = activities.reduce<string | null>((ultimo, a) => {
      const ts = a.recorded_at ?? a.created_at;
      if (!ts) return ultimo;
      return !ultimo || ts > ultimo ? ts : ultimo;
    }, null);

    const { avaliacao: attrition } = attritionSignalsFromSeries({
      productividadePorDia: dailyAverages.map((d) => d.avg),
      longDays: burnout.longDays,
      weekendDays: burnout.weekendDays,
      ultimaAtividade,
      admissao,
    });

    const risk = riskFrom(attrition);
<<<<<<< HEAD
    // Grava sempre que ha colaborador identificado e empresa conhecida: sem
    // historico, a analise de hoje nao conversa com a de ontem. Chamador
    // interno (service_role) nao tem empresa para carimbar o snapshot.
    if (employeeName && empresaDoChamador) {
      await gravarSnapshot(supabase, {
        companyId: empresaDoChamador,
=======
    // Grava sempre que ha colaborador identificado e empresa no escopo: sem
    // historico, a analise de hoje nao conversa com a de ontem.
    if (employeeName && scope) {
      await gravarSnapshot(supabase, {
        companyId: scope.startsWith("company_id.eq.") ? scope.slice("company_id.eq.".length) : null,
>>>>>>> 3af568930 (feat(rh): risco de saida por colaborador no painel de padroes)
        employeeName,
        level: attrition.level,
        score: attrition.score,
        signals: attrition.signals,
        analysisPeriod,
        activitiesAnalyzed: activities.length,
<<<<<<< HEAD
        scope,
=======
>>>>>>> 3af568930 (feat(rh): risco de saida por colaborador no painel de padroes)
      });
    }

    return new Response(
      JSON.stringify({
        patterns,
        burnout,
        attrition: risk,
        metadata: {
          employeeName,
          analysisPeriod,
          analysisPeriodAdjusted: periodo.ajustado,
          activitiesAnalyzed: activities.length,
          generatedAt: new Date().toISOString(),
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

/** Resposta de risco que vai para a tela (espelha o tipo do hook). */
function riskFrom(avaliacao: AttritionAssessment) {
  return {
    level: avaliacao.level,
    score: avaliacao.score,
    signals: avaliacao.signals,
    summary: avaliacao.summary,
  };
}

/** Data de admissao do colaborador, pelo nome. Sem ficha, `null`. */
async function buscarAdmissao(
  supabase: SupabaseClient,
  employeeName: string,
  scope: string | null
): Promise<string | null> {
  const { data } = await withCompanyScope(
    supabase.from("employees").select("hire_date").eq("name", employeeName).limit(1),
    scope
  );
  const linha = (data ?? [])[0] as { hire_date?: string | null } | undefined;
  return linha?.hire_date ?? null;
}

/**
 * Grava a avaliacao em `attrition_risk_snapshots`.
 *
 * Falha de escrita nao pode derrubar a analise: o painel mostra o risco mesmo
<<<<<<< HEAD
 * quando o historico nao foi gravado. As duas consultas passam pelo
 * `withCompanyScope`, como todas as consultas de service_role desta edge.
=======
 * quando o historico nao foi gravado.
>>>>>>> 3af568930 (feat(rh): risco de saida por colaborador no painel de padroes)
 */
async function gravarSnapshot(
  supabase: SupabaseClient,
  input: {
<<<<<<< HEAD
    companyId: string;
=======
    companyId: string | null;
>>>>>>> 3af568930 (feat(rh): risco de saida por colaborador no painel de padroes)
    employeeName: string;
    level: string;
    score: number;
    signals: unknown;
    analysisPeriod: number;
    activitiesAnalyzed: number;
<<<<<<< HEAD
    scope: string | null;
  }
): Promise<void> {
  const { data: funcionario } = await withCompanyScope(
    supabase.from("employees").select("id").eq("name", input.employeeName).limit(1),
    input.scope
  );
  const employeeId = (funcionario ?? [])[0]?.id as string | undefined;
  if (!employeeId) return;

  await withCompanyScope(
    supabase.from("attrition_risk_snapshots").insert({
      company_id: input.companyId,
      employee_id: employeeId,
      employee_name: input.employeeName,
      level: input.level,
      score: input.score,
      signals: input.signals,
      analysis_period_days: input.analysisPeriod,
      activities_analyzed: input.activitiesAnalyzed,
    }),
    input.scope
  );
=======
  }
): Promise<void> {
  if (!input.companyId) return;

  const { data: funcionario } = await supabase
    .from("employees")
    .select("id")
    .eq("name", input.employeeName)
    .limit(1);
  const employeeId = (funcionario ?? [])[0]?.id as string | undefined;
  if (!employeeId) return;

  await supabase.from("attrition_risk_snapshots").insert({
    company_id: input.companyId,
    employee_id: employeeId,
    employee_name: input.employeeName,
    level: input.level,
    score: input.score,
    signals: input.signals,
    analysis_period_days: input.analysisPeriod,
    activities_analyzed: input.activitiesAnalyzed,
  });
>>>>>>> 3af568930 (feat(rh): risco de saida por colaborador no painel de padroes)
}
