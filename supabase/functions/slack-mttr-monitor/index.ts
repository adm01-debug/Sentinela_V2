/**
 * slack-mttr-monitor
 * Verifica a view `slack_webhook_mttr` e dispara alertas proativos quando o
 * MTTR p95 de uma integracao degrada acima dos thresholds.
 *
 * Thresholds:
 *   - warning:  p95 >= 1800s (30min)
 *   - critical: p95 >= 3600s (60min)
 *
 * Deduplicacao: so alerta se ainda nao houve um alerta ENTREGUE para a mesma
 * integracao e severidade nas ultimas 6h (grava em edge_function_logs).
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { requireCronOrServiceRole, requireUserOrServiceRole } from "../_shared/auth.ts";
import {
  camposDoAlerta,
  inicioDaDedupe,
  mensagemDoAlerta,
  nomeDaIntegracao,
  severidadeDoMttr,
  tituloDoAlerta,
} from "./mttrRules.ts";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const inicio = Date.now();

  let interno = false;
  try {
    const ctx = await requireCronOrServiceRole(req, "slack-mttr-monitor", { allowUser: true });
    interno = ctx.cron || ctx.isServiceRole;
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // `allowUser` aceitava qualquer conta logada: um usuario comum podia
  // disparar alerta no Slack de todas as empresas quantas vezes quisesse.
  if (!interno) {
    const auth = await requireUserOrServiceRole(req).catch(() => null);
    const userId = auth?.user?.id;
    if (!userId) return json({ error: "Unauthorized" }, 401);
    const { data: adminRoles, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .in("role", ["admin"])
      .limit(1);
    if (roleError) return json({ error: "Falha ao verificar permissao" }, 500);
    if (!adminRoles || adminRoles.length === 0) {
      return json({ error: "Forbidden: admin role required" }, 403);
    }
  }

  const { data: rows, error } = await supabase
    .from("slack_webhook_mttr")
    .select(
      "integration_id, integration_name, recovery_events, mttr_p50_seconds, mttr_p95_seconds, mttr_max_seconds"
    );

  if (error) {
    console.error("mttr-monitor: falha ao ler slack_webhook_mttr", error);
    return json({ error: "view_fetch_failed", details: error.message }, 500);
  }

  const alerts: Array<{ integration: string; severity: string; p95: number }> = [];
  const skipped: Array<{ integration: string; reason: string }> = [];
  const since = inicioDaDedupe();

  for (const row of (rows ?? []) as Array<Record<string, unknown>>) {
    const p95 = Number(row.mttr_p95_seconds ?? 0);
    const severity = severidadeDoMttr(p95);
    if (!severity) continue;

    const nome = nomeDaIntegracao(row.integration_name, row.integration_id);

    // Antes este count nao filtrava o status do log: um envio que FALHOU
    // tambem contava como alerta dado, e o canal ficava 6h sem aviso
    // exatamente quando o webhook estava quebrado.
    const { count, error: dedupError } = await supabase
      .from("edge_function_logs")
      .select("id", { count: "exact", head: true })
      .eq("function_name", "slack-mttr-monitor")
      .gte("status", 200)
      .lt("status", 300)
      .contains("payload_summary", { integration_id: row.integration_id, severity })
      .gte("created_at", since);

    if (dedupError) {
      console.error("mttr-monitor: falha na checagem de dedupe", dedupError);
      return json({ error: "dedup_check_failed", details: dedupError.message }, 500);
    }

    if ((count ?? 0) > 0) {
      skipped.push({ integration: nome, reason: "deduped" });
      continue;
    }

    const notifyRes = await fetch(`${supabaseUrl}/functions/v1/slack-notify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({
        event_type: "mttr_degradation",
        severity,
        title: tituloDoAlerta(nome, severity),
        message: mensagemDoAlerta(severity, p95),
        fields: camposDoAlerta(row),
      }),
    });

    await supabase.from("edge_function_logs").insert({
      function_name: "slack-mttr-monitor",
      method: "CRON",
      status: notifyRes.status,
      duration_ms: Date.now() - inicio,
      error_message: notifyRes.ok ? null : `slack-notify respondeu ${notifyRes.status}`,
      payload_summary: {
        integration_id: row.integration_id,
        integration_name: nome,
        severity,
        p95_seconds: p95,
        notify_status: notifyRes.status,
      },
    });

    alerts.push({ integration: nome, severity, p95 });
    // throttle leve para nao saturar o Slack quando varias empresas degradam
    await new Promise((r) => setTimeout(r, 300));
  }

  return json({ ok: true, alerts, skipped, checked: rows?.length ?? 0 });
});
