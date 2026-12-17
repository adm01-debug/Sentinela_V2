/**
 * slack-dlq-replay
 * Reenvia uma mensagem previamente falha da fila slack_notification_dlq.
 * Só pode ser invocada por administradores autenticados.
 *
 * Body: { dlq_id: string, target_integration_id?: string }
 *   - Se target_integration_id for informado, tenta enviar para esse webhook.
 *   - Caso contrário usa o integration_id original (se ainda existir e estiver ativo).
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { callerTenant, mayActOnCompany } from "../_shared/auth.ts";
import {
  erroDeRespostaHttp,
  erroResumido,
  patchAposTentativa,
  payloadDoReplay,
  podeReenviar,
  proximaTentativa,
} from "../_shared/slackReplay.ts";
import { destinoPermitido, respostaDoReplay, statusDoLog } from "./replayRules.ts";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const startedAt = Date.now();

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "unauthorized" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Valida o usuário via anon client + JWT do caller
  const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: userRes, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userRes?.user) return json({ error: "unauthorized" }, 401);

  const admin = createClient(supabaseUrl, serviceKey);
  const { data: isAdmin } = await admin.rpc("has_role", {
    _user_id: userRes.user.id,
    _role: "admin",
  });
  if (!isAdmin) return json({ error: "forbidden" }, 403);

  let body: { dlq_id?: string; target_integration_id?: string } | undefined;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const dlqId: string | undefined = body?.dlq_id;
  const overrideIntegration: string | undefined = body?.target_integration_id;
  if (!dlqId) return json({ error: "missing_dlq_id" }, 400);

  const { data: item, error: itemErr } = await admin
    .from("slack_notification_dlq")
    .select("*")
    .eq("id", dlqId)
    .maybeSingle();
  if (itemErr) return json({ error: erroResumido(itemErr) }, 500);
  if (!item) return json({ error: "not_found" }, 404);
  // So bloqueia o que comprovadamente JA SAIU. Os arquivos anteriores gravavam
  // `replayed_at` tambem quando a entrega falhava; esses itens ficaram presos
  // (fora da lista do painel e recusados aqui). `podeReenviar` os reabre.
  if (!podeReenviar(item)) {
    return json({ error: "already_replayed", replayed_at: item.replayed_at }, 409);
  }

  const targetId = overrideIntegration ?? item.integration_id;
  if (!targetId) return json({ error: "no_target_integration" }, 400);

  const { data: integration, error: intErr } = await admin
    .from("slack_integrations")
    .select("id, name, webhook_url, is_active, auto_paused_at, company_id")
    .eq("id", targetId)
    .maybeSingle();
  if (intErr) return json({ error: erroResumido(intErr) }, 500);
  if (!integration) return json({ error: "integration_not_found" }, 404);
  // O destino tem de ser da empresa da MENSAGEM, nao da propria escolha: usar a
  // empresa do destino para autorizar deixava o admin da A redirecionar a
  // mensagem da B para o Slack da A.
  const empresaDaMensagem = (item as { company_id?: string | null }).company_id ?? null;
  if (
    !destinoPermitido(empresaDaMensagem, (integration as { company_id: string | null }).company_id)
  ) {
    return json({ error: "integration_not_found" }, 404);
  }
  // Escopo de empresa. O `has_role('admin')` acima e GLOBAL e a integracao e
  // buscada por id com service_role, que ignora RLS. Sem isto o admin da
  // empresa A reenviava a notificacao da B para o Slack da B — e, informando
  // `target_integration_id`, redirecionava a mensagem da B para o Slack dele.
  const tenant = await callerTenant(admin, { user: userRes.user, isServiceRole: false });
  if (!mayActOnCompany(tenant, (integration as { company_id: string | null }).company_id)) {
    return json({ error: "integration_not_found" }, 404);
  }

  if (!integration.is_active || integration.auto_paused_at) {
    return json(
      {
        error: "integration_inactive",
        hint: "Reative a integração antes de reenviar.",
      },
      409
    );
  }

  const payload = payloadDoReplay(item, { rotulo: "[REPLAY]", origem: "replay manual" });

  let ok = false;
  let status: number | undefined;
  let errMsg: string | null = null;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(integration.webhook_url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    status = res.status;
    ok = res.ok;
    if (!ok) {
      const text = await res.text().catch(() => "");
      errMsg = erroDeRespostaHttp(res.status, text);
    }
  } catch (e: unknown) {
    const nome = e instanceof Error ? e.name : "";
    errMsg = nome === "AbortError" ? "timeout: webhook nao respondeu em 5s" : erroResumido(e);
  }

  const { error: patchErr } = await admin
    .from("slack_notification_dlq")
    .update({
      ...patchAposTentativa(
        ok,
        status ?? null,
        errMsg,
        userRes.user.id,
        new Date().toISOString(),
        item.last_error
      ),
      attempts: proximaTentativa(item.attempts),
    })
    .eq("id", item.id);
  const okFinal = ok && !patchErr;
  const erroFinal = patchErr ? `entregue mas a fila nao foi marcada: ${patchErr.message}` : errMsg;

  const resposta = respostaDoReplay({
    entregue: okFinal,
    status,
    erro: erroFinal,
  });

  await admin.from("edge_function_logs").insert({
    function_name: "slack-dlq-replay",
    status: statusDoLog({ entregue: okFinal, status }),
    duration_ms: Date.now() - startedAt,
    error_message: okFinal ? null : erroFinal,
    payload_summary: {
      dlq_id: item.id,
      integration_id: integration.id,
      success: okFinal,
      status,
    },
  });

  if (okFinal) return json({ ok: true, integration: integration.name });
  // 2xx com `delivered: false`: `functions.invoke` do painel transforma nao-2xx
  // em erro generico e o toast perdia o motivo real da recusa do Slack.
  return json({ ...resposta, error: resposta.motivo, status, detail: erroFinal }, 200);
});
