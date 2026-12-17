import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { callerCompanyScope, withCompanyScope } from "../_shared/auth.ts";
import { normalizarHorizonte, normalizarMetricas, prever, serieDiaria } from "./forecastRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface KeystrokeRow {
  active_time_seconds: number | null;
  idle_time_seconds: number | null;
  recorded_at: string | null;
  created_at: string | null;
}

interface ViolationRow {
  created_at: string;
  severity: string | null;
}

interface TrendForecast {
  metric: string;
  currentValue: number;
  predictedValue: number;
  trend: "increasing" | "decreasing" | "stable";
  confidence: number;
  timeframe: string;
  dataPoints: { date: string; value: number }[];
}

const DIAS_HISTORICO = 30;

/**
 * Serie de produtividade: media dos scores do dia. `diasComDado` alimenta a
 * confianca — dia sem medicao nao e dia de produtividade zero.
 */
function serieDeProdutividade(dailyScores: Record<string, { sum: number; count: number }>): {
  dataPoints: { date: string; value: number }[];
  diasComDado: number;
} {
  const dataPoints = Object.entries(dailyScores)
    .filter(([, { count }]) => count > 0)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, { sum, count }]) => ({ date, value: Math.round(sum / count) }));
  return { dataPoints, diasComDado: dataPoints.length };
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
    const metrics = normalizarMetricas(pedido.metrics);
    const forecastDays = normalizarHorizonte(pedido.forecastDays);
    const forecasts: TrendForecast[] = [];

    // Get historical data (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - DIAS_HISTORICO * 24 * 60 * 60 * 1000).toISOString();

    if (metrics.includes("activity")) {
      const { data: activitiesRaw } = await withCompanyScope(
        supabase
          .from("keystroke_logs")
          .select("recorded_at, created_at")
          .gte("recorded_at", thirtyDaysAgo),
        scope
      );
      const activities = (activitiesRaw ?? []) as KeystrokeRow[];

      // Group by day
      const dailyCounts: Record<string, number> = {};
      activities.forEach((a) => {
        const ts = a.recorded_at ?? a.created_at;
        if (!ts) return;
        const date = ts.split("T")[0];
        dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      });

      const dataPoints = serieDiaria(dailyCounts, DIAS_HISTORICO);
      const previsao = prever(dataPoints, DIAS_HISTORICO, {
        horizonte: forecastDays,
        minimo: 1,
        teto: Number.MAX_SAFE_INTEGER,
        tetoConfianca: 0.9,
      });

      if (previsao) {
        forecasts.push({
          metric: "activity_count",
          currentValue: dataPoints[dataPoints.length - 1].value,
          predictedValue: previsao.previsao,
          trend: previsao.tendencia,
          confidence: previsao.confianca,
          timeframe: `${forecastDays} days`,
          dataPoints: dataPoints.slice(-14),
        });
      }
    }

    if (metrics.includes("violations")) {
      const { data: violationsRaw } = await withCompanyScope(
        supabase
          .from("security_violations")
          .select("created_at, severity")
          .gte("created_at", thirtyDaysAgo),
        scope
      );
      const violations = (violationsRaw ?? []) as ViolationRow[];

      const dailyCounts: Record<string, number> = {};
      violations.forEach((v) => {
        const date = v.created_at.split("T")[0];
        dailyCounts[date] = (dailyCounts[date] || 0) + 1;
      });

      const dataPoints = serieDiaria(dailyCounts, DIAS_HISTORICO);
      const previsao = prever(dataPoints, DIAS_HISTORICO, {
        horizonte: forecastDays,
        minimo: 0.5,
        teto: Number.MAX_SAFE_INTEGER,
        tetoConfianca: 0.85,
      });

      if (previsao) {
        forecasts.push({
          metric: "violation_count",
          currentValue: dataPoints[dataPoints.length - 1].value,
          predictedValue: previsao.previsao,
          trend: previsao.tendencia,
          confidence: previsao.confianca,
          timeframe: `${forecastDays} days`,
          dataPoints: dataPoints.slice(-14),
        });
      }
    }

    if (metrics.includes("productivity")) {
      const { data: activitiesRaw } = await withCompanyScope(
        supabase
          .from("keystroke_logs")
          .select("recorded_at, created_at, active_time_seconds, idle_time_seconds")
          .gte("recorded_at", thirtyDaysAgo)
          .not("active_time_seconds", "is", null),
        scope
      );
      const activities = (activitiesRaw ?? []) as KeystrokeRow[];

      const dailyScores: Record<string, { sum: number; count: number }> = {};
      activities.forEach((a) => {
        const ts = a.recorded_at ?? a.created_at;
        if (!ts) return;
        const date = ts.split("T")[0];
        const active = Number(a.active_time_seconds ?? 0);
        const idle = Number(a.idle_time_seconds ?? 0);
        if (!Number.isFinite(active) || !Number.isFinite(idle)) return;
        if (active + idle === 0) return;
        if (!dailyScores[date]) dailyScores[date] = { sum: 0, count: 0 };
        dailyScores[date].sum += (Math.max(0, active) / (active + idle)) * 100;
        dailyScores[date].count++;
      });

      const { dataPoints, diasComDado } = serieDeProdutividade(dailyScores);
      const previsao = prever(dataPoints, diasComDado, {
        horizonte: forecastDays,
        minimo: 0.5,
        teto: 100,
        tetoConfianca: 0.8,
      });

      if (previsao) {
        forecasts.push({
          metric: "productivity_score",
          currentValue: dataPoints[dataPoints.length - 1].value,
          predictedValue: previsao.previsao,
          trend: previsao.tendencia,
          confidence: previsao.confianca,
          timeframe: `${forecastDays} days`,
          dataPoints: dataPoints.slice(-14),
        });
      }
    }

    return new Response(
      JSON.stringify({
        forecasts,
        metadata: {
          forecastDays,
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
