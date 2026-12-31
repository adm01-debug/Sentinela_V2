/**
 * Dicionários de rótulos por assunto.
 *
 * Regra da casa: nenhuma tela mostra o código do banco. Quando o valor não
 * está no dicionário, `label` devolve "Outro" em vez de vazar o código.
 */

export function label(mapa: Record<string, string>, valor?: string | null): string {
  if (!valor) return "Outro";
  return mapa[valor] ?? mapa[valor.toLowerCase()] ?? "Outro";
}

export const PROJECT_STATUS: Record<string, string> = {
  active: "Ativo",
  paused: "Pausado",
  completed: "Concluído",
  archived: "Arquivado",
  planning: "Planejamento",
  on_hold: "Em espera",
  cancelled: "Cancelado",
};

export const TASK_PRIORITY: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  critical: "Crítica",
};

export const ATTENDANCE_STATUS: Record<string, string> = {
  present: "Presente",
  absent: "Ausente",
  late: "Atrasado",
  partial: "Parcial",
  holiday: "Feriado",
  early_departure: "Saída antecipada",
  half_day: "Meio período",
  vacation: "Férias",
  leave: "Afastamento",
};

export const EMPLOYEE_STATUS: Record<string, string> = {
  active: "Ativo",
  inactive: "Inativo",
  suspended: "Suspenso",
  terminated: "Desligado",
  on_leave: "Afastado",
  vacation: "Férias",
};

export const GEOFENCE_EVENT: Record<string, string> = {
  enter: "Entrou",
  exit: "Saiu",
};

export const PLAN: Record<string, string> = {
  free: "Gratuito",
  starter: "Inicial",
  professional: "Profissional",
  enterprise: "Corporativo",
};

export const ROLE: Record<string, string> = {
  admin: "Administrador",
  administrator: "Administrador",
  super_admin: "Administrador geral",
  supervisor: "Supervisor",
  user: "Usuário",
  manager: "Gestor",
  viewer: "Visualizador",
  employee: "Funcionário",
};

export const PERMISSION_ACTION: Record<string, string> = {
  view: "Ver",
  read: "Ver",
  create: "Criar",
  edit: "Editar",
  update: "Editar",
  delete: "Excluir",
  export: "Exportar",
  manage: "Gerenciar",
  approve: "Aprovar",
};

export const PERMISSION_MODULE: Record<string, string> = {
  dashboard: "Painel",
  employees: "Funcionários",
  employee: "Funcionários",
  attendance: "Ponto",
  violations: "Violações",
  violation: "Violações",
  alerts: "Alertas",
  reports: "Relatórios",
  report: "Relatórios",
  devices: "Dispositivos",
  device: "Dispositivos",
  projects: "Projetos",
  project: "Projetos",
  calendar: "Calendário",
  users: "Usuários",
  user: "Usuários",
  roles: "Papéis",
  role: "Papéis",
  settings: "Configurações",
  configurations: "Configurações",
  billing: "Cobrança",
  audit: "Auditoria",
  audit_logs: "Auditoria",
  security: "Segurança",
  dlp: "Prevenção de dados",
  policies: "Políticas",
  geofence: "Cerca virtual",
  recordings: "Gravações",
  screenshots: "Capturas de tela",
  integrations: "Integrações",
  whatsapp: "WhatsApp",
  coaching: "Treinamento",
  sentiment: "Sentimento",
  forensic: "Perícia",
  lgpd: "LGPD",
  retention: "Retenção",
  norms: "Normas",
};

export const REPORT_TYPE: Record<string, string> = {
  attendance: "Ponto",
  productivity: "Produtividade",
  violations: "Violações",
  alerts: "Alertas",
  employees: "Funcionários",
  devices: "Dispositivos",
  security: "Segurança",
  audit: "Auditoria",
  custom: "Personalizado",
  summary: "Resumo",
  detail: "Detalhado",
  forensic_case: "Caso forense",
};

export const REPORT_STATUS: Record<string, string> = {
  pending: "Pendente",
  queued: "Na fila",
  processing: "Processando",
  running: "Em andamento",
  generating: "Gerando",
  completed: "Concluído",
  success: "Sucesso",
  ready: "Pronto",
  failed: "Falhou",
  error: "Erro",
  cancelled: "Cancelado",
  expired: "Expirado",
};

export const DEVICE_TYPE: Record<string, string> = {
  desktop: "Computador",
  laptop: "Notebook",
  mobile: "Celular",
  tablet: "Tablet",
  server: "Servidor",
  windows: "Windows",
  macos: "macOS",
  mac: "macOS",
  linux: "Linux",
  android: "Android",
  ios: "iPhone/iPad",
  chrome: "Chrome",
  firefox: "Firefox",
  edge: "Edge",
  safari: "Safari",
  platform: "Autenticador da plataforma",
  cross_platform: "Autenticador do sistema",
  security_key: "Chave de segurança",
  unknown: "Desconhecido",
};

export const MESSAGE_STATUS: Record<string, string> = {
  sent: "Enviado",
  delivered: "Entregue",
  read: "Lido",
  pending: "Pendente",
  queued: "Na fila",
  failed: "Falhou",
  error: "Erro",
  received: "Recebido",
};

export const DRILL_KIND: Record<string, string> = {
  database: "Banco de dados",
  db: "Banco de dados",
  storage: "Armazenamento",
  backup: "Backup",
  restore: "Restauração",
  full: "Completo",
  partial: "Parcial",
  network: "Rede",
  application: "Aplicação",
};

export const WORKSPACE_STATUS: Record<string, string> = {
  active: "Ativo",
  inactive: "Inativo",
  trial: "Em teste",
  suspended: "Suspenso",
  past_due: "Pagamento pendente",
  cancelled: "Cancelado",
  pending: "Pendente",
  approved: "Aprovado",
  rejected: "Rejeitado",
};

export const DASHBOARD_WIDGET_TYPE: Record<string, string> = {
  kpi: "Indicador",
  metric: "Métrica",
  chart: "Gráfico",
  table: "Tabela",
  list: "Lista",
  timeline: "Linha do tempo",
  heatmap: "Mapa de calor",
  ranking: "Ranking",
  alert: "Alertas",
  activity: "Atividades",
  violation: "Violações",
  violations: "Violações",
  productivity: "Produtividade",
  attendance: "Ponto",
  sentiment: "Sentimento",
  summary: "Resumo",
  text: "Texto",
};

export const AUDIT_EVENT: Record<string, string> = {
  login: "Entrada no sistema",
  login_failed: "Tentativa de entrada falhou",
  logout: "Saída do sistema",
  password_change: "Troca de senha",
  password_reset: "Redefinição de senha",
  user_created: "Usuário criado",
  user_updated: "Usuário alterado",
  user_deleted: "Usuário excluído",
  user_invited: "Usuário convidado",
  role_created: "Papel criado",
  role_updated: "Papel alterado",
  role_deleted: "Papel excluído",
  permission_granted: "Permissão concedida",
  permission_revoked: "Permissão revogada",
  setting_updated: "Configuração alterada",
  settings_updated: "Configuração alterada",
  device_blocked: "Dispositivo bloqueado",
  device_unblocked: "Dispositivo liberado",
  policy_created: "Política criada",
  policy_updated: "Política alterada",
  policy_deleted: "Política excluída",
  report_generated: "Relatório gerado",
  report_downloaded: "Relatório baixado",
  export_created: "Exportação criada",
  retention_purged: "Retenção aplicada",
  mfa_enabled: "Verificação em duas etapas ativada",
  mfa_disabled: "Verificação em duas etapas desativada",
};
