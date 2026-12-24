import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

// ============================================================
// COMMON SCHEMAS
// ============================================================

import { corsHeaders } from "./cors.ts";

/**
 * Resposta 5xx sem detalhe interno.
 *
 * A guarda `scripts/ci/check-edge-error-exposure.mjs` cita esta funcao como o
 * caminho correto (`Use internalErrorResponse(err, req) de _shared/validation.ts
 * nos catch de 5xx`) e os testes dela a exercitam, mas ela nunca existiu aqui —
 * o que empurrava qualquer edge nova para montar o 500 a mao e, na duvida,
 * devolver `error.message` (texto do Postgres: coluna, funcao, timeout,
 * permissao). Isso vazava.
 *
 * O cliente recebe so o codigo saneado; o detalhe vai para o log do operador.
 */
export function internalErrorResponse(
  err: unknown,
  req?: Request,
  codigo = "internal_error",
): Response {
  console.error("[edge] erro interno:", err instanceof Error ? err.message : String(err));
  const codigoSeguro = /^[a-z0-9_]{1,80}$/.test(codigo) ? codigo : "internal_error";
  const origem = req?.headers.get("origin");
  const headers: Record<string, string> = {
    ...corsHeaders,
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  };
  if (origem) headers["Vary"] = "Origin";
  return new Response(JSON.stringify({ error: codigoSeguro }), {
    status: 500,
    headers,
  });
}

export const uuidSchema = z.string().uuid();
export const emailSchema = z.string().email();
export const dateTimeSchema = z.string().datetime();
export const ipAddressSchema = z.string().ip().optional();

// ============================================================
// AGENT COLLECTOR SCHEMAS
// ============================================================

export const agentCollectorSchema = z.object({
  employee_id: uuidSchema,
  device_id: z.string().min(1),
  data_type: z.enum(["screenshot", "activity", "keystroke", "application", "website"]),
  data: z.record(z.unknown()),
  timestamp: dateTimeSchema.optional(),
  metadata: z
    .object({
      os: z.string().optional(),
      app_version: z.string().optional(),
      screen_resolution: z.string().optional(),
    })
    .optional(),
});

export type AgentCollectorInput = z.infer<typeof agentCollectorSchema>;

// ============================================================
// MOBILE COLLECTOR SCHEMAS
// ============================================================

// Contrato unico da coleta mobile: e o que a edge mobile-collector valida e o
// que o contract_test cobre. employee_id/device_id chegam do app mas sao
// ignorados pelo servidor (a identidade vem da agent key).
export const mobileCollectorSchema = z.object({
  employee_id: uuidSchema.optional(),
  device_id: z.string().min(1).optional(),
  location: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      accuracy: z.number().positive().optional(),
      altitude: z.number().optional(),
      speed: z.number().optional(),
    })
    .optional(),
  battery_level: z.number().min(0).max(100).optional(),
  battery: z
    .object({
      level: z.number().min(0).max(100),
      is_charging: z.boolean(),
    })
    .optional(),
  app_usage: z
    .array(
      z.object({
        app_name: z.string(),
        duration_seconds: z.number().positive(),
      })
    )
    .optional(),
  apps: z
    .array(
      z.object({
        package_name: z.string().min(1),
        app_name: z.string().min(1),
        usage_time: z.number().optional(),
      })
    )
    .max(200)
    .optional(),
  network: z
    .object({
      type: z.enum(["wifi", "cellular", "none"]),
      ssid: z.string().optional(),
    })
    .optional(),
  timestamp: dateTimeSchema.optional(),
});

export type MobileCollectorInput = z.infer<typeof mobileCollectorSchema>;

// ============================================================
// GEOFENCE SCHEMAS
// ============================================================

export const checkGeofenceSchema = z.object({
  employee_id: uuidSchema,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().positive().optional(),
  timestamp: dateTimeSchema.optional(),
});

export type CheckGeofenceInput = z.infer<typeof checkGeofenceSchema>;

// ============================================================
// VIOLATION ALERT SCHEMAS
// ============================================================

export const processViolationAlertSchema = z.object({
  violation_id: uuidSchema,
  employee_id: uuidSchema,
  violation_type: z.string().min(1),
  severity: z.enum(["low", "medium", "high", "critical"]),
  details: z.record(z.unknown()).optional(),
  notify_channels: z.array(z.enum(["email", "whatsapp", "push", "webhook"])).optional(),
});

export type ProcessViolationAlertInput = z.infer<typeof processViolationAlertSchema>;

// ============================================================
// WHATSAPP SCHEMAS
// ============================================================

export const sendWhatsAppSchema = z
  .object({
    to: z.string().min(10).max(15),
    message: z.string().min(1).max(4096).optional(),
    template_name: z.string().optional(),
    template_params: z.record(z.string()).optional(),
    test: z.boolean().optional(),
  })
  .refine((data) => data.message || data.template_name, {
    message: "Either message or template_name is required",
  });

