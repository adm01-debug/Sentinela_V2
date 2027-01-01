import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { Logger } from "../_shared/logger.ts";
import { validateInput, createValidationErrorResponse } from "../_shared/validation.ts";
import { normalizarParticipantes, validarEvento } from "./collaborationEventRules.ts";
import { ipBloqueado, ipDaRequisicao } from "../_shared/ipGuard.ts";

/**
 * Entrada de evento de colaboracao vindo das ferramentas que a empresa usa
 * (Slack, Teams, Jira, Salesforce, Microsoft 365).
 *
 * Premissas explicitas:
 * - Autenticacao por `x-connector-token`, conferido contra `collaboration_connectors`.
 *   O token em si nao fica no banco: `secret_ref` guarda o NOME do secret, e o
 *   valor vem do ambiente da edge (`CONNECTOR_TOKEN_<SECRET_REF>`).
 * - O corpo traz a aresta, nunca a mensagem: quem falou com quem, por onde,
 *   quando e por quanto tempo. Campo com texto de conversa e recusado.
 * - Dedupe por (company_id, provider, external_id): reentrega do webhook vira
 *   sucesso idempotente, nao aresta dobrada.
 * - Participante e normalizado aqui (`lower(trim)`), para "Ana Souza" e
 *   "ana souza " caírem no mesmo no da rede.
 */

