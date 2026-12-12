import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  CONSENT_WINDOW_MS,
  isEndReason,
  isMetrics,
  isSessionOverMaxDuration,
  isSessionUsable,
  MAX_SESSION_MS,
} from "./liveViewSessions.ts";

const AGENT = { id: "agent-1", company_id: "company-1" };

function session(overrides: Record<string, unknown> = {}) {
  return {
    agent_id: AGENT.id,
    company_id: AGENT.company_id,
    status: "pending",
    created_at: new Date().toISOString(),
    started_at: null,
    ...overrides,
  } as {
    agent_id: string;
    company_id: string;
    status: string;
    created_at: string;
    started_at: string | null;
  };
}

Deno.test("live view: aceita sessao pendente recente do proprio agente", () => {
  assertEquals(isSessionUsable(session(), AGENT).usable, true);
});

Deno.test("live view: recusa sessao inexistente", () => {
  const result = isSessionUsable(null, AGENT);
  assertEquals(result.usable, false);
  assertEquals(result.reason, "session_not_found");
});

Deno.test("live view: recusa sessao de outro agente", () => {
  const result = isSessionUsable(session({ agent_id: "agent-2" }), AGENT);
  assertEquals(result.usable, false);
  assertEquals(result.reason, "session_other_agent");
});

Deno.test("live view: recusa sessao de outra empresa", () => {
  const result = isSessionUsable(session({ company_id: "company-2" }), AGENT);
  assertEquals(result.usable, false);
  assertEquals(result.reason, "session_other_company");
});

Deno.test("live view: recusa sessao pending expirada (offer antigo ou replay)", () => {
  const created = new Date(Date.now() - CONSENT_WINDOW_MS - 1000).toISOString();
  const result = isSessionUsable(session({ created_at: created }), AGENT);
  assertEquals(result.usable, false);
  assertEquals(result.reason, "session_expired");
});

Deno.test("live view: aceita sessao active ainda dentro do teto", () => {
  const started = new Date(Date.now() - 60_000).toISOString();
  const result = isSessionUsable(session({ status: "active", started_at: started }), AGENT);
  assertEquals(result.usable, true);
});

Deno.test("live view: recusa sessao encerrada, negada ou com erro", () => {
  assertEquals(isSessionUsable(session({ status: "ended" }), AGENT).reason, "session_ended");
  assertEquals(isSessionUsable(session({ status: "denied" }), AGENT).reason, "session_denied");
  assertEquals(isSessionUsable(session({ status: "error" }), AGENT).reason, "session_error");
});

Deno.test("live view: teto de 30 min so vale para sessao active", () => {
  const started = new Date(Date.now() - MAX_SESSION_MS - 1000).toISOString();
  assertEquals(isSessionOverMaxDuration({ status: "active", started_at: started }), true);
  assertEquals(isSessionOverMaxDuration({ status: "pending", started_at: started }), false);
  assertEquals(isSessionOverMaxDuration({ status: "active", started_at: null }), false);
});

Deno.test("live view: end_reason fora da lista e descartado", () => {
  assertEquals(isEndReason("os_stopped"), true);
  assertEquals(isEndReason("hackeado"), false);
  assertEquals(isEndReason(undefined), false);
});

Deno.test("live view: metricas aceitam apenas escalares", () => {
  assertEquals(isMetrics({ fps: 24, bitrateKbps: 1200, cpu: 8, monitorIndex: 0 }), true);
  assertEquals(isMetrics({ fps: { nested: true } }), false);
  assertEquals(isMetrics({}), false);
  assertEquals(isMetrics([]), false);
  assertEquals(isMetrics(null), false);
});
