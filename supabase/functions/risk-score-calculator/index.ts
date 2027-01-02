import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { HalfSpaceTrees, normalize, zScore } from "../_shared/halfSpaceTrees.ts";
import { callerCompanyId, requireUserOrServiceRole } from "../_shared/auth.ts";
import {
  effectiveStdDev,
  featureValue,
  utcDayWindow,
  windowMetrics,
  type WindowMetrics,
} from "../_shared/behavioralFeatures.ts";
import {
  avisoDeRisco,
  deveAlertar,
  levelFromScore,
  pontuacaoAnterior,
  sombraDaLoja,
} from "./riskRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const HST_TREES = 50;
const HST_DEPTH = 8;

interface Baseline {
  feature_name: string;
  mean: number;
  std_dev: number;
  insufficient_data: boolean;
}

interface RiskFactor {
  name: string;
  weight: number;
  enabled: boolean;
}

interface FactorContribution {
  name: string;
  z_score: number;
  weight: number;
  contribution: number;
  current: number;
  baseline_mean: number;
}

const FEATURE_TO_FACTOR: Record<string, string> = {
  daily_keystrokes: "volume_anomaly",
  daily_clicks: "volume_anomaly",
  daily_apps_used: "app_diversity",
  work_hours_start: "schedule_deviation",
  work_hours_end: "schedule_deviation",
  weekend_activity_ratio: "weekend_activity",
  night_activity_ratio: "off_hours_activity",
  clipboard_dlp_matches_per_day: "dlp_matches",
  screenshot_violations_per_day: "screenshot_violations",
};

const FACTOR_TO_MITRE: Record<string, string[]> = {
  dlp_matches: ["T1567", "T1530"],
  off_hours_activity: ["T1078"],
  weekend_activity: ["T1078"],
  screenshot_violations: ["T1119"],
  volume_anomaly: ["T1071"],
};

/**
 * Metricas da janela atual, na MESMA unidade do baseline: media por dia, em
 * dias UTC COMPLETOS, com "sem dado" distinto de zero.
 *
 * Tres defeitos corrigidos aqui, todos levando funcionario normal a `critical`:
 *
 * 1. a funcao devolvia o TOTAL da janela e comparava com a media diaria do
 *    baseline — para period "7d" (168h) inflava toda contagem em ~7x;
 * 2. a janela era rolante (`agora - 24h`) contra baseline por dia UTC: toda
 *    janela que atravessa a meia-noite UTC parte em 2 baldes parciais e a
 *    media divide a atividade de um dia por 2. Com o Brasil em UTC-3, o
 *    horario comercial cai sempre nessa faixa. Agora a janela e de dias UTC
 *    inteiros (`utcDayWindow`), e o dia corrente, parcial, fica fora;
 * 3. janela sem coleta entrava como zero. Para `work_hours_start`/`_end` isso
 *    significa "jornada da meia-noite a meia-noite" e dava z ~ -26.
 */
/**
 * Filtro de empresa nas leituras de telemetria.
 *
 * `employee_name` NAO e unico entre empresas: o backfill de `company_id` da
 * migration 20261202100000 deixa o homonimo em NULL exatamente porque nao da
 * para decidir de quem a linha e. Este client e `service_role` e ignora RLS,
 * entao sem este filtro a digitacao, os cliques, os incidentes de DLP e as
 * capturas de um Joao da empresa A entravam no score do Joao da empresa B — e o
 * score errado dispara alerta de seguranca para o gestor errado.
 *
 * `null` (chamador `service_role`/cron, ou funcionario sem empresa) mantem o
 * comportamento antigo: nao ha empresa pela qual escopar.
 */
function porEmpresa<T>(query: T, companyId: string | null): T {
  if (!companyId) return query;
  return (query as unknown as { eq: (coluna: string, valor: string) => T }).eq(
    "company_id",
    companyId
  );
}

async function computeCurrentMetrics(
  supabase: SupabaseClient,
  employeeName: string,
  companyId: string | null,
  days: number,
  now: Date
): Promise<WindowMetrics> {
  const { since, until } = utcDayWindow(now, days);

  const [keysRes, clicksRes, dlpRes, shotsRes] = await Promise.all([
    porEmpresa(
      supabase
        .from("keystroke_logs")
        .select("recorded_at, keystrokes_count")
        .eq("employee_name", employeeName)
        .gte("recorded_at", since)
        .lt("recorded_at", until)
        .limit(5000),
      companyId
    ),
    porEmpresa(
      supabase
        .from("click_logs")
        .select("recorded_at, app_name")
        .eq("employee_name", employeeName)
        .gte("recorded_at", since)
        .lt("recorded_at", until)
        .limit(5000),
      companyId
    ),
    porEmpresa(
      supabase
        .from("dlp_incidents")
        .select("detected_at")
        .eq("employee_name", employeeName)
        .gte("detected_at", since)
        .lt("detected_at", until)
        .limit(5000),
      companyId
    ),
    porEmpresa(
      supabase
        .from("security_violations")
        .select("created_at")
        .eq("employee_name", employeeName)
        .not("screenshot_url", "is", null)
        .gte("created_at", since)
        .lt("created_at", until)
        .limit(5000),
      companyId
    ),
  ]);

  return windowMetrics({
    keystrokes:
      (keysRes.data as Array<{ recorded_at: string; keystrokes_count: number | null }> | null) ??
      [],
    clicks:
      (clicksRes.data as Array<{ recorded_at: string; app_name: string | null }> | null) ?? [],
    dlpIncidents: ((dlpRes.data as Array<{ detected_at: string }> | null) ?? []).map((r) => ({
      at: r.detected_at,
    })),
    screenshotViolations: ((shotsRes.data as Array<{ created_at: string }> | null) ?? []).map(
      (r) => ({
        at: r.created_at,
      })
    ),
  });
}

