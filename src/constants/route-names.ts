/**
 * Nome canonico de cada rota do produto.
 *
 * Fonte unica para o menu lateral, a trilha, a busca rapida, a barra de baixo,
 * o titulo da tela (PageHeader) e a aba do navegador. Antes havia cinco listas
 * separadas e 51 telas tinham nome diferente dependendo de onde voce olhava.
 *
 * Regra do padrao: acentuado e so a primeira letra maiuscula.
 * Quando o dicionario ja tem a traducao, guardamos a chave (key) para manter
 * os 6 idiomas; quando nao tem, guardamos o texto em portugues (name).
 */

export interface RouteName {
  /** Chave do dicionario i18n (ex.: "nav.dashboard"). */
  key?: string;
  /** Texto em portugues, usado quando nao existe chave no dicionario. */
  name?: string;
}

export const ROUTE_NAMES: Record<string, RouteName> = {
  "/dashboard": { key: "nav.dashboard", name: "Dashboard" },
  "/employees": { key: "nav.employees", name: "Funcionários" },
  "/activities": { key: "nav.activities", name: "Atividades" },
  "/activities/timeline": { name: "Linha do tempo" },
  "/monitoring": { key: "nav.monitoring", name: "Monitoramento" },
  "/time-clock": { name: "Registro de ponto" },
  "/projects": { name: "Projetos e tarefas" },
  "/timesheets": { name: "Folhas de ponto" },
  "/attendance": { key: "nav.attendance", name: "Assiduidade" },
  "/hours-tracking": { name: "Controle de horas" },
  "/violations": { key: "nav.violations", name: "Violações" },
  "/alerts": { key: "nav.alerts", name: "Alertas" },
  "/alerts/rules": { name: "Regras de alerta" },
  "/screenshots": { name: "Capturas de tela" },
  "/admin/session-recordings": { name: "Gravações de sessão" },
  "/admin/file-transfers": { name: "Transferência de arquivos" },
  "/internet-access": { name: "Acesso à internet" },
  "/analytics": { key: "nav.analytics", name: "Analytics" },
  "/analytics/productivity": { name: "Produtividade" },
  "/analytics/applications": { name: "Aplicativos" },
  "/analytics/trends": { name: "Tendências de uso" },
  "/reports": { key: "nav.reports", name: "Relatórios" },
  "/reports/scheduled": { name: "Relatórios agendados" },
  "/reports/metrics": { name: "Métricas personalizadas" },
  "/ai-analysis": { name: "Análise com inteligência artificial" },
  "/ai/recommendations": { name: "Recomendações com inteligência artificial" },
  "/ai/trends": { name: "Previsão de tendências" },
  "/devices": { key: "nav.devices", name: "Dispositivos" },
  "/geofencing": { key: "nav.geofencing", name: "Geofencing" },
  "/geofencing/alerts": { name: "Alertas de cerca geográfica" },
  "/admin/departments": { key: "nav.departments", name: "Departamentos" },
  "/admin/teams": { key: "nav.teams", name: "Equipes" },
  "/organization/chart": { key: "nav.orgChart", name: "Organograma" },
  "/calendar": { key: "nav.calendar", name: "Calendário" },
  "/work-schedules": { key: "nav.workSchedules", name: "Horários" },
  "/gamification": { key: "nav.gamification", name: "Gamificação" },
  "/admin/users": { key: "nav.users", name: "Usuários" },
  "/admin/roles": { name: "Papéis" },
  "/admin/audit": { key: "nav.audit", name: "Auditoria" },
  "/admin/security": { key: "nav.security", name: "Segurança" },
  "/compliance": { key: "nav.compliance", name: "Compliance" },
  "/admin/compliance-frameworks": { name: "Normas de conformidade" },
  "/admin/screen-capture-privacy": { name: "Privacidade das capturas" },
  "/admin/finops": { name: "Custos e residência de dados" },
  "/admin/disaster-recovery": { name: "Alta disponibilidade" },
  "/admin/forensics": { name: "Custódia da prova" },
  "/admin/focus-time": { name: "Tempo de foco" },
  "/admin/sso": { name: "Login único e provisionamento" },
  "/admin/fontes-sincronizacao": { name: "Sincronização de fontes" },
  "/admin/acknowledgment-report": { name: "Relatório de ciência LGPD" },
  "/admin/dispute-metrics": { name: "Métricas de contestação" },
  "/admin/dispute-escalation-audit": { name: "Auditoria de escalações" },
  "/admin/integrations-health": { name: "Saúde de integrações" },
  "/admin/telemetria": { name: "Telemetria de consultas" },
  "/admin/dlp": { name: "Prevenção de vazamento (DLP)" },
  "/admin/dlp/policies": { name: "Políticas DLP" },
  "/admin/dlp/incidents": { name: "Incidentes DLP" },
  "/admin/dlp/redactions": { name: "Log de redações DLP" },
  "/admin/dlp/keywords": { name: "Palavras sensíveis" },
  "/admin/retention": { name: "Retenção de dados" },
  "/admin/policy-exemptions": { name: "Isenções de aceite" },
  "/admin/keystrokes": { name: "Detalhe de digitação" },
  "/admin/siem": { name: "Conectores SIEM" },
  "/admin/mitre": { name: "Classificação MITRE ATT&CK" },
  "/admin/dlp/fingerprints": { name: "Documentos protegidos (DLP)" },
  "/admin/feature-flags": { name: "Chaves de funcionalidade" },
  "/admin/app-config": { name: "Configurações globais" },
  "/admin/plan-requests": { name: "Solicitações de plano" },
  "/admin/dsar": { name: "Pedidos do titular (LGPD)" },
  "/admin/ueba": { name: "Análise de comportamento (UEBA)" },
  "/admin/benchmarking": { name: "Benchmarking setorial" },
  "/admin/process-mining": { name: "Mineração de processos" },
  "/admin/integration-mining": { name: "Mineração de integrações" },
  "/admin/coaching": { name: "Coaching e orientações" },
  "/admin/sentiment": { name: "Sentimento das comunicações" },
  "/admin/threat-intel": { name: "Inteligência de ameaças" },
  "/admin/edr": { name: "Integração EDR/XDR" },
  "/admin/edge-functions": { name: "Edge Functions" },
  "/admin/message-templates": { name: "Modelos de mensagem" },
  "/admin/rate-limits": { name: "Limites de requisição" },
  "/admin/mobile-monitoring": { name: "Monitoramento de celulares" },
  "/admin/monitoring-policies": { name: "Políticas de monitoramento" },
  "/admin/violation-rules": { name: "Regras de violação" },
  "/admin/live-view-report": { name: "Relatório de acompanhamento ao vivo" },
  "/admin/ice-diagnostics": { name: "Diagnóstico ICE/TURN" },
  "/export": { key: "nav.exportData", name: "Exportação" },
  "/integrations": { key: "nav.integrations", name: "Integrações" },
  "/integrations/webhooks": { key: "nav.webhooks", name: "Webhooks" },
  "/integrations/whatsapp": { name: "Integração de WhatsApp" },
  "/settings": { key: "nav.settings", name: "Configurações" },
  "/settings/security": { name: "Segurança da conta" },
  "/settings/integrations": { name: "Integrações (configurações)" },
  "/settings/billing": { name: "Plano e faturamento" },
  "/settings/api": { key: "nav.apiKeys", name: "Chaves API" },
  "/docs/api": { name: "Documentação da API" },
  "/agents/onboarding": { name: "Onboarding do agente" },
};

