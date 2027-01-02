/**
 * Regras de decisao do `process-violation-alert`.
 *
 * A edge e o destino de todo alerta detectado no cliente (check-geofence,
 * ocr-screenshot, risk-score-calculator, dlp-incident-report). Ela decidia por
 * conta propria, espalhado pelo `index.ts`, e cada ramo sem teste custou um
 * defeito real:
 *
 * 1. `employee_name` era `z.string().min(1)`. Chamador server-to-server que so
 *    tem o id mandava `employee_id` e/ou omitia o nome -> 400, e como
 *    `functions.invoke` NAO lanca em 4xx, o alerta morria em silencio.
 * 2. `company_id` ausente ia para o trigger `preenche_company_id`, que casa
 *    `employees.name` por igualdade exata. Com o id no lugar do nome nada casava,
 *    a violacao nascia `company_id IS NULL` e a policy RESTRICTIVE a deixava
 *    legivel por qualquer empresa autenticada.
 * 3. `notified_admin` so virava true com `notificationsSent > 0` do e-mail --
 *    webhook entregue nao contava, e violacao com webhook ficava "nao avisada".
 */

export const EMPLOYEE_NAME_MAX = 200;

/**
 * Nome exibido em `security_violations.employee_name`. Prefere o rotulo do
 * payload, cai para o nome cadastrado e, em ultimo caso, devolve o id -- nunca
 * string vazia, porque o alerta nao pode desaparecer so por falta de nome.
 */
export function nomeExibicao(
  nomeRecebido: string | null | undefined,
  nomeCadastrado: string | null | undefined,
  employeeId: string | null | undefined
): string {
  const recebido = typeof nomeRecebido === "string" ? nomeRecebido.trim() : "";
  if (recebido.length > 0) return recebido.slice(0, EMPLOYEE_NAME_MAX);
  const cadastrado = typeof nomeCadastrado === "string" ? nomeCadastrado.trim() : "";
  if (cadastrado.length > 0) return cadastrado.slice(0, EMPLOYEE_NAME_MAX);
  const id = typeof employeeId === "string" ? employeeId.trim() : "";
  return id.length > 0 ? id.slice(0, EMPLOYEE_NAME_MAX) : "desconhecido";
}

/** O payload e aceitavel? Basta identificar o funcionario de alguma forma. */
export function payloadIdentificaFuncionario(
  nomeRecebido: string | null | undefined,
  employeeId: string | null | undefined
): boolean {
  const nome = typeof nomeRecebido === "string" ? nomeRecebido.trim() : "";
  const id = typeof employeeId === "string" ? employeeId.trim() : "";
  return nome.length > 0 || id.length > 0;
}

/**
 * `policy_name` cai para o tipo de violacao quando o chamador nao tem politica
 * cadastrada -- melhor um rotulo derivado do que recusar o alerta inteiro.
 */
export function nomeDaPolitica(
  policyName: string | null | undefined,
  violationType: string
): string {
  const politica = typeof policyName === "string" ? policyName.trim() : "";
  if (politica.length > 0) return politica;
  const tipo = typeof violationType === "string" ? violationType.trim() : "";
  return tipo.length > 0 ? tipo : "politica_nao_informada";
}

/** O canal de e-mail deve disparar para esta severidade? */
export function deveNotificarPorEmail(
  severity: string,
  settings:
    | {
        notify_critical?: boolean | null;
        notify_high?: boolean | null;
        notify_medium?: boolean | null;
        notify_low?: boolean | null;
      }
    | null
    | undefined
): boolean {
  if (!settings) return false;
  switch (severity) {
    case "critical":
      return Boolean(settings.notify_critical);
    case "high":
      return Boolean(settings.notify_high);
    case "medium":
      return Boolean(settings.notify_medium);
    case "low":
      return Boolean(settings.notify_low);
    default:
      return false;
  }
}

/**
 * Destinatarios validos: a coluna e `text[]` e pode trazer nulo, vazio ou
 * string em branco. E-mail em branco fazia o envio falhar e a violacao ficar
 * marcada como "nao avisada" mesmo com gestor configurado.
 */
export function destinatariosValidos(lista: unknown): string[] {
  if (!Array.isArray(lista)) return [];
  const vistos = new Set<string>();
  for (const item of lista) {
    if (typeof item !== "string") continue;
    const limpo = item.trim();
    if (limpo.length === 0) continue;
    vistos.add(limpo);
  }
  return Array.from(vistos);
}

/**
 * `notified_admin` deve refletir "algum canal entregou", nao so o e-mail.
 * Antes um webhook entregue deixava a violacao como "nao notificada".
 */
export function deveMarcarComoNotificada(entregas: { emails: number; webhooks: number }): boolean {
  return entregas.emails + entregas.webhooks > 0;
}

/** O webhook desta linha recebe evento da empresa da violacao? */
export function webhookCobreEmpresa(
  webhookCompanyId: string | null | undefined,
  empresaDaViolacao: string | null | undefined
): boolean {
  // Webhook global (company_id NULL) recebe tudo -- e integracao de plataforma.
  if (webhookCompanyId === null || webhookCompanyId === undefined) return true;
  // Violacao sem empresa identificada nao pode vazar para webhook de empresa.
  if (!empresaDaViolacao) return false;
  return webhookCompanyId === empresaDaViolacao;
}

/**
 * O retorno de `functions.invoke` nao lanca em 4xx/5xx: sem ler `{ data, error }`
 * um send-webhook que respondeu 502 contava como entregue. So confirma quando
 * nao ha erro e o corpo diz `success === true`.
 */
export function respostaDeEnvioConfirmou(
  resposta: { data?: unknown; error?: unknown } | null | undefined
): boolean {
  if (!resposta || resposta.error) return false;
  const data = resposta.data as { success?: unknown } | null | undefined;
  return Boolean(data && data.success === true);
}
