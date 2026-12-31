import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  agentCollectorSchema,
  checkGeofenceSchema,
  createValidationErrorResponse,
  getApiVersion,
  mobileCollectorSchema,
  processViolationAlertSchema,
  requestOvertimeSchema,
  sendRateLimitAlertSchema,
  sendWebhookSchemaV1,
  sendWebhookSchemaV2,
  sendWhatsAppSchema,
  validateInput,
} from "./validation.ts";

const UUID = "123e4567-e89b-42d3-a456-426614174000";

Deno.test("geofence aceita as bordas exatas do globo", () => {
  assertEquals(
    checkGeofenceSchema.safeParse({ employee_id: UUID, latitude: 90, longitude: 180 }).success,
    true
  );
  assertEquals(
    checkGeofenceSchema.safeParse({ employee_id: UUID, latitude: -90, longitude: -180 }).success,
    true
  );
});

Deno.test("geofence rejeita coordenada fora do globo", () => {
  assertEquals(
    checkGeofenceSchema.safeParse({ employee_id: UUID, latitude: 90.0001, longitude: 0 }).success,
    false
  );
  assertEquals(
    checkGeofenceSchema.safeParse({ employee_id: UUID, latitude: 0, longitude: 180.0001 }).success,
    false
  );
});

Deno.test("geofence rejeita employee_id que nao e UUID", () => {
  assertEquals(
    checkGeofenceSchema.safeParse({ employee_id: "emp-1", latitude: 0, longitude: 0 }).success,
    false
  );
});

Deno.test("accuracy precisa ser positiva — zero e negativo nao passam", () => {
  assertEquals(
    checkGeofenceSchema.safeParse({ employee_id: UUID, latitude: 0, longitude: 0, accuracy: 0 })
      .success,
    false
  );
  assertEquals(
    checkGeofenceSchema.safeParse({ employee_id: UUID, latitude: 0, longitude: 0, accuracy: -1 })
      .success,
    false
  );
  assertEquals(
    checkGeofenceSchema.safeParse({ employee_id: UUID, latitude: 0, longitude: 0, accuracy: 0.5 })
      .success,
    true
  );
});

Deno.test("WhatsApp exige message OU template_name", () => {
  const soNumero = { to: "5511999999999" };
  assertEquals(
    sendWhatsAppSchema.safeParse(soNumero).success,
    false,
    "sem nenhum dos dois nao passa"
  );
  assertEquals(sendWhatsAppSchema.safeParse({ ...soNumero, message: "oi" }).success, true);
  assertEquals(
    sendWhatsAppSchema.safeParse({ ...soNumero, template_name: "boas_vindas" }).success,
    true
  );
});

Deno.test("WhatsApp limita o numero entre 10 e 15 digitos", () => {
  assertEquals(
    sendWhatsAppSchema.safeParse({ to: "123456789", message: "x" }).success,
    false,
    "9 digitos e curto"
  );
  assertEquals(
    sendWhatsAppSchema.safeParse({ to: "1234567890123456", message: "x" }).success,
    false,
    "16 digitos e longo"
  );
  assertEquals(sendWhatsAppSchema.safeParse({ to: "1234567890", message: "x" }).success, true);
  assertEquals(sendWhatsAppSchema.safeParse({ to: "123456789012345", message: "x" }).success, true);
});

Deno.test("WhatsApp corta mensagem acima de 4096 caracteres", () => {
  const to = "5511999999999";
  assertEquals(sendWhatsAppSchema.safeParse({ to, message: "a".repeat(4096) }).success, true);
  assertEquals(sendWhatsAppSchema.safeParse({ to, message: "a".repeat(4097) }).success, false);
});

Deno.test("sendWebhookSchemaV1 da retry_count = 0 quando ausente", () => {
  const r = sendWebhookSchemaV1.safeParse({ webhook_id: UUID });
  assertEquals(r.success, true);
  // O comentario no codigo avisa: sem retry_count no schema, retry_count + 1 vira NaN.
  assertEquals(r.success && r.data.retry_count, 0);
});

Deno.test("sendWebhookSchemaV1 rejeita retry_count fora de 0..10", () => {
  assertEquals(sendWebhookSchemaV1.safeParse({ webhook_id: UUID, retry_count: 11 }).success, false);
  assertEquals(sendWebhookSchemaV1.safeParse({ webhook_id: UUID, retry_count: -1 }).success, false);
  assertEquals(
    sendWebhookSchemaV1.safeParse({ webhook_id: UUID, retry_count: 3.5 }).success,
    false,
    "nao inteiro"
  );
});

Deno.test("v2 exige event_type, v1 nao", () => {
  assertEquals(sendWebhookSchemaV1.safeParse({ webhook_id: UUID }).success, true);
  assertEquals(sendWebhookSchemaV2.safeParse({ webhook_id: UUID }).success, false);
  assertEquals(
    sendWebhookSchemaV2.safeParse({ webhook_id: UUID, event_type: "violacao" }).success,
    true
  );
});

Deno.test("violacao aceita so os 4 niveis e os 4 canais conhecidos", () => {
  const base = {
    violation_id: UUID,
    employee_id: UUID,
    violation_type: "acesso",
    severity: "high",
  };
  assertEquals(processViolationAlertSchema.safeParse(base).success, true);
  assertEquals(
    processViolationAlertSchema.safeParse({ ...base, severity: "urgente" }).success,
    false
  );
  assertEquals(
    processViolationAlertSchema.safeParse({ ...base, notify_channels: ["email", "slack"] }).success,
    false
  );
  assertEquals(
    processViolationAlertSchema.safeParse({ ...base, notify_channels: ["email", "whatsapp"] })
      .success,
    true
  );
});

