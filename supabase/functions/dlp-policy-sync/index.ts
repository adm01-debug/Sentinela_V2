import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

// Teto de linhas de fingerprint por sync. Um documento grande gera ate 2000
// chunks (MAX_CHUNKS_PER_DOCUMENT no cliente), entao 5000 cobre ~2 documentos
// inteiros e mantem a resposta na casa de centenas de KB.
const FINGERPRINT_ROW_LIMIT = 5000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const agentKey = req.headers.get("x-agent-key");
    if (!agentKey) {
      return new Response(JSON.stringify({ error: "Missing x-agent-key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Resolve agent key -> company
    const { data: keyRow, error: keyErr } = await supabase
      .from("agent_keys")
      .select("id, company_id, employee_name, is_active")
      .eq("agent_key", agentKey)
      .maybeSingle();

    if (keyErr || !keyRow || !keyRow.is_active) {
      return new Response(JSON.stringify({ error: "Invalid agent key" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update last_seen
    await supabase
      .from("agent_keys")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("id", keyRow.id);

    // Fetch built-in / active classifiers
    const { data: classifiers } = await supabase
      .from("dlp_classifiers")
      .select("code, name, pattern, validator, default_severity, default_action")
      .eq("is_active", true);

    // Fetch active policies for this company
    let policies: any[] = [];
    if (keyRow.company_id) {
      const { data: policyRows } = await supabase
        .from("dlp_policies")
        .select(
          "id, name, classifier_id, custom_pattern, keywords, severity, action, scope, is_active"
        )
        .eq("company_id", keyRow.company_id)
        .eq("is_active", true);

      if (policyRows && policyRows.length > 0) {
        // Resolve classifier codes
        const classifierIds = policyRows.map((p) => p.classifier_id).filter(Boolean);
        const codeMap = new Map<string, string>();
        if (classifierIds.length > 0) {
          const { data: cls } = await supabase
            .from("dlp_classifiers")
            .select("id, code")
            .in("id", classifierIds);
          for (const c of cls || []) codeMap.set(c.id, c.code);
        }
        policies = policyRows.map((p) => ({
          id: p.id,
          name: p.name,
          classifier_code: p.classifier_id ? codeMap.get(p.classifier_id) : null,
          custom_pattern: p.custom_pattern,
          keywords: p.keywords,
          severity: p.severity,
          action: p.action,
          scope: p.scope,
          is_active: p.is_active,
        }));
      }
    }

    // Fingerprints de documento cadastrados em /admin/dlp/fingerprints. Sem
    // isso o matcher local do agente nao tem com o que comparar e a feature
    // nunca dispara. So o hash sai daqui: o texto original do documento nao
    // trafega nem fica no agente.
    const { data: fingerprints } = await supabase
      .from("dlp_fingerprints")
      .select(
        "id, document_name, document_type, chunk_hash, chunk_index, total_chunks, severity, action"
      )
      .eq("company_id", keyRow.company_id)
      .eq("is_active", true)
      .limit(FINGERPRINT_ROW_LIMIT);

    const screenCapture = await loadScreenCapturePolicy(supabase, keyRow.company_id);
    const companyName = await loadCompanyName(supabase, keyRow.company_id);

    return new Response(
      JSON.stringify({
        classifiers: classifiers || [],
        policies,
        fingerprints: fingerprints || [],
        // Politica de privacidade da captura: o agente so redigia nada porque
        // `blur_sensitive` existia em `monitoring_settings` sem consumidor.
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
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

/** `blur_sensitive` da chave `screen_capture`, com default FECHADO. */
async function loadScreenCapturePolicy(
  supabase: SupabaseClient,
  companyId: string | null
): Promise<{ blur_sensitive: boolean; interval_minutes: number | null }> {
  const query = supabase
    .from("monitoring_settings")
    .select("setting_value, company_id")
    .eq("setting_key", "screen_capture");

  // Politica da empresa vence a global (company_id NULL).
  const { data } = companyId
    ? await query.or(`company_id.eq.${companyId},company_id.is.null`)
    : await query.is("company_id", null);

  const rows = (data || []) as Array<{
    setting_value: Record<string, unknown> | null;
    company_id: string | null;
  }>;
  const escolhida = rows.find((r) => r.company_id === companyId) ?? rows[0];
  const valor = escolhida?.setting_value || {};

  return {
    blur_sensitive: valor.blur_sensitive === true,
    interval_minutes: typeof valor.interval_minutes === "number" ? valor.interval_minutes : null,
  };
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
