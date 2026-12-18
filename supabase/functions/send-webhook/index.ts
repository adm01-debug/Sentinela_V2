import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { callerTenant, mayActOnCompany, requireUserOrServiceRole } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import * as edge from "./webhookRules.ts";
import {
  createValidationErrorResponse,
  getApiVersion,
  sendWebhookSchemaV1,
  sendWebhookSchemaV2,
  validateInput,
} from "../_shared/validation.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const JSON_HEADERS = { ...corsHeaders, "Content-Type": "application/json" };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  let auth: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
  try {
    auth = await requireUserOrServiceRole(req);
  } catch {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    console.error("send-webhook: credenciais do Supabase ausentes");
    return json({ error: "service_unavailable" }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  // `webhooks` e admin-only na RLS e a edge le a configuracao com
  // service_role. Sem este gate qualquer funcionario logado dispara o webhook
  // da empresa com event_type/payload arbitrarios, forjando eventos.
  if (!auth.isServiceRole && auth.user) {
    const { data: roles, error: rolesError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", auth.user.id)
      .in("role", ["admin"]);

    if (rolesError) {
      console.error("send-webhook: falha ao consultar papel", rolesError.code ?? "");
      return json({ error: "role_lookup_failed" }, 500);
    }
    if (!roles || roles.length === 0) {
      return json({ error: "Forbidden" }, 403);
    }
  }

  // Cota por chamador autenticado. O x-forwarded-for cru e forjavel pelo
  // cliente e todos os chamadores atras do proxy compartilham o mesmo valor.
  const chaveDeCota = auth.user?.id ? `user:${auth.user.id}` : "service";
  const limite = await checkRateLimit(chaveDeCota, "send-webhook", 30, 60);
  if (!limite.allowed) {
    return json({ error: "Rate limit exceeded" }, 429);
  }

  const apiVersion = getApiVersion(req);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const schema = apiVersion === "v2" ? sendWebhookSchemaV2 : sendWebhookSchemaV1;
  const validationResult = validateInput(schema, body);
  if (!validationResult.success) {
    return createValidationErrorResponse(
      validationResult.error,
      validationResult.details,
      corsHeaders
    );
  }

  const {
    webhook_id,
    event_type,
    payload,
    retry_count = 0,
  } = validationResult.data as {
    webhook_id: string;
    event_type?: string;
    payload: Record<string, unknown>;
    retry_count?: number;
  };

  // O schema v1 aceita body sem event_type, mas sem ele o evento nao pode ser
  // despachado (assinatura e header X-Webhook-Event dependem do valor).
  if (!event_type) {
    return json({ error: "event_type is required" }, 400);
  }

  const { data: webhook, error: webhookError } = await supabase
    .from("webhooks")
    .select("*")
    .eq("id", webhook_id)
    .single();

  // PGRST116 = `.single()` sem linha. Sem separar esse codigo, um id
  // inexistente virava 500 e escondia o 404 do chamador.
  if (webhookError && webhookError.code !== "PGRST116") {
    console.error("send-webhook: falha ao buscar webhook", webhookError.code ?? "");
    return json({ error: "webhook_lookup_failed" }, 500);
  }
  if (!webhook) {
    return json({ error: "Webhook not found" }, 404);
  }

  // `has_role('admin')` e GLOBAL e a configuracao e lida por id com
  // service_role (ignora RLS): sem esta checagem o admin da empresa A dispara
  // o webhook cadastrado pela B, com event_type e payload a escolha dele.
  const tenant = await callerTenant(supabase, auth);
  if (!mayActOnCompany(tenant, webhook.company_id as string | null)) {
    return json({ error: "Webhook not found" }, 404);
  }

  if (!webhook.is_active) {
    return json({ error: "Webhook is inactive" }, 400);
  }

  if (!edge.eventoAssinado(webhook.events, event_type)) {
    return json({ error: "Event not subscribed" }, 400);
  }

  // O url e gravado pelo cliente. Sem esta checagem o servidor (rede interna,
  // metadata do provedor) e o alvo do pedido: SSRF com service_role.
  if (!edge.urlDeWebhookValida(webhook.url)) {
    console.error("send-webhook: url de destino recusada");
    return json({ error: "webhook_url_not_allowed" }, 400);
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    edge.timeoutSeguro(webhook.timeout_seconds) * 1000
  );
  const startTime = Date.now();
  const corpo = JSON.stringify(payload);

  try {
    const headers: Record<string, string> = {
      ...edge.cabecalhosDaConfiguracao(webhook.headers),
      "Content-Type": "application/json",
      "X-Webhook-Event": event_type,
      "X-Webhook-Delivery": crypto.randomUUID(),
    };

    if (webhook.secret) {
      headers["X-Webhook-Signature"] = await edge.assinarCorpo(webhook.secret as string, corpo);
    }

    const response = await fetch(webhook.url as string, {
      method: "POST",
      headers,
      body: corpo,
      signal: controller.signal,
    });

    clearTimeout(timeout);
    const durationMs = Date.now() - startTime;
    const responseBody = edge.respostaParaLog(await response.text().catch(() => null));

    const { error: erroLog } = await supabase.from("webhook_logs").insert({
      webhook_id,
      event_type,
      payload,
      status: response.ok ? "success" : "failed",
      response_code: response.status,
      response_body: responseBody,
      attempt_number: retry_count + 1,
      duration_ms: durationMs,
      error_message: response.ok ? null : `HTTP ${response.status}`,
    });
    if (erroLog) console.error("send-webhook: falha ao gravar log", erroLog.code ?? "");

    const { error: erroAtualizacao } = await supabase
      .from("webhooks")
      .update({
        last_status: response.ok ? "success" : "failed",
        last_response_code: response.status,
        last_triggered_at: new Date().toISOString(),
      })
      .eq("id", webhook_id);
    if (erroAtualizacao) {
      console.error("send-webhook: falha ao atualizar status", erroAtualizacao.code ?? "");
    }

    // Retry so para 5xx, 408 e 429: repetir um 400 do receptor nao muda o
    // resultado e so multiplica o trafego.
    const maximo = Number(webhook.retry_count ?? 3);
    if (!response.ok && edge.deveTentarDeNovo(response.status, retry_count, maximo)) {
      return json({ success: false, retry: true, next_retry: retry_count + 1 });
    }

    return json({ success: response.ok, status: response.status });
  } catch (fetchError) {
    clearTimeout(timeout);
    const durationMs = Date.now() - startTime;
    const abortado = fetchError instanceof Error && fetchError.name === "AbortError";
    const errMsg = abortado ? "timeout" : "fetch_failed";

    const { error: erroLog } = await supabase.from("webhook_logs").insert({
      webhook_id,
      event_type,
      payload,
      status: "error",
      attempt_number: retry_count + 1,
      duration_ms: durationMs,
      error_message: errMsg,
    });
    if (erroLog) console.error("send-webhook: falha ao gravar log de erro", erroLog.code ?? "");

    return json({ error: errMsg }, 502);
  }
}

serve(handleRequest);
