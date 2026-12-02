import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';
import { checkRateLimit } from '../_shared/rateLimiting.ts';
import { validateInput, createValidationErrorResponse, getApiVersion, sendWebhookSchemaV1, sendWebhookSchemaV2 } from '../_shared/validation.ts';
import { callerTenant, mayActOnCompany, requireUserOrServiceRole } from '../_shared/auth.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const WebhookPayloadSchema = z.object({
  webhook_id: z.string().uuid(),
  event_type: z.string().min(1).max(100),
  payload: z.record(z.unknown()),
  retry_count: z.number().int().min(0).max(10).default(0),
});

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // verify_jwt = true aceita a chave publicavel no gateway; o gate real
    // acontece aqui (ver _shared/auth.ts).
    let auth: { user: { id: string } | null; isServiceRole: boolean };
    try {
      auth = await requireUserOrServiceRole(req);
    } catch {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // `webhooks` e admin-only na RLS (20251219145831_...:40-58) e a edge le a
    // configuracao com service_role. Sem este gate qualquer funcionario logado
    // dispara o webhook configurado pela empresa com event_type/payload
    // arbitrarios, forjando eventos nas integracoes (Slack/ERP/proprio sistema).
    if (!auth.isServiceRole && auth.user) {
      const adminClient = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
      );
      const { data: roles, error: rolesError } = await adminClient
        .from('user_roles')
        .select('role')
        .eq('user_id', auth.user.id)
        .in('role', ['admin']);

      if (rolesError || !roles || roles.length === 0) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const clientIP = req.headers.get('x-forwarded-for') || 'unknown';
    const rateLimitResult = await checkRateLimit(clientIP, 'send-webhook', 30, 60);
    if (!rateLimitResult.allowed) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiVersion = getApiVersion(req);
    const body = await req.json();
    
    // Select schema based on version
    const schema = apiVersion === 'v2' ? sendWebhookSchemaV2 : sendWebhookSchemaV1;
    
    const validationResult = validateInput(schema, body);
    if (!validationResult.success) {
      return createValidationErrorResponse(validationResult.error, validationResult.details, corsHeaders);
    }

    const { webhook_id, event_type, payload, retry_count = 0 } = validationResult.data;

    // O schema v1 aceita body sem event_type, mas sem ele o evento nao pode ser
    // despachado (assinatura e header X-Webhook-Event dependem do valor).
    if (!event_type) {
      return new Response(
        JSON.stringify({ error: 'event_type is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    // Get webhook config from webhooks table
    const { data: webhook, error: webhookError } = await supabase
      .from('webhooks')
      .select('*')
      .eq('id', webhook_id)
      .single();

    if (webhookError || !webhook) {
      return new Response(
        JSON.stringify({ error: 'Webhook not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Escopo de empresa. O `has_role('admin')` que protege esta edge e GLOBAL
    // e a configuracao e lida por id com service_role, que ignora RLS: sem esta
    // checagem o admin da empresa A disparava o webhook cadastrado pela B, com
    // event_type e payload a escolha dele. `webhooks.company_id` existe desde
    // a migration 20261125193000.
    const tenant = await callerTenant(supabase, auth);
    if (!mayActOnCompany(tenant, webhook.company_id as string | null)) {
      return new Response(
        JSON.stringify({ error: 'Webhook not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!webhook.is_active) {
      return new Response(
        JSON.stringify({ error: 'Webhook is inactive' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!webhook.events?.includes(event_type)) {
      return new Response(
        JSON.stringify({ error: 'Event not subscribed' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send webhook
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), (webhook.timeout_seconds || 30) * 1000);
    const startTime = Date.now();

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Webhook-Event': event_type,
        'X-Webhook-Delivery': crypto.randomUUID(),
      };

      // HMAC signature
      if (webhook.secret) {
        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey(
          'raw',
          encoder.encode(webhook.secret),
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign']
        );
        const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(JSON.stringify(payload)));
        headers['X-Webhook-Signature'] = btoa(String.fromCharCode(...new Uint8Array(signature)));
      }

      const response = await fetch(webhook.url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeout);
      const durationMs = Date.now() - startTime;
      const responseBody = await response.text().catch(() => null);

      // Log to webhook_logs (real table)
      await supabase.from('webhook_logs').insert({
        webhook_id,
        event_type,
        payload,
        status: response.ok ? 'success' : 'failed',
        response_code: response.status,
        response_body: responseBody,
        attempt_number: retry_count + 1,
        duration_ms: durationMs,
        error_message: response.ok ? null : `HTTP ${response.status}`,
      });

      // Update webhook last status
      await supabase.from('webhooks').update({
        last_status: response.ok ? 'success' : 'failed',
        last_response_code: response.status,
        last_triggered_at: new Date().toISOString(),
      }).eq('id', webhook_id);

      if (!response.ok && retry_count < (webhook.retry_count || 3)) {
        return new Response(
          JSON.stringify({ success: false, retry: true, next_retry: retry_count + 1 }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: response.ok, status: response.status }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (fetchError) {
      clearTimeout(timeout);
      const durationMs = Date.now() - startTime;
      const errMsg = fetchError instanceof Error ? fetchError.message : 'Fetch failed';

      // Log failure to webhook_logs
      await supabase.from('webhook_logs').insert({
        webhook_id,
        event_type,
        payload,
        status: 'error',
        attempt_number: retry_count + 1,
        duration_ms: durationMs,
        error_message: errMsg,
      });

      throw fetchError;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
