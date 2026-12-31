// Contrato de entrada da edge que valida a chave do agente desktop.
//
// Esta edge e a porta de entrada do coletor: se ela aceitar um corpo que nao
// deveria, o agente entra; se recusar um que deveria, o agente para de reportar
// e o cliente fica sem monitoramento sem ninguem perceber.
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { ValidateKeySchema } from "./index.ts";

Deno.test("validate-agent-key: aceita o payload minimo do agente", () => {
  const r = ValidateKeySchema.safeParse({ agentKey: "chave-valida-123" });
  assertEquals(r.success, true);
});

Deno.test("validate-agent-key: aceita deviceInfo junto da chave", () => {
  const r = ValidateKeySchema.safeParse({
    agentKey: "chave-valida-123",
    deviceInfo: { hostname: "PC-01", os: "Windows 11" },
  });
  assertEquals(r.success, true);
  if (r.success) {
    assertEquals(r.data.deviceInfo, { hostname: "PC-01", os: "Windows 11" });
  }
});

Deno.test("validate-agent-key: chave vazia e recusada", () => {
  const r = ValidateKeySchema.safeParse({ agentKey: "" });
  assertEquals(r.success, false);
});

Deno.test("validate-agent-key: corpo sem agentKey e recusado", () => {
  assertEquals(ValidateKeySchema.safeParse({}).success, false);
  assertEquals(ValidateKeySchema.safeParse({ deviceInfo: {} }).success, false);
});

Deno.test("validate-agent-key: agentKey de tipo errado e recusado", () => {
  // Um numero chegando aqui viraria `.eq("agent_key", 123)` no banco.
  assertEquals(ValidateKeySchema.safeParse({ agentKey: 123 }).success, false);
  assertEquals(ValidateKeySchema.safeParse({ agentKey: null }).success, false);
});

Deno.test("validate-agent-key: deviceInfo de tipo errado e recusado", () => {
  assertEquals(ValidateKeySchema.safeParse({ agentKey: "k", deviceInfo: "texto" }).success, false);
  assertEquals(ValidateKeySchema.safeParse({ agentKey: "k", deviceInfo: [] }).success, false);
});

Deno.test("validate-agent-key: campos extras nao entram no resultado validado", () => {
  // O corpo vem do cliente. Se um campo extra passasse adiante, alguem poderia
  // tentar injetar `company_id` e trocar de tenant.
  const r = ValidateKeySchema.safeParse({
    agentKey: "chave-valida-123",
    company_id: "outro-tenant",
  });
  assertEquals(r.success, true);
  if (r.success) {
    assertEquals("company_id" in r.data, false);
  }
});