export type SendWhatsAppInput = z.infer<typeof sendWhatsAppSchema>;

// ============================================================
// OCR SCHEMAS
// ============================================================

export const ocrScreenshotSchema = z.object({
  screenshot_url: z.string().url(),
  employee_id: uuidSchema.optional(),
  check_sensitive: z.boolean().optional(),
  keywords: z.array(z.string()).optional(),
});

export type OcrScreenshotInput = z.infer<typeof ocrScreenshotSchema>;

// ============================================================
// WEBHOOK SCHEMAS
// ============================================================

export const sendWebhookSchemaV1 = z.object({
  webhook_id: uuidSchema,
  event_type: z.string().min(1).optional(),
  payload: z.record(z.unknown()).optional(),
  test: z.boolean().optional(),
  // send-webhook usa este campo como tentativa atual (attempt_number). Sem ele
  // no schema o valor enviado e descartado e `retry_count + 1` vira NaN.
  retry_count: z.number().int().min(0).max(10).default(0),
});

export const sendWebhookSchemaV2 = sendWebhookSchemaV1.extend({
  event_type: z.string().min(1), // Mandatory in v2
  metadata: z.record(z.unknown()).optional(),
});

export const sendWebhookSchema = z.union([sendWebhookSchemaV1, sendWebhookSchemaV2]);

export type SendWebhookInput = z.infer<typeof sendWebhookSchema>;

// ============================================================
// PUSH NOTIFICATION SCHEMAS
// ============================================================

export const sendPushNotificationSchema = z.object({
  device_id: uuidSchema.optional(),
  employee_ids: z.array(uuidSchema).optional(),
  title: z.string().min(1).max(100),
  body: z.string().min(1).max(500),
  data: z.record(z.unknown()).optional(),
  type: z.string().optional(),
});

export type SendPushNotificationInput = z.infer<typeof sendPushNotificationSchema>;

// ============================================================
// SCHEDULED REPORT SCHEMAS
// ============================================================

export const sendScheduledReportSchema = z.object({
  report_id: uuidSchema,
  manual: z.boolean().optional(),
});

export type SendScheduledReportInput = z.infer<typeof sendScheduledReportSchema>;

// ============================================================
// OVERTIME REQUEST SCHEMAS
// ============================================================

export const requestOvertimeSchema = z.object({
  employee_id: uuidSchema,
  requested_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}$/),
  reason: z.string().min(10).max(500),
});

export type RequestOvertimeInput = z.infer<typeof requestOvertimeSchema>;

// ============================================================
// EMPLOYEE SCHEDULE SCHEMAS
// ============================================================

export const getEmployeeScheduleSchema = z.object({
  employee_id: uuidSchema,
});

export type GetEmployeeScheduleInput = z.infer<typeof getEmployeeScheduleSchema>;

// ============================================================
// RATE LIMIT ALERT SCHEMAS
// ============================================================

export const sendRateLimitAlertSchema = z.object({
  ip_address: z.string().ip(),
  endpoint: z.string().min(1),
  request_count: z.number().positive(),
  threshold: z.number().positive(),
  blocked: z.boolean(),
});

export type SendRateLimitAlertInput = z.infer<typeof sendRateLimitAlertSchema>;

// ============================================================
// ANALYZE ACTIVITY SCHEMAS
// ============================================================

export const analyzeActivitySchema = z.object({
  employee_id: uuidSchema,
  period: z.enum(["day", "week", "month"]).optional(),
  start_date: dateTimeSchema.optional(),
  end_date: dateTimeSchema.optional(),
  include_screenshots: z.boolean().optional(),
  include_keystrokes: z.boolean().optional(),
});

export type AnalyzeActivityInput = z.infer<typeof analyzeActivitySchema>;

// ============================================================
// VALIDATION HELPER
// ============================================================

export function validateInput<T extends z.ZodTypeAny>(
  schema: T,
  data: unknown
):
  | {
      success: true;
      data: z.output<T>;
    }
  | {
      success: false;
      error: string;
      details: z.ZodIssue[];
    } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  return {
    success: false,
    error: "Validation failed",
    details: result.error.issues,
  };
}

export function createValidationErrorResponse(
  error: string,
  details: z.ZodIssue[],
  corsHeaders: Record<string, string>
): Response {
  return new Response(
    JSON.stringify({
      error: {
        code: "VALIDATION_ERROR",
        message: error,
        details: details.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
          code: issue.code,
        })),
      },
    }),
    {
      status: 422,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

export const versionSchema = z.enum(["v1", "v2"]).default("v1");

export function getApiVersion(req: Request): "v1" | "v2" {
  const url = new URL(req.url);
  const versionParam = url.searchParams.get("v");
  const versionHeader = req.headers.get("x-api-version");

  const version = versionParam || versionHeader || "v1";
  return versionSchema.parse(version);
}