/** Uma rota conhecida? */
let ptNav: Record<string, string> | undefined;

/**
 * Rótulo em português, sem depender do i18n estar inicializado.
 * Usado como reserva e pelos testes: na tela, `t()` sempre vem antes.
 */
function nomeEmPortugues(key: string): string | undefined {
  if (!ptNav) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      ptNav = (require("@/i18n/locales/pt.json").default?.nav ??
        require("@/i18n/locales/pt.json").nav) as Record<string, string>;
    } catch {
      return undefined;
    }
  }
  return ptNav?.[key.replace(/^nav\./, "")];
}

export function hasRouteName(path: string): boolean {
  return Object.prototype.hasOwnProperty.call(ROUTE_NAMES, path);
}

/**
 * Resolve o nome de uma rota.
 * Sem `translate`, devolve o texto em portugues (ou a chave quando nao ha texto).
 */
export function getRouteName(
  path: string,
  translate?: (key: string) => string
): string | undefined {
  const entry = ROUTE_NAMES[path];
  if (!entry) return undefined;
  // Com chave de dicionario, prefere a traducao; sem tradutor, cai no portugues.
  if (entry.key && translate) {
    const traduzido = translate(entry.key);
    // i18n nao inicializado devolve a chave crua: cai no portugues.
    if (traduzido && traduzido !== entry.key) return traduzido;
    return entry.name ?? nomeEmPortugues(entry.key) ?? entry.key;
  }
  return entry.name;
}

/** Nome da rota ancestral direta, para montar a trilha. */
export const ROUTE_PARENTS: Record<string, string> = {
  "/employees": "/",
  "/teams": "/employees",
  "/devices": "/",
  "/gamification": "/",
  "/monitoring": "/",
  "/violations": "/monitoring",
  "/violation-rules": "/violations",
  "/admin/violation-rules": "/monitoring",
  "/settings": "/",
  "/settings/profile": "/settings",
  "/settings/security": "/settings",
  "/settings/billing": "/settings",
  "/activities": "/",
  "/admin/departments": "/",
  "/admin/teams": "/employees",
  "/admin/ueba": "/admin/security",
  "/admin/users": "/",
  "/admin": "/",
  "/admin/dlp": "/monitoring",
  "/alerts": "/monitoring",
  "/alerts/rules": "/alerts",
  "/analytics": "/",
  "/geofencing": "/",
  "/integrations": "/",
  "/reports": "/",
  "/screenshots": "/",
  "/docs/api": "/",
  "/agents/onboarding": "/",
  "/activity-rules": "/alerts",
  "/settings/api": "/settings",
  "/settings/notifications": "/settings",
  "/settings/integrations": "/settings",
  "/help": "/",
  "/analytics/productivity": "/analytics",
  "/analytics/applications": "/analytics",
  "/analytics/trends": "/analytics",
  "/reports/scheduled": "/reports",
  "/reports/metrics": "/reports",
  "/ai-analysis": "/analytics",
  "/ai/recommendations": "/ai-analysis",
  "/ai/trends": "/ai-analysis",
  "/geofencing/alerts": "/geofencing",
  "/admin/session-recordings": "/violations",
  "/admin/file-transfers": "/violations",
  "/internet-access": "/violations",
  "/admin/roles": "/admin/users",
  "/admin/audit": "/admin/users",
  "/admin/security": "/admin/users",
  "/admin/dlp/fingerprints": "/admin/dlp/redactions",
  "/admin/dlp/policies": "/admin/dlp",
  "/admin/dlp/incidents": "/admin/dlp",
  "/admin/dlp/redactions": "/admin/dlp",
  "/admin/dlp/keywords": "/admin/dlp",
  "/admin/monitoring-policies": "/admin/security",
};