// E049: resposta unica para IP bloqueado no painel de seguranca.
export function respostaIpBloqueado(): Response {
  return new Response(JSON.stringify({ error: "IP blocked", code: "IP_BLOCKED" }), {
    status: 403,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-connector-token",
};

const PROVIDERS = ["slack", "teams", "jira", "salesforce", "o365"] as const;
const CHANNEL_KINDS = ["message", "call", "meeting", "issue", "comment", "email"] as const;

/** Campos que jamais podem chegar por aqui: a edge nao e caixa-preta de conversa. */
const CAMPOS_PROIBIDOS = [
  "body",
  "text",
  "message",
  "message_text",
  "content",
  "html",
  "attachments",
];

const EventSchema = z.object({
  provider: z.enum(PROVIDERS),
  channel_kind: z.enum(CHANNEL_KINDS).default("message"),
  channel_ref: z.string().trim().max(200).optional(),
  participants: z
    .array(z.string().trim().min(1).max(200))
    .min(1, "participants precisa ter ao menos uma pessoa")
    .max(200),
  subject_hash: z
    .string()
    .regex(/^[a-f0-9]{64}$/i, "subject_hash deve ser SHA-256 hexadecimal")
    .optional(),
  occurred_at: z.string().datetime(),
  duration_min: z
    .number()
    .int()
    .min(0)
    .max(24 * 60)
    .optional(),
  external_id: z.string().trim().max(300).optional(),
  metadata: z.record(z.unknown()).optional(),
});

const BodySchema = z.object({
  events: z.array(EventSchema).min(1).max(100),
});

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/**
 * O token enviado e comparado com o valor do secret nomeado no conector. Se a
 * empresa nao nomeou secret, nenhum token e aceito: conector ligado sem segredo
 * e conector quebrado, nao conector aberto.
 */
function tokenConfere(enviado: string, esperado: string | undefined): boolean {
  if (!esperado) return false;
  if (enviado.length !== esperado.length) return false;
  let dif = 0;
  for (let i = 0; i < enviado.length; i++) {
    dif |= enviado.charCodeAt(i) ^ esperado.charCodeAt(i);
  }
  return dif === 0;
}

export async function handleRequest(req: Request): Promise<Response> {
  const logger = new Logger("ingest-collaboration-event");

  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const token = req.headers.get("x-connector-token");
  if (!token) {
    await logger.log(supabase, {
      status: 401,
      method: req.method,
      error_message: "Connector token required",
    });
    return json({ error: "Connector token required", code: "AUTH_REQUIRED" }, 401);
  }

  // IP bloqueado no painel de seguranca (E049) nao passa daqui.
  if (await ipBloqueado(supabase, ipDaRequisicao(req))) {
    await logger.log(supabase, {
      status: 403,
      method: req.method,
      error_message: "IP blocked",
    });
    return respostaIpBloqueado();
  }

  const rateLimit = await checkRateLimit(
    `connector:${token.slice(0, 12)}`,
    "ingest-collaboration-event",
    120,
    60
  );
  if (!rateLimit.allowed) {
    await logger.log(supabase, {
      status: 429,
      method: req.method,
      error_message: "Rate limit exceeded",
    });
    return json({ error: "Rate limit exceeded", retry_after: rateLimit.retryAfter }, 429);
  }

  let bruto: unknown;
  try {
    bruto = await req.json();
  } catch {
    return json({ error: "Corpo nao e JSON valido", code: "BAD_JSON" }, 400);
  }

  // Recusa texto de conversa antes de qualquer outra avaliacao: nao adianta
  // validar schema e gravar o que o juridico nunca autorizou guardar.
  const proibido = validarEvento(bruto, CAMPOS_PROIBIDOS);
  if (proibido) {
    await logger.log(supabase, {
      status: 422,
      method: req.method,
      error_message: "Conteudo de mensagem recusado",
      payload_summary: { campo: proibido },
    });
    return json(
      { error: `Campo de conteudo recusado: ${proibido}`, code: "CONTENT_NOT_ALLOWED" },
      422
    );
  }

  const validation = validateInput(BodySchema, bruto);
  if (!validation.success) {
    await logger.log(supabase, {
      status: 422,
      method: req.method,
      error_message: validation.error,
      payload_summary: { issues: validation.details },
    });
    return createValidationErrorResponse(validation.error, validation.details, corsHeaders);
  }

  const eventos = validation.data.events;
  const provider = eventos[0].provider;

  const { data: conectores, error: erroConector } = await supabase
    .from("collaboration_connectors")
    .select("id, company_id, provider, secret_ref, enabled")
    .eq("provider", provider)
    .eq("enabled", true);

  if (erroConector) {
    await logger.log(supabase, {
      status: 500,
      method: req.method,
      error_message: "Falha ao ler conectores",
    });
    return json({ error: "Falha ao ler conectores", code: "CONNECTOR_LOOKUP_FAILED" }, 500);
  }

  const conector = (conectores ?? []).find((c) =>
    tokenConfere(token, Deno.env.get(`CONNECTOR_TOKEN_${c.secret_ref}`))
  );

  if (!conector) {
    await logger.log(supabase, {
      status: 403,
      method: req.method,
      error_message: "Connector token invalido para o provider",
    });
    return json({ error: "Connector token invalido", code: "AUTH_FAILED" }, 403);
  }

  const companyId = conector.company_id as string;
  const linhas = [];
  const recusados: { external_id: string | null; motivo: string }[] = [];

  for (const ev of eventos) {
    const participantes = normalizarParticipantes(ev.participants);
    if (participantes.length === 0) {
      recusados.push({ external_id: ev.external_id ?? null, motivo: "sem participante valido" });
      continue;
    }
    linhas.push({
      company_id: companyId,
      connector_id: conector.id,
      provider: ev.provider,
      channel_kind: ev.channel_kind,
      channel_ref: ev.channel_ref ?? null,
      participants: participantes,
      subject_hash: ev.subject_hash ?? null,
      occurred_at: ev.occurred_at,
      duration_min: ev.duration_min ?? null,
      external_id: ev.external_id ?? null,
      metadata: (ev.metadata ?? {}) as Record<string, unknown>,
    });
  }

  let gravados = 0;
  if (linhas.length > 0) {
    // ignoreDuplicates torna a reentrega do webhook um no-op em vez de erro:
    // o provedor reenvia a mesma entrega quando nao recebe 2xx rapido.
    const { data, error } = await supabase
      .from("collaboration_events")
      .upsert(linhas, {
        onConflict: "company_id,provider,external_id",
        ignoreDuplicates: true,
      })
      .select("id");

    if (error) {
      await logger.log(supabase, {
        status: 500,
        method: req.method,
        company_id: companyId,
        error_message: error.message,
      });
      return json({ error: "Falha ao gravar eventos", code: "INSERT_FAILED" }, 500);
    }
    gravados = data?.length ?? 0;
  }

  await supabase
    .from("collaboration_connectors")
    .update({ last_sync_at: new Date().toISOString() })
    .eq("id", conector.id);

  await logger.log(supabase, {
    status: 200,
    method: req.method,
    company_id: companyId,
    payload_summary: { recebidos: eventos.length, gravados, recusados: recusados.length },
  });

  return json({
    recebidos: eventos.length,
    gravados,
    duplicados: eventos.length - gravados - recusados.length,
    recusados,
  });
}

if (import.meta.main) {
  serve(handleRequest);
}
