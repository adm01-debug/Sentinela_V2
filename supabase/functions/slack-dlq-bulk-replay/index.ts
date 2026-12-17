/**
 * slack-dlq-bulk-replay
 * Reenvia em lote mensagens pendentes da DLQ para uma integração Slack.
 * Aplica throttle (~300ms entre envios) para respeitar rate limit do Slack.
 * Máximo 50 itens por invocação.
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { callerTenant, mayActOnCompany } from "../_shared/auth.ts";
import {
  deveAbortarLote,
  erroDeRespostaHttp,
  erroResumido,
  patchAposTentativa,
  payloadDoReplay,
  proximaTentativa,
} from "../_shared/slackReplay.ts";
import { destinoPermitido } from "../slack-dlq-replay/replayRules.ts";

const MAX_BATCH = 50;
const DELAY_MS = 300;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const startedAt = Date.now();

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "unauthorized" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

  const userClient = createClient(supabaseUrl, anonKey, {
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

  let body: { integration_id?: string } | undefined;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const integrationId: string | undefined = body?.integration_id;
  if (!integrationId) return json({ error: "missing_integration_id" }, 400);

  const { data: integration, error: intErr } = await admin
    .from("slack_integrations")
    .select("id, name, webhook_url, is_active, auto_paused_at, company_id")
    .eq("id", integrationId)
    .maybeSingle();
  if (intErr) return json({ error: erroResumido(intErr) }, 500);
  if (!integration) return json({ error: "integration_not_found" }, 404);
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
      { error: "integration_inactive", hint: "Reative a integração antes de reenviar." },
      409
    );
  }

  // O destino tem de ser da empresa das MENSAGENS: usar a empresa da propria
  // integracao escolhida para autorizar permitia ao admin da A drenar a fila da
  // B para o Slack da A.
  const { data: amostra, error: amostraErr } = await admin
    .from("slack_notification_dlq")
    .select("company_id")
    .eq("integration_id", integrationId)
    .is("replayed_at", null)
    .limit(1);
  if (amostraErr) return json({ error: erroResumido(amostraErr) }, 500);
  const empresaDasMensagens = (amostra?.[0] as { company_id?: string | null } | undefined)
    ?.company_id;
  if (
    amostra &&
    amostra.length > 0 &&
    !destinoPermitido(
      empresaDasMensagens,
      (integration as { company_id: string | null }).company_id
    )
  ) {
    return json({ error: "integration_not_found" }, 404);
  }

  const { data: items, error: itemsErr } = await admin
    .from("slack_notification_dlq")
    .select("*")
    .eq("integration_id", integrationId)
    .is("replayed_at", null)
    .order("created_at", { ascending: true })
    .limit(MAX_BATCH);
  if (itemsErr) return json({ error: erroResumido(itemsErr) }, 500);
  if (!items || items.length === 0)
    return json({ ok: true, processed: 0, succeeded: 0, failed: 0 });

  let succeeded = 0;
  let failed = 0;
  /** Resultado do ultimo item: o lote parou de propósito (webhook recusou). */
  let stoppedBy: number | null = null;
  const results: Array<{ id: string; ok: boolean; status?: number; error?: string }> = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    let ok = false;
    let status: number | undefined;
    let errMsg: string | null = null;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(integration.webhook_url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          payloadDoReplay(item, { rotulo: "[REPLAY-BULK]", origem: "replay em lote" })
        ),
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
      // AbortError virava "The operation was aborted": sem dizer que foi timeout.
      const nome = e instanceof Error ? e.name : "";
      errMsg = nome === "AbortError" ? "timeout: webhook nao respondeu em 5s" : erroResumido(e);
    }

    // Falha NAO marca `replayed_at`: o item continua na fila (o painel lista
    // `replayed_at IS NULL`) e pode ser reenviado. Antes o lote gravava
    // `replayed_at` sempre, e a mensagem sumia da tela como se tivesse sido
    // entregue — sem segunda tentativa possivel.
    const patch = {
      ...patchAposTentativa(
        ok,
        status ?? null,
        errMsg,
        userRes.user.id,
        new Date().toISOString(),
        item.last_error
      ),
      attempts: proximaTentativa(item.attempts),
    };
    const { error: patchErr } = await admin
      .from("slack_notification_dlq")
      .update(patch)
      .eq("id", item.id);

    // Entrega feita mas fila nao marcada: a linha volta a ser elegivel e o
    // mesmo alerta sai de novo. Registra como falha para o operador ver.
    const erroFinal = patchErr
      ? `entregue mas a fila nao foi marcada: ${patchErr.message}`
      : errMsg;
    const okFinal = ok && !patchErr;

    results.push({ id: item.id, ok: okFinal, status, error: erroFinal ?? undefined });
    if (okFinal) succeeded++;
    else failed++;

    // Aborta em cascata se o webhook recusou o proprio pedido.
    if (!okFinal && ok && patchErr) break;
    if (!ok && deveAbortarLote(status)) {
      stoppedBy = status ?? null;
      break;
    }

    // Throttle entre envios (exceto no ultimo)
    if (i < items.length - 1) {
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
  }

  await admin.from("edge_function_logs").insert({
    function_name: "slack-dlq-bulk-replay",
    // 200 so quando tudo saiu; 207 parcial; 502 quando nada foi entregue. O
    // status do log fica o real (e o que o painel de integracoes diagnostica);
    // o HTTP para o painel e sempre 2xx (ver abaixo).
    status: failed === 0 ? 200 : succeeded > 0 ? 207 : 502,
    duration_ms: Date.now() - startedAt,
    error_message: failed > 0 ? `${failed} item(s) falharam` : null,
    payload_summary: {
      integration_id: integration.id,
      processed: results.length,
      succeeded,
      failed,
      stopped_by_status: stoppedBy,
    },
  });

  // HTTP sempre 2xx depois de tentar: `functions.invoke` transforma nao-2xx em
  // erro generico e o toast do painel perdia `succeeded`/`failed`/motivo. O que
  // diz se o lote foi bem e `all_delivered`, nao o status HTTP.
  return json({
    ok: failed === 0,
    integration: integration.name,
    processed: results.length,
    succeeded,
    failed,
    // `ok: true` com failed > 0 deixava o painel dizer "concluido" mesmo quando
    // nada foi entregue. `all_delivered` e o que o painel deve mostrar;
    // `stopped_by_status` explica por que o lote parou antes das 50 vagas.
    all_delivered: failed === 0,
    stopped_by_status: stoppedBy,
    results,
  });
}

if (import.meta.main) Deno.serve(handleRequest);
