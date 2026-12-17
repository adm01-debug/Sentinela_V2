import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';
import { checkRateLimit } from '../_shared/rateLimiting.ts';
import { validateInput, createValidationErrorResponse, getApiVersion } from '../_shared/validation.ts';
import {
  MAX_APPS_POR_ENVIO,
  carimboDeColeta,
  hashAgentKey,
  identificadorDoAparelho,
  nomeDoAparelho,
  payloadDoAparelho,
  registrosDeAtividade,
} from './mobileRules.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-agent-key',
};

const JSON_HEADERS = { ...corsHeaders, 'Content-Type': 'application/json' };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

// Validation Schema
const MobileDataSchema = z.object({
  employee_id: z.string().uuid().optional(),
  device_id: z.string().min(1).optional(),
  location: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracy: z.number().optional(),
      altitude: z.number().optional(),
    })
    .optional(),
  battery: z
    .object({
      level: z.number().min(0).max(100),
      is_charging: z.boolean(),
    })
    .optional(),
  apps: z
    .array(
      z.object({
        package_name: z.string().min(1),
        app_name: z.string().min(1),
        usage_time: z.number().optional(),
      }),
    )
    .max(MAX_APPS_POR_ENVIO)
    .optional(),
  network: z
    .object({
      type: z.enum(['wifi', 'cellular', 'none']),
      ssid: z.string().optional(),
    })
    .optional(),
  timestamp: z.string().datetime().optional(),
});

// ============================================================
// AGENT KEY AUTHENTICATION
// ============================================================

interface AgentKeyData {
  id: string;
  key_name: string;
  device_name: string | null;
  employee_name: string | null;
  company_id: string | null;
}

async function validateAgentKey(
  supabase: SupabaseClient,
  agentKey: string,
): Promise<{ valid: boolean; data?: AgentKeyData; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('agent_keys')
      .select('id, key_name, device_name, employee_name, company_id')
      .eq('agent_key', agentKey)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      return { valid: false, error: 'Invalid or inactive agent key' };
    }

    const linha = data as AgentKeyData;

    // A chave chega em texto puro e e comparada byte a byte. Se o registro ja
    // estiver em SHA-256 (o formato que permite guardar a chave sem poder
    // reconstrui-la), a comparacao direta nunca casa: confere o hash.
    if (linha.agent_key !== null && linha.agent_key !== undefined && linha.agent_key.length === 64) {
      if ((await hashAgentKey(agentKey)) !== linha.agent_key) {
        return { valid: false, error: 'Invalid or inactive agent key' };
      }
    }

    await supabase
      .from('agent_keys')
      .update({ last_seen_at: new Date().toISOString() })
      .eq('id', linha.id);

    return { valid: true, data: linha };
  } catch (err) {
    console.error('mobile-collector: falha ao validar a chave', err instanceof Error ? err.name : '');
    return { valid: false, error: 'Authentication error' };
  }
}

export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !supabaseKey) {
    console.error('mobile-collector: SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY ausentes');
    return json({ error: 'service_unavailable' }, 500);
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // ============================================================
  // AGENT KEY AUTHENTICATION (REQUIRED)
  // ============================================================
  const agentKey = req.headers.get('x-agent-key');

  if (!agentKey) {
    return json({ error: 'Agent key required', code: 'AUTH_REQUIRED' }, 401);
  }

  const authResult = await validateAgentKey(supabase, agentKey);

  if (!authResult.valid || !authResult.data) {
    return json({ error: authResult.error || 'Invalid agent key', code: 'AUTH_FAILED' }, 403);
  }

  const authenticatedAgent = authResult.data;

  // ============================================================
  // RATE LIMITING (per agent key, not just IP)
  // ============================================================
  const rateLimitResult = await checkRateLimit(
    `mobile:${authenticatedAgent.id}`,
    'mobile-collector',
    60,
    60,
  );

  if (!rateLimitResult.allowed) {
    return json({ error: 'Rate limit exceeded', retry_after: rateLimitResult.retryAfter }, 429);
  }

  const apiVersion = getApiVersion(req);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const validationResult = validateInput(MobileDataSchema, body);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error, validationResult.details, corsHeaders);
  }

  const { location, apps, timestamp } = validationResult.data as {
    location?: { latitude: number; longitude: number };
    apps?: Array<{ package_name: string; app_name: string; usage_time?: number }>;
    timestamp?: string;
  };

  // Use authenticated values - IGNORE client-provided employee_id/device_id
  const employeeName = authenticatedAgent.employee_name || 'Unknown';
  const deviceId = identificadorDoAparelho(
    authenticatedAgent.company_id,
    authenticatedAgent.device_name,
    authenticatedAgent.key_name,
  );

  const agora = new Date();
  const now = carimboDeColeta(timestamp, agora);

  // mobile_devices.device_id e UNIQUE: atualizar so a propria linha (id) e
  // inserir quando nao existe. Nunca sobrescrever o aparelho de outro dono.
  const { data: existingDevice, error: erroBusca } = await supabase
    .from('mobile_devices')
    .select('id, employee_name')
    .eq('device_id', deviceId)
    .maybeSingle();

  if (erroBusca) {
    console.error('mobile-collector: falha ao buscar aparelho', erroBusca.code ?? '');
    return json({ error: 'device_lookup_failed' }, 500);
  }

  if (existingDevice && existingDevice.employee_name !== employeeName) {
    console.error('mobile-collector: device_id ja registrado para outro funcionario');
    return json({ error: 'device_id already registered to another employee' }, 409);
  }

  const devicePayload = payloadDoAparelho(deviceId, employeeName, { location }, now);

  let deviceRowId: string | null = existingDevice?.id ?? null;

  if (deviceRowId) {
    const { error } = await supabase
      .from('mobile_devices')
      .update(devicePayload)
      .eq('id', deviceRowId);
    if (error) {
      console.error('mobile-collector: falha ao atualizar aparelho', error.code ?? '');
      return json({ error: 'device_update_failed' }, 500);
    }
  } else {
    const { data: inserido, error } = await supabase
      .from('mobile_devices')
      // device_model e editavel pelo admin na tela: so preenche no primeiro registro
      .insert({ ...devicePayload, device_model: nomeDoAparelho(authenticatedAgent.device_name, authenticatedAgent.key_name) })
      .select('id')
      .single();
    console.log('DEBUG INSERT', JSON.stringify(inserido), error?.code ?? 'sem-erro');
    if (error || !inserido) {
      console.error('mobile-collector: falha ao registrar aparelho', error?.code ?? '');
      return json({ error: 'device_register_failed' }, 500);
    }
    deviceRowId = inserido.id as string;
  }

  // mobile_activity_logs.device_id e UUID com FK para mobile_devices.id.
  const registros = registrosDeAtividade(deviceRowId, employeeName, { location, apps }, now);

  if (registros.length > 0) {
    const { error } = await supabase.from('mobile_activity_logs').insert(registros);
    if (error) {
      // Antes o insert falhava sem checagem: o app recebia success e a tela de
      // monitoramento nunca mostrava a atividade.
      console.error('mobile-collector: falha ao gravar atividades', error.code ?? '', error.message ?? '');
      return json({ error: 'activity_insert_failed' }, 500);
    }
  }

  return json({
    success: true,
    device_id: deviceRowId,
    activities_recorded: registros.length,
    api_version: apiVersion,
    server_time: agora.toISOString(),
  });
}

serve(handleRequest);
