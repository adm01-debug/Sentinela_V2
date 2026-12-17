import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import { buildIceServers } from "../_shared/iceServers.ts";
import {
  CONSENT_WINDOW_MS,
  isEndReason,
  isMetrics,
  isSessionOverMaxDuration,
  isSessionUsable,
  MAX_SESSION_MS,
} from "../_shared/liveViewSessions.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import {
  consentimentoPermiteAtivar,
  motivoDeEncerramento,
  permiteNovaDecisao,
  podeReativar,
} from "./agentRules.ts";

/**
 * Lado-agente do Live View.
 *
 * O front (`live-view-authorize` + `useLiveViewSession`) ja fala SDP/ICE por
 * broadcast no Realtime, mas o agente desktop nao tem JWT: ele so tem a Agent
 * Key. Sem esta edge o agente nao conseguia (a) descobrir o proprio `agent_id`,
 * (b) validar que a sessao pedida e dele, (c) gravar `status`/`consent_*`/
 * `started_at`/`ended_at` — `live_view_sessions` tem RLS que aceita apenas
 * admin da mesma empresa. O contrato em `docs/agent/live-view.md` pedia
 * exatamente isso e nada existia.
 *
 * Devolver a publishable/anon key no handshake nao expoe segredo: essa chave ja
 * vai no bundle web para qualquer navegador e e ela que autoriza o canal
 * publico `live-view:{agent_id}`. O service role nunca sai daqui.
 */

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const TURN_CREDENTIALS = Deno.env.get("TURN_CREDENTIALS");

interface RequestBody {
  action?: unknown;
  session_id?: unknown;
  state?: unknown;
  reason?: unknown;
  end_reason?: unknown;
  metrics?: unknown;
}

