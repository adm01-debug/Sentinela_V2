import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import {
  normalizarClassificador,
  normalizarFingerprint,
  normalizarPolitica,
  type PoliticaBruta,
  type PoliticaCaptura,
  politicaDeCaptura,
} from "./policySyncRules.ts";

// Teto de linhas de fingerprint por sync. Um documento grande gera ate 2000
// chunks (MAX_CHUNKS_PER_DOCUMENT no cliente), entao 5000 cobre ~2 documentos
// inteiros e mantem a resposta na casa de centenas de KB.
const FINGERPRINT_ROW_LIMIT = 5000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Pode vir em `x-agent-key` (header) ou `?agent_key=` (agente antigo).
    const agentKey =
      req.headers.get("x-agent-key") ?? new URL(req.url).searchParams.get("agent_key");
    if (!agentKey) {
      return json({ error: "missing_agent_key" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: keyRow, error: keyErr } = await supabase
      .from("agent_keys")
      .select("id, company_id, employee_name, is_active")
      .eq("agent_key", agentKey)
      .maybeSingle();

    if (keyErr || !keyRow || !keyRow.is_active) {
      return json({ error: "invalid_agent_key" }, 401);
    }

    await supabase
      .from("agent_keys")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("id", keyRow.id);

    const { data: classifierRows, error: clsErr } = await supabase
      .from("dlp_classifiers")
      .select("id, code, name, pattern, validator, default_severity, default_action")
      .eq("is_active", true);
    if (clsErr) throw clsErr;

    const codigosPorId = new Map<string, string>();
    const classifiers: Array<Record<string, string | null>> = [];
    for (const linha of classifierRows ?? []) {
      const c = normalizarClassificador(linha);
      if (!c) continue;
      if (linha.id) codigosPorId.set(String(linha.id), String(c.code));
      classifiers.push(c);
    }

    const policies = await loadPolicies(supabase, keyRow.company_id, codigosPorId);
    const fingerprints = await loadFingerprints(supabase, keyRow.company_id);
    const screenCapture = await loadScreenCapturePolicy(supabase, keyRow.company_id);
    const companyName = await loadCompanyName(supabase, keyRow.company_id);

    return new Response(
      JSON.stringify({
        classifiers,
        policies,
        fingerprints,
        screen_capture: screenCapture,
        company_name: companyName,
        employee_name: keyRow.employee_name || null,
        synced_at: new Date().toISOString(),
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Cache-Control": "private, max-age=300",
        },
      }
    );
  } catch (err) {
    console.error("dlp-policy-sync error", err);
    return json({ error: "internal_error" }, 500);
  }
});

async function loadPolicies(
  supabase: SupabaseClient,
  companyId: string | null,
  codigosPorId: Map<string, string>
): Promise<ReturnType<typeof normalizarPolitica>[]> {
  if (!companyId) return [];
  const { data, error } = await supabase
    .from("dlp_policies")
    .select("id, name, classifier_id, custom_pattern, keywords, severity, action, scope, is_active")
    .eq("company_id", companyId)
    .eq("is_active", true);
  if (error) throw error;
  return (data ?? [])
    .map((p) => normalizarPolitica(p as unknown as PoliticaBruta, codigosPorId))
    .filter((p): p is NonNullable<typeof p> => p !== null);
}

async function loadFingerprints(
  supabase: SupabaseClient,
  companyId: string | null
): Promise<ReturnType<typeof normalizarFingerprint>[]> {
  if (!companyId) return [];
  const { data, error } = await supabase
    .from("dlp_fingerprints")
    .select(
      "id, document_name, document_type, chunk_hash, chunk_index, total_chunks, severity, action"
    )
    .eq("company_id", companyId)
    .eq("is_active", true)
    .limit(FINGERPRINT_ROW_LIMIT);
  if (error) throw error;
  return (data ?? [])
    .map((f) => normalizarFingerprint(f))
    .filter((f): f is NonNullable<typeof f> => f !== null);
}

/** `screen_capture` da empresa, com a global (`company_id NULL`) como reserva. */
async function loadScreenCapturePolicy(
  supabase: SupabaseClient,
  companyId: string | null
): Promise<PoliticaCaptura> {
  const query = supabase
    .from("monitoring_settings")
    .select("setting_value, company_id")
    .eq("setting_key", "screen_capture");

  const { data, error } = companyId
    ? await query.or(`company_id.eq.${companyId},company_id.is.null`)
    : await query.is("company_id", null);
  // Erro de leitura nao pode devolver politica "aberta" silenciosamente: o
  // chamador veria blur desligado por falha, nao por escolha do admin.
  if (error) throw error;

  const rows = (data ?? []) as Array<{
    setting_value: Record<string, unknown> | null;
    company_id: string | null;
  }>;
  // Politica da empresa vence a global. Sem depender da ordem do `or`.
  const escolhida =
    rows.find((r) => r.company_id === companyId) ?? rows.find((r) => r.company_id === null);
  return politicaDeCaptura(escolhida?.setting_value);
}

async function loadCompanyName(
  supabase: SupabaseClient,
  companyId: string | null
): Promise<string | null> {
  if (!companyId) return null;
  const { data } = await supabase
    .from("companies")
    .select("name")
    .eq("id", companyId)
    .maybeSingle();
  return (data as { name?: string } | null)?.name ?? null;
}
