/**
 * Templates de e-mail do `process-violation-alert` em pt-BR/en-US/es.
 *
 * O corpo era montado inline com texto fixo em portugues e interpolava
 * `employee_name`/`policy_name`/`description` direto no HTML: um nome com `<`
 * quebrava o layout e permitia injetar marcacao no e-mail do gestor. Aqui todo
 * valor de dado passa por `escapeHtml`.
 *
 * Idempotente e sem dependencia externa: roda no runtime do Deno sem import.
 */

export type AlertLocale = "pt-BR" | "en-US" | "es";

export interface ViolationEmailData {
  employeeName?: string | null;
  violationType: string;
  severity: string;
  policyName?: string | null;
  description?: string | null;
}

const TEMPLATES: Record<
  AlertLocale,
  {
    subject: (severity: string, tipo: string) => string;
    employee: string;
    type: string;
    severity: string;
    policy: string;
  }
> = {
  "pt-BR": {
    subject: (s, t) => `⚠ Violação ${s.toUpperCase()}: ${t}`,
    employee: "Funcionário",
    type: "Tipo",
    severity: "Severidade",
    policy: "Política",
  },
  "en-US": {
    subject: (s, t) => `⚠ Violation ${s.toUpperCase()}: ${t}`,
    employee: "Employee",
    type: "Type",
    severity: "Severity",
    policy: "Policy",
  },
  es: {
    subject: (s, t) => `⚠ Infracción ${s.toUpperCase()}: ${t}`,
    employee: "Empleado",
    type: "Tipo",
    severity: "Severidad",
    policy: "Política",
  },
};

/** Normaliza o valor vindo do banco (`pt`, `pt-br`, `en`, `es-ES`...) para um template. */
export function resolveLocale(value: unknown): AlertLocale {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (raw.startsWith("en")) return "en-US";
  if (raw.startsWith("es")) return "es";
  return "pt-BR";
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildViolationEmail(
  data: ViolationEmailData,
  locale: AlertLocale = "pt-BR"
): { subject: string; html: string } {
  const t = TEMPLATES[locale] ?? TEMPLATES["pt-BR"];
  const linha = (rotulo: string, valor: unknown) =>
    `<p><strong>${escapeHtml(rotulo)}:</strong> ${escapeHtml(valor)}</p>`;

  return {
    subject: t.subject(String(data.severity ?? ""), String(data.violationType ?? "")),
    html: [
      linha(t.employee, data.employeeName),
      linha(t.type, data.violationType),
      linha(t.severity, data.severity),
      linha(t.policy, data.policyName),
      data.description ? `<p>${escapeHtml(data.description)}</p>` : "",
    ].join("\n"),
  };
}
