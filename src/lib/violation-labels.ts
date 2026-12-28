/**
 * Vocabulario unico de status e tipo de violacao (E134).
 *
 * Antes desta fonte as telas mostravam o codigo cru do banco ("investigating",
 * "usb_device"). Aqui o codigo conhecido vira nome em portugues, o desconhecido
 * ganha a primeira letra maiuscula e espaco no lugar do sublinhado, e o texto
 * que ja vem escrito pelo backend fica como esta.
 *
 * O mapa e declarado aqui (e nao importado dos hooks de tela) para que a fonte
 * nao arraste supabase nem contexto de React para o primeiro import.
 */

const VIOLATION_STATUS_LABEL: Record<string, string> = {
  open: "Aberta",
  new: "Aberta",
  pending: "Pendente",
  investigating: "Investigando",
  in_progress: "Em andamento",
  resolved: "Resolvida",
  dismissed: "Descartada",
  discarded: "Descartada",
  ignored: "Ignorada",
  escalated: "Escalada",
};

const VIOLATION_TYPE_LABEL: Record<string, string> = {
  unauthorized_access: "Acesso Nao Autorizado",
  data_leak: "Vazamento de Dados",
  policy_breach: "Violacao de Politica",
  geofence_breach: "Violacao de Geofence",
  time_violation: "Violacao de Horario",
  app_violation: "App Nao Autorizado",
  url_violation: "Site Nao Autorizado",
  keyword_detected: "Palavra-chave Detectada",
  excessive_idle: "Ociosidade Excessiva",
  blocked_site: "Site bloqueado",
  blocked_keyword: "Palavra-chave bloqueada",
  blocked_app: "Aplicativo bloqueado",
  blocked_file_extension: "Extensao de arquivo bloqueada",
  work_hours: "Fora do horario de trabalho",
};

/** Codigo desconhecido: "usb_device" vira "Usb device". Texto escrito fica igual. */
export function humanizeCode(code?: string | null): string {
  const raw = (code ?? "").trim();
  if (!raw) return "";
  if (!/^[a-z0-9_]+$/.test(raw)) return raw;
  const words = raw.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function violationStatusLabel(status?: string | null): string {
  const raw = (status ?? "").trim();
  if (!raw) return "Outro";
  return VIOLATION_STATUS_LABEL[raw.toLowerCase()] ?? humanizeCode(raw);
}

export function violationTypeLabel(type?: string | null): string {
  const raw = (type ?? "").trim();
  if (!raw) return "Tipo não informado";
  return VIOLATION_TYPE_LABEL[raw] ?? humanizeCode(raw);
}
