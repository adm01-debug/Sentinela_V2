import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Logger } from "../_shared/logger.ts";
import { requireCronOrServiceRole } from "../_shared/auth.ts";
import {
  ENFORCED_TYPES,
  orderPlan,
  planPurges,
  type PlannedPurge,
  type RetentionPolicyRow,
} from "../_shared/retention.ts";

/**
 * Aplica as politicas de `data_retention_policies` que nenhum job aplicava.
 *
 * Antes desta funcao, dos seis `data_type` aceitos pela tabela apenas dois
 * tinham efeito: `recordings` (via `upload-recording-chunk`, que grava
 * `expires_at`) e `file_transfers` (via `expire-recordings`). Os outros quatro
 * ficavam guardados sem job — `screen_captures`, `keystroke_logs`, `activities`
 * e `security_violations` cresciam sem limite, e a politica que o admin
 * cadastrava em /admin/retention nao descartava nada. A propria UI admitia isso
 * em `src/hooks/useRetentionPoliciesPage.ts:14-16`.
 *
 * Principio: **sem politica ativa, nada e apagado**. Nao existe padrao embutido
 * aqui. Dado apagado nao volta, entao a ausencia de configuracao tem de
 * significar "nao apague".
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

/** Teto por entrada do plano, para uma execucao nao estourar o tempo da edge. */
const MAX_ROWS_PER_TARGET = 5000;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  const logger = new Logger("data-retention-enforcer");
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    await requireCronOrServiceRole(req, "data-retention-enforcer");
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  const startedAt = Date.now();
  // `dry_run: true` devolve o plano sem apagar nada. E o caminho para o dono
  // conferir o efeito antes de ligar uma politica nova.
  let dryRun = false;
  try {
    const body = await req.json();
    dryRun = body?.dry_run === true;
  } catch {
    dryRun = false;
  }

  try {
    const { data: policies, error: polErr } = await supabase
      .from("data_retention_policies")
      .select("company_id, data_type, retention_days, is_active");

    if (polErr) throw polErr;

    const { planned, skipped } = planPurges((policies ?? []) as RetentionPolicyRow[], startedAt);
    const plan = orderPlan(planned);

    const executed: Array<{
      data_type: string;
      table: string;
      company_id: string | null;
      retention_days: number;
      cutoff: string;
      removed: number;
      truncado: boolean;
      error?: string;
    }> = [];

    for (const entry of plan as PlannedPurge[]) {
      if (dryRun) {
        executed.push({
          data_type: entry.dataType,
          table: entry.table,
          company_id: entry.companyId,
          retention_days: entry.retentionDays,
          cutoff: entry.cutoff,
          removed: 0,
          truncado: false,
        });
        continue;
      }

      // Seleciona os ids antes de apagar: `delete().select('id')` sem limite
      // apagaria tudo o que casa de uma vez, e um lote grande estoura o tempo
      // da funcao no meio da transacao.
      let sel = supabase
        .from(entry.table)
        .select("id")
        .lt(entry.timeColumn, entry.cutoff)
        .limit(MAX_ROWS_PER_TARGET);

      if (entry.companyId !== null) {
        sel = sel.eq("company_id", entry.companyId);
      } else if (entry.excludeCompanyIds.length > 0) {
        // A empresa com politica propria nao entra no alcance da global.
        sel = sel.not("company_id", "in", `(${entry.excludeCompanyIds.join(",")})`);
      }

      const { data: alvos, error: selErr } = await sel;
      if (selErr) {
        executed.push({
          data_type: entry.dataType,
          table: entry.table,
          company_id: entry.companyId,
          retention_days: entry.retentionDays,
          cutoff: entry.cutoff,
          removed: 0,
          truncado: false,
          error: selErr.message,
        });
        continue;
      }

      const ids = (alvos ?? []).map((r) => (r as { id: string }).id);
      if (ids.length === 0) {
        executed.push({
          data_type: entry.dataType,
          table: entry.table,
          company_id: entry.companyId,
          retention_days: entry.retentionDays,
          cutoff: entry.cutoff,
          removed: 0,
          truncado: false,
        });
        continue;
      }

      const { error: delErr } = await supabase.from(entry.table).delete().in("id", ids);

      executed.push({
        data_type: entry.dataType,
        table: entry.table,
        company_id: entry.companyId,
        retention_days: entry.retentionDays,
        cutoff: entry.cutoff,
        removed: delErr ? 0 : ids.length,
        // Lote cheio: sobrou registro vencido para a proxima execucao.
        truncado: ids.length === MAX_ROWS_PER_TARGET,
        ...(delErr ? { error: delErr.message } : {}),
      });
    }

    const removidos = executed.reduce((n, e) => n + e.removed, 0);
    const falhas = executed.filter((e) => e.error);
    const truncados = executed.filter((e) => e.truncado);

    const result = {
      success: true,
      dry_run: dryRun,
      tipos_aplicados: ENFORCED_TYPES,
      entradas_no_plano: plan.length,
      removidos,
      falhas: falhas.length,
      truncados: truncados.length,
      detalhe: executed,
      ignorados: skipped,
      duration_ms: Date.now() - startedAt,
    };

    await logger.log(supabase, {
      status: 200,
      method: req.method,
      payload_summary: {
        dry_run: dryRun,
        entradas: plan.length,
        removidos,
        falhas: falhas.length,
        truncados: truncados.length,
      },
      error_message:
        falhas.length > 0
          ? falhas
              .map((f) => `${f.table}: ${f.error}`)
              .slice(0, 3)
              .join("; ")
          : undefined,
    });

    return json(result);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    await logger.log(supabase, { status: 500, method: req.method, error_message: msg });
    return json({ error: msg, duration_ms: Date.now() - startedAt }, 500);
  }
});
