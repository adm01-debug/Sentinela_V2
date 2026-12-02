import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Logger } from "../_shared/logger.ts";
import { requireCronOrServiceRole } from "../_shared/auth.ts";
import {
  BEHAVIORAL_FEATURES,
  computeStats,
  dailyFeatureSeries,
} from "../_shared/behavioralFeatures.ts";

/**
 * Constroi o baseline comportamental de cada funcionario ativo — a tabela
 * `behavioral_baselines` que o `risk-score-calculator` le.
 *
 * Por que voltou ao repo: esta funcao foi removida na #305 por nao ter chamador
 * no repositorio. Ela nao tinha chamador porque faltava o cron, e sem ela a
 * cadeia UEBA inteira ficava inerte: `risk-score-calculator` faz
 * `if (baselines.length === 0 ...) return null` (index.ts:141), entao nenhum
 * `user_risk_scores` era gravado, nenhum alerta >2 sigma disparava e o
 * mapeamento MITRE nunca recebia incidente. As telas `/admin/ueba`,
 * `/admin/ueba/settings`, `/admin/ueba/:employeeId` e `/admin/mitre` existiam
 * mostrando tabela vazia. O cron entra junto nesta mudanca.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const BASELINE_DAYS = 30;
/** Menos de 7 dias observados nao sustenta desvio padrao: marca insufficient_data. */
const MIN_SAMPLES = 7;
const ROW_LIMIT = 10000;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  const logger = new Logger("behavioral-baseline-builder");
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    await requireCronOrServiceRole(req, "behavioral-baseline-builder");
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const startedAt = Date.now();

  try {
    const since = new Date(Date.now() - BASELINE_DAYS * 24 * 60 * 60 * 1000).toISOString();

    const { data: employees, error: empErr } = await supabase
      .from("employees")
      .select("id, name, company_id, status")
      .eq("status", "active");

    if (empErr) throw empErr;

    let processed = 0;
    let skipped = 0;
    const failures: string[] = [];
    const computedAt = new Date().toISOString();

    for (const emp of (employees ?? []) as Array<{
      id: string;
      name: string;
      company_id: string | null;
    }>) {
      if (!emp.name) {
        skipped++;
        continue;
      }

      // As quatro fontes sao ligadas ao funcionario por `employee_name`: nenhuma
      // destas tabelas tem `employee_id` (conferido em
      // src/integrations/supabase/types.ts).
      const [keysRes, clicksRes, dlpRes, shotsRes] = await Promise.all([
        supabase
          .from("keystroke_logs")
          .select("recorded_at, keystrokes_count")
          .eq("employee_name", emp.name)
          .gte("recorded_at", since)
          .limit(ROW_LIMIT),
        supabase
          .from("click_logs")
          .select("recorded_at, app_name")
          .eq("employee_name", emp.name)
          .gte("recorded_at", since)
          .limit(ROW_LIMIT),
        supabase
          .from("dlp_incidents")
          .select("detected_at")
          .eq("employee_name", emp.name)
          .gte("detected_at", since)
          .limit(ROW_LIMIT),
        supabase
          .from("security_violations")
          .select("created_at")
          .eq("employee_name", emp.name)
          .not("screenshot_url", "is", null)
          .gte("created_at", since)
          .limit(ROW_LIMIT),
      ]);

      const series = dailyFeatureSeries({
        keystrokes: (keysRes.data ?? []) as Array<{
          recorded_at: string;
          keystrokes_count: number | null;
        }>,
        clicks: (clicksRes.data ?? []) as Array<{ recorded_at: string; app_name: string | null }>,
        dlpIncidents: ((dlpRes.data ?? []) as Array<{ detected_at: string }>).map((r) => ({
          at: r.detected_at,
        })),
        screenshotViolations: ((shotsRes.data ?? []) as Array<{ created_at: string }>).map((r) => ({
          at: r.created_at,
        })),
      });

      const baselines = BEHAVIORAL_FEATURES.map((feature) => {
        const values = series[feature];
        const stats = computeStats(values);
        return {
          employee_id: emp.id,
          company_id: emp.company_id,
          feature_name: feature,
          mean: stats.mean,
          std_dev: stats.std_dev,
          min_value: stats.min,
          max_value: stats.max,
          p25: stats.p25,
          p50: stats.p50,
          p75: stats.p75,
          sample_size: values.length,
          period_days: BASELINE_DAYS,
          insufficient_data: values.length < MIN_SAMPLES,
          computed_at: computedAt,
        };
      });

      // Funcionario sem nenhuma feature com amostra suficiente nao recebe linha:
      // baseline vazio faz o calculador devolver null, que e o comportamento
      // correto (nao da para medir anomalia sem historico).
      if (baselines.every((b) => b.insufficient_data)) {
        skipped++;
        continue;
      }

      const { error: upErr } = await supabase
        .from("behavioral_baselines")
        .upsert(baselines, { onConflict: "employee_id,feature_name" });

      if (upErr) {
        failures.push(`${emp.id}: ${upErr.message}`);
      } else {
        processed++;
      }
    }

    const result = {
      success: true,
      processed,
      skipped,
      total: employees?.length ?? 0,
      features: BEHAVIORAL_FEATURES.length,
      period_days: BASELINE_DAYS,
      failed: failures.length,
      duration_ms: Date.now() - startedAt,
    };
    await logger.log(supabase, {
      status: 200,
      method: req.method,
      payload_summary: result,
      error_message: failures.length > 0 ? failures.slice(0, 5).join("; ") : undefined,
    });
    return json(result);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    await logger.log(supabase, { status: 500, method: req.method, error_message: msg });
    return json({ error: msg, duration_ms: Date.now() - startedAt }, 500);
  }
});