async function processEmployee(
  supabase: SupabaseClient,
  employee: { id: string; name: string; company_id: string | null },
  factors: RiskFactor[],
  period: string,
  shadowMode: boolean
): Promise<{ score: number; level: string; alerted: boolean } | null> {
  const days = period === "7d" ? 7 : 1;

  const { data: baselineRows } = await supabase
    .from("behavioral_baselines")
    .select("feature_name, mean, std_dev, insufficient_data")
    .eq("employee_id", employee.id);

  const baselines: Baseline[] = (baselineRows as Baseline[]) || [];
  if (baselines.length === 0 || baselines.every((b) => b.insufficient_data)) return null;

  const metrics = await computeCurrentMetrics(
    supabase,
    employee.name,
    employee.company_id,
    days,
    new Date()
  );
  // Sem nenhum dia observado na janela nao existe comparacao possivel: antes,
  // folga/feriado/agente desligado virava zero em toda feature e o funcionario
  // ausente saia como `critical` com alerta disparado. O builder do baseline ja
  // tem a guarda simetrica (behavioral-baseline-builder/index.ts:155).
  if (metrics.observedDays === 0) return null;
  const current = metrics.features;

  const featureNames = baselines.map((b) => b.feature_name);
  const trainVectors: number[][] = [];
  // Synthetic training points around baseline mean ± std_dev (since real history sampling here is too costly)
  for (let i = 0; i < 100; i++) {
    const v = baselines.map((b) => {
      const sd = effectiveStdDev(b.feature_name, b.std_dev);
      return normalize(b.mean + (Math.random() - 0.5) * sd * 2, b.mean, sd);
    });
    trainVectors.push(v);
  }

  const hst = new HalfSpaceTrees(featureNames.length, { numTrees: HST_TREES, maxDepth: HST_DEPTH });
  hst.fit(trainVectors);

  // Feature sem dia observado entra como a propria media do baseline: neutro
  // no vetor, em vez de zero, que o HST leria como desvio maximo.
  const currentVec = baselines.map((b) =>
    normalize(
      featureValue(current, b.feature_name) ?? b.mean,
      b.mean,
      effectiveStdDev(b.feature_name, b.std_dev)
    )
  );
  const hstScore = hst.score(currentVec);

  const factorMap = new Map(factors.map((f) => [f.name, f]));
  const contributions: FactorContribution[] = [];
  let maxAbsZ = 0;
  const detectedMitre = new Set<string>();

  for (const b of baselines) {
    if (b.insufficient_data) continue;
    const cur = featureValue(current, b.feature_name);
    // `null` = feature sem dia observado. Nao da para dizer que desviou.
    if (cur === null || cur === undefined) continue;
    const z = zScore(cur, b.mean, effectiveStdDev(b.feature_name, b.std_dev));
    if (Math.abs(z) > maxAbsZ) maxAbsZ = Math.abs(z);

    const factorName = FEATURE_TO_FACTOR[b.feature_name];
    const factor = factorName ? factorMap.get(factorName) : undefined;
    if (factor && factor.enabled && Math.abs(z) > 1.5) {
      const contribution = Math.min(100, Math.abs(z) * factor.weight * 10);
      contributions.push({
        name: factor.name,
        z_score: Number(z.toFixed(2)),
        weight: factor.weight,
        contribution: Number(contribution.toFixed(2)),
        current: cur,
        baseline_mean: Number(b.mean.toFixed(2)),
      });
      const mitre = FACTOR_TO_MITRE[factor.name] || [];
      for (const t of mitre) detectedMitre.add(t);
    }
  }

  const zNorm = Math.min(1, maxAbsZ / 4);
  const finalScore = Math.round((0.6 * hstScore + 0.4 * zNorm) * 100);
  const level = levelFromScore(finalScore);

  // Check delta vs previous score
  const { data: prev } = await supabase
    .from("user_risk_scores")
    .select("score")
    .eq("employee_id", employee.id)
    .order("calculated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // `undefined` = estreia: a primeira pontuacao nao tem com o que comparar.
  const prevScore = pontuacaoAnterior(prev as { score?: number | string | null } | null);
  const delta = prevScore === undefined ? 0 : Math.abs(finalScore - prevScore);
  const shouldAlert = deveAlertar({
    shadowMode,
    delta,
    score: finalScore,
    previousScore: prevScore,
  });

  await supabase.from("user_risk_scores").insert({
    employee_id: employee.id,
    company_id: employee.company_id,
    score: finalScore,
    level,
    hst_score: Number(hstScore.toFixed(4)),
    z_score_max: Number(maxAbsZ.toFixed(2)),
    factors: contributions,
    mitre_techniques: Array.from(detectedMitre),
    period,
    shadow_mode: shadowMode,
    alert_triggered: shouldAlert,
    calculated_at: new Date().toISOString(),
  });

  if (shouldAlert) {
    const aviso = avisoDeRisco({
      nome: employee.name,
      companyId: employee.company_id,
      score: finalScore,
      level,
      delta,
      fatores: contributions.map((c) => ({ nome: c.name, z: c.z_score })),
      mitre: Array.from(detectedMitre),
    });
    // `invoke` com 4xx/5xx do destino NAO lanca: devolve `{ error }`. O try/catch
    // abaixo so cobria falha de rede, entao a recusa do schema em
    // process-violation-alert (campo que falta ou com tipo errado) virava
    // silencio -- `user_risk_scores.alert_triggered` ficava true e nenhum
    // gestor era notificado.
    if (!aviso) {
      console.error("alert dispatch skipped: employee_name vazio");
    } else {
      const { error: envioErro } = await supabase.functions.invoke("process-violation-alert", {
        body: aviso,
      });
      if (envioErro) {
        console.error("alert dispatch failed:", envioErro.message);
      }
    }
  }

  return { score: finalScore, level, alerted: shouldAlert };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // verify_jwt = true aceita a chave publicavel no gateway; o gate real
    // acontece aqui (ver _shared/auth.ts).
    let auth: { user: { id: string } | null; isServiceRole: boolean };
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

    // Empresa do chamador; `null` para `service_role`/cron, que varre todas de
    // proposito. O resultado de requireUserOrServiceRole era descartado, e como
    // este client e service_role (ignora RLS), um admin autenticado de qualquer
    // empresa recalculava o score de TODAS: gravava linha em `user_risk_scores`
    // de outra empresa e disparava alerta de seguranca para o gestor dela.
    const escopoEmpresa = await callerCompanyId(supabase, auth);

    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const { employeeId, period = "24h" } = body;

    // Modo de Calibracao lido de `app_config.features.ueba_shadow` da empresa
    // de cada funcionario (sem registro = ligado). O corpo do pedido nao manda
    // mais nisso: a tela salva a escolha no banco, nao no estado do browser.
    const featuresPorEmpresa = new Map<string, Record<string, unknown> | null>();
    const featuresDaEmpresa = async (companyId: string | null) => {
      const chave = companyId ?? "";
      if (featuresPorEmpresa.has(chave)) return featuresPorEmpresa.get(chave) ?? null;
      let features: Record<string, unknown> | null = null;
      if (companyId) {
        const { data } = await supabase
          .from("app_config")
          .select("features")
          .eq("company_id", companyId)
          .maybeSingle();
        features =
          (data as unknown as { features?: Record<string, unknown> | null } | null)?.features ??
          null;
      }
      featuresPorEmpresa.set(chave, features);
      return features;
    };

    const { data: factors } = await supabase
      .from("risk_score_factors")
      .select("name, weight, enabled");

    const factorList = (factors as RiskFactor[]) || [];

    let employees: Array<{ id: string; name: string; company_id: string | null }>;
    if (employeeId) {
      const { data } = await supabase
        .from("employees")
        .select("id, name, company_id")
        .eq("id", employeeId)
        .maybeSingle();
      if (!data) {
        return new Response(JSON.stringify({ error: "Employee not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const alvo = data as { id: string; name: string; company_id: string | null };
      if (escopoEmpresa && alvo.company_id !== escopoEmpresa) {
        return new Response(JSON.stringify({ error: "Funcionario de outra empresa" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      employees = [alvo];
    } else {
      let listaQuery = supabase
        .from("employees")
        .select("id, name, company_id")
        .eq("status", "active")
        .limit(100);
      if (escopoEmpresa) listaQuery = listaQuery.eq("company_id", escopoEmpresa);
      const { data } = await listaQuery;
      employees = (data as Array<{ id: string; name: string; company_id: string | null }>) || [];
    }

    const results = [];
    let alertsTriggered = 0;
    const startedAt = Date.now();

    let algumForaDaCalibracao = false;
    for (const emp of employees) {
      const shadowMode = sombraDaLoja(await featuresDaEmpresa(emp.company_id));
      if (!shadowMode) algumForaDaCalibracao = true;
      const r = await processEmployee(supabase, emp, factorList, period, shadowMode);
      if (r) {
        results.push({ employee_id: emp.id, ...r });
        if (r.alerted) alertsTriggered++;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        processed: results.length,
        skipped: employees.length - results.length,
        alerts_triggered: alertsTriggered,
        // Com empresas mistas (service_role/cron varre todas), `shadow_mode`
        // so e true quando nenhuma empresa da rodada esta fora da calibracao.
        shadow_mode: employees.length === 0 ? true : !algumForaDaCalibracao,
        duration_ms: Date.now() - startedAt,
        results: employeeId ? results : undefined,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    console.error("risk-score-calculator error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