Deno.test("hora extra exige motivo de pelo menos 10 caracteres", () => {
  const base = {
    employee_id: UUID,
    requested_date: "2026-12-18",
    start_time: "18:00",
    end_time: "20:00",
  };
  assertEquals(requestOvertimeSchema.safeParse({ ...base, reason: "curto" }).success, false);
  assertEquals(requestOvertimeSchema.safeParse({ ...base, reason: "a".repeat(10) }).success, true);
  assertEquals(
    requestOvertimeSchema.safeParse({ ...base, reason: "a".repeat(501) }).success,
    false
  );
});

Deno.test("hora extra exige data e hora no formato", () => {
  const base = {
    employee_id: UUID,
    start_time: "18:00",
    end_time: "20:00",
    reason: "a".repeat(10),
  };
  assertEquals(
    requestOvertimeSchema.safeParse({ ...base, requested_date: "18/12/2026" }).success,
    false
  );
  assertEquals(
    requestOvertimeSchema.safeParse({ ...base, requested_date: "2026-12-18", start_time: "8:00" })
      .success,
    false
  );
});

Deno.test("mobile descarta localizacao fora do globo mas aceita sem localizacao", () => {
  const base = { employee_id: UUID, device_id: "dev-1" };
  assertEquals(mobileCollectorSchema.safeParse(base).success, true);
  assertEquals(
    mobileCollectorSchema.safeParse({ ...base, location: { latitude: 91, longitude: 0 } }).success,
    false
  );
});

Deno.test("mobile limita bateria a 0..100", () => {
  const base = { employee_id: UUID, device_id: "dev-1" };
  assertEquals(mobileCollectorSchema.safeParse({ ...base, battery_level: 0 }).success, true);
  assertEquals(mobileCollectorSchema.safeParse({ ...base, battery_level: 100 }).success, true);
  assertEquals(mobileCollectorSchema.safeParse({ ...base, battery_level: 101 }).success, false);
  assertEquals(mobileCollectorSchema.safeParse({ ...base, battery_level: -1 }).success, false);
});

Deno.test("agent collector aceita so os 5 tipos de dado", () => {
  const base = { employee_id: UUID, device_id: "dev-1", data: {} };
  for (const tipo of ["screenshot", "activity", "keystroke", "application", "website"]) {
    assertEquals(agentCollectorSchema.safeParse({ ...base, data_type: tipo }).success, true, tipo);
  }
  assertEquals(agentCollectorSchema.safeParse({ ...base, data_type: "clipboard" }).success, false);
});

Deno.test("rate limit alert exige ip valido e contagem positiva", () => {
  const base = {
    ip_address: "203.0.113.7",
    endpoint: "/x",
    request_count: 10,
    threshold: 5,
    blocked: true,
  };
  assertEquals(sendRateLimitAlertSchema.safeParse(base).success, true);
  assertEquals(
    sendRateLimitAlertSchema.safeParse({ ...base, ip_address: "nao-e-ip" }).success,
    false
  );
  assertEquals(sendRateLimitAlertSchema.safeParse({ ...base, request_count: 0 }).success, false);
});

Deno.test("validateInput devolve data no sucesso", () => {
  const r = validateInput(checkGeofenceSchema, { employee_id: UUID, latitude: 1, longitude: 2 });
  assertEquals(r.success, true);
  assertEquals(r.success && r.data.latitude, 1);
});

Deno.test("validateInput devolve erro e detalhes na falha", () => {
  const r = validateInput(checkGeofenceSchema, { employee_id: "x", latitude: 999, longitude: 0 });
  assertEquals(r.success, false);
  assertEquals(r.success, false);
  if (!r.success) {
    assertEquals(r.error, "Validation failed");
    assertEquals(r.details.length >= 2, true, "employee_id e latitude invalidos");
  }
});

Deno.test("createValidationErrorResponse devolve 422 com field e code por issue", async () => {
  const r = validateInput(checkGeofenceSchema, { employee_id: "x", latitude: 0, longitude: 0 });
  if (r.success) throw new Error("esperava falha");
  const resp = createValidationErrorResponse(r.error, r.details, { "X-Cors": "ok" });
  assertEquals(resp.status, 422);
  assertEquals(resp.headers.get("X-Cors"), "ok");
  assertEquals(resp.headers.get("Content-Type"), "application/json");
  const body = await resp.json();
  assertEquals(body.error.code, "VALIDATION_ERROR");
  assertEquals(body.error.details[0].field, "employee_id");
  assertEquals(typeof body.error.details[0].code, "string");
});

Deno.test("getApiVersion le query, depois header, e cai em v1", () => {
  assertEquals(getApiVersion(new Request("https://x/fn")), "v1");
  assertEquals(getApiVersion(new Request("https://x/fn?v=v2")), "v2");
  assertEquals(
    getApiVersion(new Request("https://x/fn", { headers: { "x-api-version": "v2" } })),
    "v2"
  );
  assertEquals(
    getApiVersion(new Request("https://x/fn?v=v1", { headers: { "x-api-version": "v2" } })),
    "v1",
    "query vence o header"
  );
});

Deno.test("getApiVersion lança em valor desconhecido em vez de assumir v1", () => {
  let lancou = false;
  try {
    getApiVersion(new Request("https://x/fn?v=v3"));
  } catch {
    lancou = true;
  }
  assertEquals(lancou, true, "versao invalida nao pode passar silenciosamente");
});
