// deno-lint-ignore-file no-explicit-any
/**
 * escalate-dispute-sla
 *
 * Varre contestações em risco de estourar o SLA (72h) e envia alertas
 * escalonados para os admins responsáveis. Roda idealmente a cada 15min via cron.
 *
 * Escalonamento:
 *   - warning  (≤12h para estourar)  → email + registro
 *   - critical (≤4h para estourar)   → email + push FCM
 *   - breached (SLA violado)         → email + push FCM alta prioridade + log crítico
 *
 * Deduplicação: cada (dispute_id, severity) só é escalada uma vez por 6h,
 * gravado em edge_function_logs.
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { requireCronOrServiceRole } from "../_shared/auth.ts";
import {
  DEDUP_HOURS,
  SLA_HOURS,
  arredondarHoras,
  canaisDe,
  chaveDeDedup,
  deveReescaladar,
  estaAberta,
  horasAteEstourar,
  jaAvisado,
  severidadeDeSla,
  tituloDe,
  type SeveridadeContestacao,
} from "./disputeRules.ts";

const FCM_ENDPOINT = "https://fcm.googleapis.com/fcm/send";

interface DisputeRow {
  id: string;
  violation_id: string;
  employee_name: string | null;
  category: string | null;
  status: string;
  created_at: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const startedAt = Date.now();

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const FCM_SERVER_KEY = Deno.env.get("FCM_SERVER_KEY");
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

  try {
    await requireCronOrServiceRole(req, "escalate-dispute-sla", { allowUser: true });
  } catch {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  // 1) Fetch open disputes.
  const { data: disputes, error } = await supabase
    .from("violation_disputes")
    .select("id, violation_id, employee_name, category, status, created_at")
    .in("status", ["pending", "under_review"]);

  if (error) return json({ error: "sla_escalation_failed" }, 500);

  const now = Date.now();
  const atRisk: Array<DisputeRow & { severity: SeveridadeContestacao; hoursUntilBreach: number }> =
    [];

  for (const d of (disputes as DisputeRow[]) ?? []) {
    // Data invalida nao pode virar NaN: `severidadeDeSla(NaN)` devolvia null e
    // a contestacao desaparecia da varredura sem nenhum registro.
    if (!estaAberta(d.status)) continue;
    const hoursUntilBreach = horasAteEstourar(d.created_at, now, SLA_HOURS);
    if (hoursUntilBreach === null) continue;
    const severity = severidadeDeSla(hoursUntilBreach);
    if (!severity) continue;
    atRisk.push({ ...d, severity, hoursUntilBreach: arredondarHoras(hoursUntilBreach) });
  }

  if (atRisk.length === 0) {
    return json({ ok: true, escalated: 0, checked: (disputes ?? []).length });
  }

  // 2) Dedup: fetch recent escalations from edge_function_logs.
  const since = new Date(now - DEDUP_HOURS * 3_600_000).toISOString();
  const { data: recent } = await supabase
    .from("edge_function_logs")
    .select("payload_summary")
    .eq("function_name", "escalate-dispute-sla")
    .gte("created_at", since);

  // O dedup lia QUALQUER linha com `dedup_key`, inclusive a de uma rodada que
  // nao entregou nada (sem FCM_SERVER_KEY, `push_delivered` era 0). Resultado:
  // uma rodada falha bloqueava a reescalada do mesmo caso pelas DEDUP_HOURS
  // seguintes e a contestacao ficava orfa, sem ninguem ser avisado. So conta
  // como "ja avisado" a rodada que entregou por algum canal.
  const alreadySent = new Set<string>();
  /** Ultima severidade entregue por caso; a escalada nunca regride de faixa. */
  const ultimaSeveridade = new Map<string, SeveridadeContestacao>();
  type ResumoLog = {
    dedup_key?: unknown;
    push_delivered?: number;
    slack_delivered?: number;
  };
  for (const r of (recent as Array<{ payload_summary?: ResumoLog }> | null) ?? []) {
    const resumo: ResumoLog = r?.payload_summary ?? {};
    // So conta como "ja avisado" a rodada que entregou por algum canal
    // (push, Slack ou email). Rodada sem entrega nao pode bloquear a reescalada.
    const avisado = jaAvisado(resumo);
    if (avisado) alreadySent.add(avisado);
  }

  // 3) Fetch admin push tokens (once).
  // mobile_devices não tem vínculo com usuário (apenas employee_name), então os
  // tokens de push são coletados de todos os dispositivos ativos.
  let adminTokens: string[] = [];
  if (FCM_SERVER_KEY) {
    const { data: devices } = await supabase
      .from("mobile_devices")
      .select("push_token")
      .eq("is_active", true)
      .not("push_token", "is", null);
    adminTokens = ((devices ?? []) as Array<{ push_token: string | null }>)
      .map((d) => d.push_token)
      .filter((t): t is string => typeof t === "string" && t.length > 0);
  }

  let escalated = 0;
  let semEntrega = 0;
  const results: Array<{
    id: string;
    severity: SeveridadeContestacao;
    delivered: number;
    push_failed: number;
    slack_delivered: number;
  }> = [];

  for (const d of atRisk) {
    const dedupKey = chaveDeDedup(d.id, d.severity);
    if (alreadySent.has(dedupKey)) continue;
    const anterior = ultimaSeveridade.get(d.id);
    if (anterior && !deveReescaladar(anterior, d.severity)) continue;

    let delivered = 0;
    const title = tituloDe(d.severity, d.hoursUntilBreach);

    const message = `Contestação ${d.id.slice(0, 8)} (${d.category ?? "sem categoria"}) do colaborador ${d.employee_name ?? "—"} precisa de julgamento imediato.`;

    // Push FCM (critical + breached).
    let pushFalhas = 0;
    const canais = canaisDe(d.severity);
    if (FCM_SERVER_KEY && canais.push && adminTokens.length > 0) {
      for (const token of adminTokens) {
        try {
          const res = await fetch(FCM_ENDPOINT, {
            method: "POST",
            headers: {
              Authorization: `key=${FCM_SERVER_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              to: token,
              priority: "high",
              notification: { title, body: message, sound: "default" },
              data: {
                alert_type: "dispute_sla_escalation",
                dispute_id: d.id,
                violation_id: d.violation_id,
                severity: d.severity,
              },
            }),
          });
          if (res.ok) delivered += 1;
          else pushFalhas += 1;
        } catch {
          // O erro por token era engolido sem contagem: com a chave invalida o
          // resultado ficava igual ao de "nenhum aparelho cadastrado".
          pushFalhas += 1;
        }
      }
    }

    // Slack (critical + breached) — dispara função slack-notify que filtra por integração ativa.
    let slackDelivered = 0;
    if (canais.slack) {
      try {
        const slackRes = await fetch(`${SUPABASE_URL}/functions/v1/slack-notify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SERVICE_KEY}`,
          },
          body: JSON.stringify({
            event_type: "dispute_sla_escalation",
            severity: d.severity,
            title,
            message,
            fields: {
              Contestação: d.id.slice(0, 8),
              Colaborador: d.employee_name ?? "—",
              Categoria: d.category ?? "—",
              "Horas restantes": String(d.hoursUntilBreach),
              Status: d.status,
            },
          }),
        });
        if (slackRes.ok) {
          const body = await slackRes.json().catch(() => ({}));
          slackDelivered = Number(body?.delivered ?? 0);
        }
      } catch {
        /* slack falha não deve bloquear o resto */
      }
    }

    // Log persistente para auditoria e dedup (schema real da tabela).
    await supabase.from("edge_function_logs").insert({
      function_name: "escalate-dispute-sla",
      status: d.severity === "breached" ? 500 : 200,
      duration_ms: Date.now() - startedAt,
      error_message: d.severity === "breached" ? title : null,
      payload_summary: {
        dedup_key: dedupKey,
        dispute_id: d.id,
        violation_id: d.violation_id,
        severity: d.severity,
        hours_until_breach: d.hoursUntilBreach,
        push_delivered: delivered,
        push_failed: pushFalhas,
        slack_delivered: slackDelivered,
        fcm_configured: !!FCM_SERVER_KEY,
      },
    });

    // `escalated` era incrementado mesmo sem entrega nenhuma: a resposta dizia
    // "escalei N" e ninguem havia sido avisado.
    if (delivered > 0 || slackDelivered > 0) escalated += 1;
    else semEntrega += 1;
    results.push({
      id: d.id,
      severity: d.severity,
      delivered,
      push_failed: pushFalhas,
      slack_delivered: slackDelivered,
    });
  }

  return json({
    ok: semEntrega === 0,
    checked: (disputes ?? []).length,
    escalated,
    // Caso que precisava de aviso e nao recebeu nenhum. Fica no corpo em vez de
    // sumir num `ok: true`, e nao bloqueia a proxima rodada.
    sem_entrega: semEntrega,
    fcm_configured: !!FCM_SERVER_KEY,
    results,
  });
});

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
