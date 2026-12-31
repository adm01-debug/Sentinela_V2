import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { decideResponse, isencaoVigente } from "./responsePlaybook.ts";

const agora = new Date("2026-12-23T12:00:00Z");

Deno.test("severidade baixa nao dispara playbook", () => {
  const d = decideResponse({ severity: "low", settings: { autoSuspend: true }, now: agora });
  assertEquals(d.action, "below_threshold");
  assertEquals(d.suspend, false);
});

Deno.test("severidade nao informada nao dispara playbook", () => {
  const d = decideResponse({ severity: null, settings: { autoSuspend: true }, now: agora });
  assertEquals(d.action, "below_threshold");
});

Deno.test("isencao vigente vence a severidade critica", () => {
  const d = decideResponse({
    severity: "critical",
    employeeId: "emp-1",
    exemption: { expires_at: "2027-01-31T00:00:00Z" },
    settings: { autoSuspend: true },
    now: agora,
  });
  assertEquals(d.action, "exempt");
  assertEquals(d.suspend, false);
});

Deno.test("isencao vencida nao protege", () => {
  const d = decideResponse({
    severity: "high",
    employeeId: "emp-1",
    exemption: { expires_at: "2026-11-01T00:00:00Z" },
    settings: { autoSuspend: true },
    now: agora,
  });
  assertEquals(d.action, "suspended");
  assertEquals(d.suspend, true);
});

Deno.test("sem flag de auto-suspensao pede confirmacao em vez de agir", () => {
  const d = decideResponse({ severity: "critical", employeeId: "emp-1", now: agora });
  assertEquals(d.action, "requires_confirmation");
  assertEquals(d.suspend, false);
});

Deno.test("com auto-suspensao ligada mas sem vinculo nao suspende", () => {
  const d = decideResponse({
    severity: "critical",
    employeeId: null,
    settings: { autoSuspend: true },
    now: agora,
  });
  assertEquals(d.action, "not_linked");
  assertEquals(d.suspend, false);
});

Deno.test("auto-suspensao ligada e vinculo resolvido suspende", () => {
  const d = decideResponse({
    severity: "high",
    employeeId: "emp-1",
    settings: { autoSuspend: true },
    now: agora,
  });
  assertEquals(d.action, "suspended");
  assertEquals(d.suspend, true);
});

Deno.test("lista de gatilhos customizada e respeitada", () => {
  const d = decideResponse({
    severity: "medium",
    employeeId: "emp-1",
    settings: { autoSuspend: true, severities: ["medium", "critical"] },
    now: agora,
  });
  assertEquals(d.action, "suspended");

  const semGatilho = decideResponse({
    severity: "high",
    employeeId: "emp-1",
    settings: { autoSuspend: true, severities: ["critical"] },
    now: agora,
  });
  assertEquals(semGatilho.action, "below_threshold");
});

Deno.test("isencao sem prazo vale e sem registro nao vale", () => {
  assertEquals(isencaoVigente({ expires_at: null }), true);
  assertEquals(isencaoVigente(null), false);
  assertEquals(isencaoVigente(undefined), false);
});
