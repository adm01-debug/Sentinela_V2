import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Logger } from "../_shared/logger.ts";
import { requireCronOrServiceRole } from "../_shared/auth.ts";
import {
  BEHAVIORAL_FEATURES,
  computeStats,
  dailyFeatureSeries,
} from "../_shared/behavioralFeatures.ts";
import {
  faixasDePagina,
  featuresGravaveis,
  filtrarPorNome,
  nomeUtilizavel,
  padraoDeBusca,
  resumoDaExecucao,
} from "./baselineRules.ts";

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
 *
 * Correcoes desta versao (ver `baselineRules.ts` para o detalhe): o vinculo
 * com as fontes de log deixa de ser igualdade exata de string, cada consulta
 * passa a respeitar a empresa do colaborador, erro de consulta nao vira mais
 * "sem dado", `insufficient_data` nao sobrescreve baseline valido e a listagem
 * de colaboradores deixa de ser cortada em 1000 linhas pelo PostgREST.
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

type Colaborador = { id: string; name: string; company_id: string | null };

type Cliente = SupabaseClient;

interface ConsultaFonte {
  tabela: "keystroke_logs" | "click_logs" | "dlp_incidents" | "security_violations";
  colunas: string;
  colunaDeTempo: string;
  /** Filtros extras da fonte (ex.: so violacao com screenshot). */
  refinar?: "so_com_screenshot";
}

/**
 * Le uma fonte por nome e devolve so as linhas do colaborador.
 *
 * Lanca erro em vez de devolver vazio: a versao anterior descartava o `error`
 * e a serie virava "sem atividade", que e o oposto de "nao consegui ler".
 */
async function lerFonte(
  supabase: Cliente,
  fonte: ConsultaFonte,
  emp: Colaborador,
  since: string,
  padrao: string
): Promise<Record<string, unknown>[]> {
  let q = supabase
    .from(fonte.tabela)
    .select(fonte.colunas)
    .ilike("employee_name", padrao)
    .gte(fonte.colunaDeTempo, since);
  // Sem o escopo por empresa, dois "Maria Silva" de empresas diferentes
  // somam atividade e o baseline de uma mede o teclado da outra.
  if (emp.company_id) q = q.eq("company_id", emp.company_id);
  if (fonte.refinar === "so_com_screenshot") q = q.not("screenshot_url", "is", null);
  const { data, error } = await q.limit(ROW_LIMIT);
  if (error) throw new Error(`${fonte.tabela}: ${error.message}`);
  return filtrarPorNome((data ?? []) as unknown as Record<string, unknown>[], emp.name);
}

/** Todos os colaboradores ativos, paginando porque o PostgREST corta em 1000. */
async function listarColaboradores(supabase: Cliente): Promise<Colaborador[]> {
  const todos: Colaborador[] = [];
  for (const [inicio, fim] of faixasDePagina()) {
    const { data, error } = await supabase
      .from("employees")
      .select("id, name, company_id, status")
      .eq("status", "active")
      .order("id")
      .range(inicio, fim);
    if (error) throw error;
    const lote = (data ?? []) as Colaborador[];
    todos.push(...lote);
    if (lote.length < fim - inicio + 1) break;
  }
  return todos;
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
    const employees = await listarColaboradores(supabase);

    let processed = 0;
    let skipped = 0;
    const failures: string[] = [];
    let featuresGravadas = 0;
    const computedAt = new Date().toISOString();

    const fontes: ConsultaFonte[] = [
      {
        tabela: "keystroke_logs",
        colunas: "employee_name, recorded_at, keystrokes_count",
        colunaDeTempo: "recorded_at",
      },
      {
        tabela: "click_logs",
        colunas: "employee_name, recorded_at, app_name",
        colunaDeTempo: "recorded_at",
      },
      {
        tabela: "dlp_incidents",
        colunas: "employee_name, detected_at",
        colunaDeTempo: "detected_at",
      },
      {
        tabela: "security_violations",
        colunas: "employee_name, created_at",
        colunaDeTempo: "created_at",
        refinar: "so_com_screenshot" as const,
      },
    ];

    for (const emp of employees) {
      if (!nomeUtilizavel(emp.name)) {
        skipped++;
        continue;
      }
      const padrao = padraoDeBusca(emp.name);
      if (!padrao) {
        skipped++;
        continue;
      }

      let keys: Record<string, unknown>[];
      let clicks: Record<string, unknown>[];
      let dlp: Record<string, unknown>[];
      let shots: Record<string, unknown>[];
      try {
        [keys, clicks, dlp, shots] = await Promise.all(
          fontes.map((f) => lerFonte(supabase, f, emp, since, padrao))
        );
      } catch (e: unknown) {
        // Fonte ilegivel nao pode virar "sem atividade": pular o colaborador
        // preserva o baseline anterior em vez de gravar insufficient_data.
        failures.push(`${emp.id}: ${e instanceof Error ? e.message : "erro"}`);
        skipped++;
        continue;
      }

      const series = dailyFeatureSeries({
        keystrokes: keys as Array<{ recorded_at: string; keystrokes_count: number | null }>,
        clicks: clicks as Array<{ recorded_at: string; app_name: string | null }>,
        dlpIncidents: (dlp as Array<{ detected_at: string }>).map((r) => ({ at: r.detected_at })),
        screenshotViolations: (shots as Array<{ created_at: string }>).map((r) => ({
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

      // Antes: `baselines.every(insufficient_data)` pulava o colaborador
      // inteiro, e quem tinha teclado e nao tinha clique perdia a feature que
      // dava para calcular. Agora grava so o que tem amostra; sem nenhuma,
      // pula (baseline vazio faz o calculador devolver null, que e o correto).
      const gravaveis = featuresGravaveis(baselines);
      if (gravaveis.length === 0) {
        skipped++;
        continue;
      }

      const { error: upErr } = await supabase
        .from("behavioral_baselines")
        .upsert(gravaveis, { onConflict: "employee_id,feature_name" });

      if (upErr) {
        failures.push(`${emp.id}: ${upErr.message}`);
      } else {
        processed++;
        featuresGravadas += gravaveis.length;
      }
    }

    const result = {
      ...resumoDaExecucao(
        { processed, skipped, total: employees.length, failed: failures.length },
        featuresGravadas,
        BASELINE_DAYS
      ),
      duration_ms: Date.now() - startedAt,
    };
    await logger.log(supabase, {
      status: result.success ? 200 : 207,
      method: req.method,
      payload_summary: result,
      error_message: failures.length > 0 ? failures.slice(0, 5).join("; ") : undefined,
    });
    return json(result, result.success ? 200 : 207);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    await logger.log(supabase, { status: 500, method: req.method, error_message: msg });
    return json({ error: msg, duration_ms: Date.now() - startedAt }, 500);
  }
});
