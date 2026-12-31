/**
 * Alerta de incidente DLP.
 *
 * Por que existe: `dlp_incidents` tinha **um unico** trigger — o de SIEM
 * (`20260421014222_...sql:237`) — e as duas edges que criam incidente
 * (`dlp-incident-report` e `ingest-file-transfer`) inseriam e retornavam. Num
 * produto de DLP, incidente `critical` (cartao de credito no clipboard, por
 * exemplo) nao gerava **nenhuma** notificacao: nem e-mail, nem Slack, nem
 * webhook, nem linha de auditoria.
 *
 * A infraestrutura de notificacao ja existia e e usada pelo
 * `risk-score-calculator`: `process-violation-alert` resolve e-mail do gestor,
 * Slack, webhook e `settings_audit_log`. Aqui so se monta o payload que aquele
 * contrato exige (ViolationAlertSchema em process-violation-alert/index.ts:12).
 */

/** Abaixo de `high` nao notifica: DLP de clipboard gera volume e viraria ruido. */
export const DLP_ALERT_MIN_SEVERITY = "high";

const RANK: Record<string, number> = { low: 1, medium: 2, high: 3, critical: 4 };

export type DlpSeverity = "low" | "medium" | "high" | "critical";

export interface DlpIncidentLike {
  id?: string;
  /** Empresa dona do incidente. As duas edges de DLP conhecem; sem ela a
   * violacao nasce com company_id NULL e a policy RESTRICTIVE de
   * 20261125193000 libera `company_id IS NULL` para qualquer autenticado. */
  company_id?: string | null;
  severity?: string | null;
  classifier_code?: string | null;
  source_type?: string | null;
  employee_name?: string | null;
  device_name?: string | null;
  app_name?: string | null;
  window_title?: string | null;
  match_count?: number | null;
  match_summary?: string | null;
  action_taken?: string | null;
}

export interface ViolationAlertPayload {
  employee_name: string;
  violation_type: string;
  severity: DlpSeverity;
  policy_name: string;
  description?: string;
  device?: string;
  company_id?: string;
  notify_managers: boolean;
}

export function normalizeSeverity(value: string | null | undefined): DlpSeverity {
  const v = (value ?? "").toLowerCase();
  return v === "low" || v === "medium" || v === "high" || v === "critical" ? v : "medium";
}

/** `true` quando a severidade atinge o limiar de notificacao. */
export function shouldAlert(severity: string | null | undefined): boolean {
  return RANK[normalizeSeverity(severity)] >= RANK[DLP_ALERT_MIN_SEVERITY];
}

/**
 * Payload no contrato de `process-violation-alert`. Campos obrigatorios do
 * schema (`employee_name`, `violation_type`, `severity`, `policy_name`) nunca
 * saem vazios: string vazia reprovaria no `z.string().min(1)` e o alerta seria
 * silenciosamente descartado com 400.
 */
export function buildDlpAlert(incident: DlpIncidentLike): ViolationAlertPayload {
  const severity = normalizeSeverity(incident.severity);
  const classifier = (incident.classifier_code ?? "").trim();
  const source = (incident.source_type ?? "clipboard").trim() || "clipboard";

  const detalhes: string[] = [];
  if (incident.app_name) detalhes.push(`app: ${incident.app_name}`);
  if (incident.window_title) detalhes.push(`janela: ${incident.window_title}`);
  if (incident.match_count && incident.match_count > 1) {
    detalhes.push(`${incident.match_count} ocorrencias`);
  }
  if (incident.match_summary) detalhes.push(incident.match_summary);
  if (incident.action_taken) detalhes.push(`acao do agente: ${incident.action_taken}`);

  return {
    employee_name: (incident.employee_name ?? "").trim() || "Desconhecido",
    violation_type: `DLP: ${classifier || source}`,
    severity,
    policy_name: classifier ? `Politica DLP ${classifier}` : "Politica DLP",
    description: detalhes.length > 0 ? detalhes.join(" · ").slice(0, 2000) : undefined,
    device: incident.device_name ?? undefined,
    // Sem isto, o trigger `preenche_company_id` (20261125200000:28) e a unica
    // chance de dono — e ele casa `employees.name = NEW.employee_name` por
    // igualdade exata. Nome vindo do agente ("DESKTOP-01\\joao") ou o fallback
    // "Desconhecido" nao casam, a violacao fica com company_id NULL e passa a
    // ser legivel por qualquer usuario autenticado de qualquer empresa.
    company_id: incident.company_id ?? undefined,
    notify_managers: true,
  };
}

/**
 * Dispara um alerta por incidente que atinge o limiar. Nunca lanca: falha de
 * notificacao nao pode derrubar a ingestao do incidente, que ja esta gravado.
 * Devolve quantos alertas sairam e os erros, para o chamador registrar no log.
 */
export async function dispatchDlpAlerts(
  invoke: (fn: string, body: Record<string, unknown>) => Promise<{ error?: unknown } | void>,
  incidents: DlpIncidentLike[]
): Promise<{ alerted: number; errors: string[] }> {
  let alerted = 0;
  const errors: string[] = [];

  for (const incident of incidents) {
    if (!shouldAlert(incident.severity)) continue;
    try {
      const res = await invoke("process-violation-alert", { ...buildDlpAlert(incident) });
      if (res && typeof res === "object" && "error" in res && res.error) {
        errors.push(String((res as { error: unknown }).error));
        continue;
      }
      alerted++;
    } catch (e) {
      errors.push(e instanceof Error ? e.message : "falha ao disparar alerta DLP");
    }
  }

  return { alerted, errors };
}
