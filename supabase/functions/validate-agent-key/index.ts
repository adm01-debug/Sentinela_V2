import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { Logger } from "../_shared/logger.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import {
  chaveNormalizada,
  configuracaoDoAgente,
  identificadorDeTentativa,
  ipDoGateway,
  mensagemDaRecusa,
  resumirDispositivo,
} from "./agentKeyRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Exportado para o contrato poder ser exercitado sem subir a edge.
export const ValidateKeySchema = z.object({
  agentKey: z.string().min(1),
  deviceInfo: z.record(z.unknown()).optional(),
});

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Cliente = any;

export async function handleRequest(req: Request, cliente?: Cliente): Promise<Response> {
  const logger = new Logger("validate-agent-key");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!supabaseUrl || !supabaseKey) {
    return json({ error: "servico de validacao indisponivel", code: "service_unavailable" }, 500);
  }
  const supabase = cliente ?? createClient(supabaseUrl, supabaseKey);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "corpo da requisicao nao e JSON valido" }, 400);
  }

  const validation = ValidateKeySchema.safeParse(body);
  if (!validation.success) {
    await logger.log(supabase, {
      status: 400,
      method: req.method,
      error_message: "Invalid input",
    });
    return json({ error: "Invalid input", details: validation.error }, 400);
  }

  const { agentKey: agentKeyBruta, deviceInfo } = validation.data;
  const ip = ipDoGateway(req);
  const chave = chaveNormalizada(agentKeyBruta);

  // Cota antes de qualquer consulta: a versao antiga usava o `x-forwarded-for`
  // cru, que o cliente escreve, entao a varredura de chaves nunca batia no teto.
  const cota = await checkRateLimit(
    identificadorDeTentativa(chave, ip),
    "validate-agent-key",
    10,
    60
  );
  if (!cota.allowed) {
    return json({ error: "Rate limit exceeded", code: "rate_limited" }, 429);
  }

  // Chave que nao passa na normalizacao nao vai ao banco: economiza consulta e
  // o log de query do PostgREST nao registra o valor tentado.
  if (!chave) {
    await logger.log(supabase, {
      status: 401,
      method: req.method,
      error_message: "Invalid agent key",
    });
    return json(
      { valid: false, error: "Invalid or inactive agent key", code: "agent_key_invalid" },
      401
    );
  }

  const { data: registro, error } = await supabase
    .from("agent_keys")
    .select("id, company_id, employee_name, is_active")
    .eq("agent_key", chave)
    .maybeSingle();

  if (error) {
    await logger.log(supabase, {
      status: 500,
      method: req.method,
      error_message: error.message ?? "erro ao consultar agent_keys",
    });
    return json({ error: "Internal server error", code: "db_error" }, 500);
  }
  if (!registro) {
    await logger.log(supabase, {
      status: 401,
      method: req.method,
      error_message: "Invalid agent key",
    });
    return json(
      { valid: false, error: "Invalid or inactive agent key", code: "agent_key_invalid" },
      401
    );
  }

  // Chave revogada tem resposta propria: o suporte precisa distinguir "acesso
  // revogado" de "chave digitada errada", e o agente nao pode ficar pedindo a
  // chave de novo como se nada tivesse mudado.
  if (registro.is_active !== true) {
    await logger.log(supabase, {
      status: 403,
      method: req.method,
      agent_key_id: registro.id,
      company_id: registro.company_id,
      error_message: "agent key inactive",
    });
    const recusa = mensagemDaRecusa(true);
    return json({ valid: false, error: recusa.error, code: recusa.code }, 403);
  }

  const { data: configuracao } = await supabase
    .from("monitoring_settings")
    .select("setting_key, setting_value")
    .in("setting_key", ["screen_capture", "keystroke_monitoring"])
    .or(
      registro.company_id
        ? `company_id.eq.${registro.company_id},company_id.is.null`
        : "company_id.is.null"
    );

  const config = configuracaoDoAgente(configuracao ?? null);
  const agora = new Date().toISOString();

  // `last_seen_at` e `device_name` no mesmo update: a tela de chaves mostra de
  // qual maquina a chave foi usada, e o campo existia sem nunca ser preenchido.
  const dispositivo = resumirDispositivo(deviceInfo);
  const mudanca: Record<string, unknown> = { last_seen_at: agora };
  if (dispositivo.hostname) mudanca.device_name = dispositivo.hostname;
  const { error: erroUpdate } = await supabase
    .from("agent_keys")
    .update(mudanca)
    .eq("id", registro.id);
  if (erroUpdate) {
    // Metadado nao derruba autenticacao valida: a chave continua serve.
    console.warn("validate-agent-key: falha ao gravar last_seen_at", erroUpdate.code ?? "");
  }

  await logger.log(supabase, {
    status: 200,
    method: req.method,
    agent_key_id: registro.id,
    company_id: registro.company_id,
    payload_summary: { device: dispositivo },
  });

  return json({
    valid: true,
    company_id: registro.company_id,
    employee_name: registro.employee_name,
    config,
  });
}

serve((req) => handleRequest(req));