const ACTIONS = ["handshake", "validate", "consent", "active", "ended", "metrics"] as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const agentKey = req.headers.get("x-agent-key");
    if (!agentKey) return json({ error: "unauthorized" }, 401);

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    const { data: agent, error: agentErr } = await admin
      .from("agent_keys")
      .select("id, company_id, employee_name, is_active")
      .eq("agent_key", agentKey)
      .eq("is_active", true)
      .maybeSingle();

    if (agentErr || !agent) return json({ error: "invalid_agent_key" }, 401);

    // Heartbeat de metricas a cada 5 s da ~12 req/min; 120 cobre folga sem
    // deixar uma chave vazada inundar o banco.
    const limit = await checkRateLimit(agent.id, "live-view-agent", 120, 60);
    if (!limit.allowed) return json({ error: "rate_limit" }, 429);

    const body = (await req.json().catch(() => ({}))) as RequestBody;
    const action = body.action;
    if (typeof action !== "string" || !(ACTIONS as readonly string[]).includes(action)) {
      return json({ error: "invalid_action" }, 400);
    }

    if (action === "handshake") {
      const { data: open } = await admin
        .from("live_view_sessions")
        .select("id, status, consent_state, created_at, started_at")
        .eq("agent_id", agent.id)
        .in("status", ["pending", "active"])
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const ice = buildIceServers(TURN_CREDENTIALS);
      if (ice.skipped > 0) {
        console.warn(`TURN_CREDENTIALS: ${ice.skipped} entrada(s) sem urls ignorada(s)`);
      }
      if (ice.error) {
        console.warn(`TURN_CREDENTIALS invalido: ${ice.error}`);
      }

      return json({
        agent_id: agent.id,
        company_id: agent.company_id,
        employee_name: agent.employee_name,
        channel: `live-view:${agent.id}`,
        realtime: { url: SUPABASE_URL, publishable_key: ANON_KEY, vsn: "1.0.0" },
        ice_servers: ice.servers,
        consent_window_ms: CONSENT_WINDOW_MS,
        max_session_ms: MAX_SESSION_MS,
        open_session: open ?? null,
      });
    }

    const sessionId = body.session_id;
    if (typeof sessionId !== "string" || sessionId.length === 0) {
      return json({ error: "session_id_required" }, 400);
    }

    const { data: session, error: sessionErr } = await admin
      .from("live_view_sessions")
      .select(
        "id, agent_id, company_id, status, consent_state, consent_granted, created_at, started_at, ended_at, end_reason"
      )
      .eq("id", sessionId)
      .maybeSingle();

    if (sessionErr) return json({ error: "session_lookup_failed" }, 500);

    const usability = isSessionUsable(session, agent);
    if (!usability.usable) {
      await audit(admin, session?.company_id ?? agent.company_id, sessionId, "agent.rejected", {
        reason: usability.reason ?? null,
      });
      return json({ usable: false, reason: usability.reason }, 200);
    }

    const now = new Date().toISOString();

    if (action === "validate") {
      const expired = isSessionOverMaxDuration({
        status: session!.status,
        started_at: session!.started_at,
      });
      return json({
        usable: !expired,
        reason: expired ? "max_duration" : undefined,
        session: {
          id: session!.id,
          status: session!.status,
          consent_state: session!.consent_state,
          consent_granted: session!.consent_granted,
          created_at: session!.created_at,
        },
        consent_window_ms: CONSENT_WINDOW_MS,
        max_session_ms: MAX_SESSION_MS,
      });
    }

    if (action === "consent") {
      const state = body.state;
      if (state !== "granted" && state !== "denied") {
        return json({ error: "invalid_state" }, 400);
      }
      const reason = typeof body.reason === "string" ? body.reason.slice(0, 200) : null;

      const decisao = permiteNovaDecisao(session!.consent_state, session!.status);
      if (!decisao.permitido) {
        return json({ ok: false, reason: decisao.motivo }, 409);
      }

      const { error: updErr } = await admin
        .from("live_view_sessions")
        .update({
          consent_state: state,
          consent_reason: reason,
          consent_decided_at: now,
          consent_granted: state === "granted",
          ...(state === "denied"
            ? { status: "denied", ended_at: now, end_reason: "user_denied" }
            : {}),
        })
        .eq("id", sessionId);
      if (updErr) return json({ error: "consent_update_failed", detail: updErr.message }, 500);

      await audit(admin, session!.company_id, sessionId, `consent.${state}`, {
        reason,
        decided_at: now,
      });
      return json({ ok: true, state });
    }

    if (action === "active") {
      if (!consentimentoPermiteAtivar(session!.consent_state, session!.consent_granted)) {
        return json({ error: "consent_required", consent_state: session!.consent_state }, 409);
      }
      const reativacao = podeReativar(session!.status, session!.ended_at);
      if (!reativacao.pode) {
        return json({ ok: false, reason: reativacao.motivo }, 409);
      }
      const { error: updErr } = await admin
        .from("live_view_sessions")
        .update({ status: "active", started_at: session!.started_at ?? now, ended_at: null })
        .eq("id", sessionId);
      if (updErr) return json({ error: "active_update_failed", detail: updErr.message }, 500);

      await audit(admin, session!.company_id, sessionId, "session.active", { started_at: now });
      return json({ ok: true });
    }

    if (action === "ended") {
      const endReason = isEndReason(body.end_reason) ? body.end_reason : "viewer_stopped";
      const encerramento = motivoDeEncerramento(
        session!.status,
        session!.ended_at,
        session!.end_reason,
        endReason
      );
      if (encerramento.jaEncerrada) {
        return json({ ok: true, end_reason: encerramento.motivo, already: true });
      }
      const { error: updErr } = await admin
        .from("live_view_sessions")
        .update({ status: "ended", ended_at: now, end_reason: endReason })
        .eq("id", sessionId);
      if (updErr) return json({ error: "end_update_failed", detail: updErr.message }, 500);

      await audit(admin, session!.company_id, sessionId, "session.ended", { reason: endReason });
      return json({ ok: true, end_reason: endReason });
    }

    // action === 'metrics'
    const metrics = isMetrics(body.metrics) ? body.metrics : null;
    if (!metrics) return json({ error: "invalid_metrics" }, 400);

    if (isSessionOverMaxDuration({ status: session!.status, started_at: session!.started_at })) {
      await admin
        .from("live_view_sessions")
        .update({ status: "ended", ended_at: now, end_reason: "max_duration" })
        .eq("id", sessionId);
      await audit(admin, session!.company_id, sessionId, "session.ended", {
        reason: "max_duration",
      });
      // O agente derruba track e overlay ao receber `stop`: quem manda no teto
      // de 30 min e o backend, nao o relogio de uma maquina do colaborador.
      return json({ ok: true, stop: true, end_reason: "max_duration" });
    }

    await audit(admin, session!.company_id, sessionId, "session.metrics", metrics);
    return json({ ok: true });
  } catch (e) {
    console.error("live-view-agent:", e);
    return json({ error: "internal" }, 500);
  }
});

async function audit(
  admin: SupabaseClient,
  companyId: string,
  sessionId: string,
  event: string,
  payload: Record<string, unknown>
): Promise<void> {
  try {
    await admin.from("live_view_audit").insert({
      session_id: sessionId,
      company_id: companyId,
      event,
      payload,
    });
  } catch (e) {
    // Auditoria nunca derruba a sessao; fica no log do isolate.
    console.error("live-view-agent audit falhou:", event, e);
  }
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
