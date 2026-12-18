import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { dispatchDlpAlerts, type DlpIncidentLike } from "../_shared/dlpAlert.ts";
import { blocosDeInsert, idUuid, normalizarRemessa, resumoDaRemessa } from "./incidentRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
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
    const agentKey = req.headers.get("x-agent-key");
    if (!agentKey) {
      return json({ error: "Missing x-agent-key" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // O `error` era ignorado: banco fora respondia 401 "Invalid agent key" e o
    // agente passava a achar que a chave tinha sido revogada.
    const { data: keyRow, error: keyError } = await supabase
      .from("agent_keys")
      .select("id, company_id, employee_name, device_name, is_active")
      .eq("agent_key", agentKey)
      .maybeSingle();

    if (keyError) {
      console.error("dlp-incident-report agent key:", keyError.message);
      return json({ error: "agent_key_lookup_failed" }, 503);
    }

    if (!keyRow || !keyRow.is_active) {
      return json({ error: "Invalid agent key" }, 401);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return json({ error: "invalid_json" }, 400);
    }

    const bruto = Array.isArray(body) ? body : [body];
    const remessa = normalizarRemessa(
      bruto,
      {
        company_id: idUuid(keyRow.company_id) ?? null,
        employee_name: keyRow.employee_name,
        device_name: keyRow.device_name,
      },
      Date.now(),
      idUuid(keyRow.id)
    );

    if (remessa.linhas.length === 0) {
      return json(
        { ok: false, inserted: 0, discarded: remessa.descartados, reasons: ["no_valid_entries"] },
        400
      );
    }

    // Insert em blocos: um lote gigante estourava o tempo da edge e perdia a
    // remessa inteira. Bloco que falha nao impede os demais de gravar.
    const inseridos: { id: string; severity: string | null; classifier_code: string | null }[] = [];
    let erroDeGravacao = false;
    for (const bloco of blocosDeInsert(
      remessa.linhas.map((l) => ({ ...l, agent_key_id: remessa.agentKeyId }))
    )) {
      const { data, error } = await supabase
        .from("dlp_incidents")
        .insert(bloco)
        .select("id, severity, classifier_code");
      if (error) {
        erroDeGravacao = true;
        console.error("dlp-incident-report insert:", error.message);
        continue;
      }
      for (const row of data ?? []) {
        inseridos.push(
          row as { id: string; severity: string | null; classifier_code: string | null }
        );
      }
    }

    // Trilha de redacao: antes o erro era descartado e a prova de redacao
    // sumia em silencio.
    let erroDeLog = false;
    if (inseridos.length > 0) {
      const logRows = inseridos.map((row, idx) => ({
        company_id: remessa.linhas[idx]?.company_id ?? null,
        incident_id: row.id,
        classifier_code: row.classifier_code || "UNKNOWN",
        action: remessa.linhas[idx]?.action_taken ?? "alert",
        bbox_count: 0,
      }));
      const { error: logError } = await supabase.from("dlp_redaction_log").insert(logRows);
      if (logError) {
        erroDeLog = true;
        console.error("dlp-incident-report redaction log:", logError.message);
      }
    }

    // Severidade high/critical dispara `process-violation-alert` (e-mail do
    // gestor, Slack, webhook e auditoria). Falha de alerta nao derruba a
    // ingestao, mas agora aparece na resposta em vez de sumir.
    const alertResult = await dispatchDlpAlerts(
      (fn, payload) => supabase.functions.invoke(fn, { body: payload }),
      inseridos.map((row, idx) => ({
        ...(remessa.linhas[idx] as DlpIncidentLike),
        id: row.id,
        severity: row.severity,
        classifier_code: row.classifier_code,
      }))
    );
    if (alertResult.errors.length > 0) {
      console.error("dlp-incident-report alertas:", alertResult.errors.slice(0, 3).join("; "));
    }

    const { http, body: resposta } = resumoDaRemessa({
      gravados: inseridos.length,
      descartados: remessa.descartados,
      alertas: alertResult.alerted,
      erroDeGravacao,
      erroDeLog,
      erroDeAlerta: alertResult.errors.length > 0,
    });

    return json(resposta, http);
  } catch (err) {
    console.error("dlp-incident-report error", err);
    return json({ error: "Internal server error" }, 500);
  }
});
