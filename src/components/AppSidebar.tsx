import { useState, useCallback, memo, useMemo } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Home,
  Users,
  Activity,
  FileText,
  Bell,
  Settings,
  ChevronLeft,
  BarChart3,
  Shield,
  Monitor,
  Camera,
  Globe,
  Calendar,
  Gamepad2,
  Building2,
  UserCog,
  ScrollText,
  Smartphone,
  MapPin,
  Clock,
  Route,
  HeartPulse,
  Network,
  RefreshCw,
  Boxes,
  Download,
  Key,
  Webhook,
  MessageSquare,
  MessageSquareHeart,
  Brain,
  FolderKanban,
  Timer,
  ClipboardList,
  UserCheck,
  BarChart,
  ChevronDown,
  Link2,
  ShieldCheck,
  FileCheck,
  DownloadCloud,
  Gavel,
  ClipboardCheck,
  CreditCard,
  Video,
  FileSymlink,
  Lock,
  Gauge,
  Keyboard,
  Crosshair,
  FileKey,
  FileSearch,
  Flag,
  Settings2,
  ShieldAlert,
  Radio,
  AlertOctagon,
  Fingerprint,
  Zap,
  GitBranch,
  Book,
  Wifi,
  CalendarClock,
  ShieldOff,
  EyeOff,
  Coins,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUIStore } from "@/stores";
import { useAuth } from "@/hooks/useAuth";
import { useFeatureFlags } from "@/lib/feature-flags/provider";
import { cn } from "@/utils/cn";
import { ROUTES, APP_NAME } from "@/constants";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SlaAlertsBadge } from "@/components/disputes/SlaAlertsBadge";

const DISPUTE_METRICS_PATH = "/admin/dispute-metrics";

interface NavItem {
  icon: React.ComponentType<{ className?: string }>;
  labelKey: string;
  path: string;
  /** Flag de /admin/feature-flags que precisa estar ligada para o item aparecer. */
  feature?: string;
}

interface NavSection {
  id: string;
  titleKey: string;
  defaultOpen?: boolean;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    id: "main",
    titleKey: "sections.main",
    defaultOpen: true,
    items: [
      { icon: Home, labelKey: "nav.dashboard", path: ROUTES.DASHBOARD },
      { icon: Users, labelKey: "nav.employees", path: ROUTES.EMPLOYEES },
      { icon: Activity, labelKey: "nav.activities", path: ROUTES.ACTIVITIES },
      { icon: Clock, labelKey: "Linha do Tempo", path: "/activities/timeline" },
      { icon: Monitor, labelKey: "nav.monitoring", path: "/monitoring" },
    ],
  },
  {
    id: "time",
    titleKey: "sections.timeHours",
    items: [
      { icon: Timer, labelKey: "nav.timeClock", path: "/time-clock" },
      { icon: FolderKanban, labelKey: "nav.projects", path: "/projects" },
      { icon: ClipboardList, labelKey: "nav.timesheets", path: "/timesheets" },
      { icon: UserCheck, labelKey: "nav.attendance", path: "/attendance" },
      { icon: BarChart, labelKey: "nav.hoursTracking", path: "/hours-tracking" },
    ],
  },
  {
    id: "security",
    titleKey: "sections.security",
    items: [
      { icon: Shield, labelKey: "nav.violations", path: "/violations" },
      { icon: Bell, labelKey: "nav.alerts", path: ROUTES.ALERTS },
      { icon: Camera, labelKey: "nav.screenshots", path: ROUTES.SCREENSHOTS },
      { icon: Video, labelKey: "Gravações de Sessão", path: "/admin/session-recordings" },
      { icon: FileSymlink, labelKey: "Transferências de Arquivos", path: "/admin/file-transfers" },
      { icon: Globe, labelKey: "nav.internetAccess", path: "/internet-access" },
    ],
  },
  {
    id: "analytics",
    titleKey: "sections.analytics",
    items: [
      { icon: BarChart3, labelKey: "nav.analytics", path: ROUTES.ANALYTICS },
      // As tres telas abaixo existem desde sempre e nao tinham entrada em menu
      // nenhum: so a rota em AppRoutes.tsx. Eram inalcancaveis pela interface.
      { icon: Timer, labelKey: "Produtividade", path: ROUTES.ANALYTICS_PRODUCTIVITY },
      { icon: Monitor, labelKey: "Aplicativos", path: ROUTES.ANALYTICS_APPLICATIONS },
      { icon: BarChart, labelKey: "Tendencias de Uso", path: ROUTES.ANALYTICS_TRENDS },
      { icon: FileText, labelKey: "nav.reports", path: ROUTES.REPORTS },
      {
        icon: FileText,
        labelKey: "Relatórios Agendados",
        path: "/reports/scheduled",
        feature: "advanced_reports",
      },
      {
        icon: BarChart3,
        labelKey: "Métricas Personalizadas",
        path: "/reports/metrics",
        feature: "advanced_reports",
      },
      { icon: Brain, labelKey: "nav.aiAnalysis", path: "/ai-analysis" },
      { icon: Brain, labelKey: "Recomendações IA", path: ROUTES.AI_RECOMMENDATIONS },
      { icon: BarChart3, labelKey: "Previsão de Tendências", path: ROUTES.AI_TRENDS },
    ],
  },
  {
    id: "devices",
    titleKey: "sections.devices",
    items: [
      { icon: Smartphone, labelKey: "nav.devices", path: "/devices" },
      { icon: MapPin, labelKey: "nav.geofencing", path: "/geofencing" },
      { icon: Bell, labelKey: "Alertas de Geofence", path: "/geofencing/alerts" },
    ],
  },
  {
    id: "org",
    titleKey: "sections.organization",
    items: [
      { icon: Building2, labelKey: "nav.departments", path: ROUTES.ADMIN_DEPARTMENTS },
      { icon: Users, labelKey: "nav.teams", path: ROUTES.ADMIN_TEAMS },
      { icon: GitBranch, labelKey: "nav.orgChart", path: "/organization/chart" },
      { icon: Calendar, labelKey: "nav.calendar", path: "/calendar" },
      { icon: Clock, labelKey: "nav.workSchedules", path: "/work-schedules" },
      { icon: Gamepad2, labelKey: "nav.gamification", path: "/gamification" },
    ],
  },
  {
    id: "admin",
    titleKey: "sections.admin",
    items: [
      { icon: UserCog, labelKey: "nav.users", path: ROUTES.ADMIN_USERS },
      { icon: ShieldCheck, labelKey: "nav.roles", path: ROUTES.ADMIN_ROLES },
      { icon: ScrollText, labelKey: "nav.audit", path: ROUTES.ADMIN_AUDIT },
      { icon: Lock, labelKey: "nav.security", path: ROUTES.ADMIN_SECURITY },
      { icon: FileCheck, labelKey: "nav.compliance", path: "/compliance" },
      { icon: FileCheck, labelKey: "Normas de Conformidade", path: "/admin/compliance-frameworks" },
      { icon: EyeOff, labelKey: "Privacidade das Capturas", path: "/admin/screen-capture-privacy" },
      { icon: Coins, labelKey: "FinOps e Residência", path: ROUTES.ADMIN_FINOPS },
      { icon: ShieldAlert, labelKey: "Alta Disponibilidade", path: ROUTES.ADMIN_DISASTER_RECOVERY },
      { icon: FileSearch, labelKey: "Custódia da Prova", path: ROUTES.ADMIN_FORENSICS },
      { icon: Clock, labelKey: "Tempo de Foco", path: ROUTES.ADMIN_FOCUS_TIME },
      { icon: Fingerprint, labelKey: "SSO e Provisionamento", path: ROUTES.ADMIN_SSO },
      {
        icon: RefreshCw,
        labelKey: "Sincronização de Fontes",
        path: ROUTES.ADMIN_FONTES_SINCRONIZACAO,
      },
      {
        icon: ClipboardCheck,
        labelKey: "Relatório de Ciência LGPD",
        path: "/admin/acknowledgment-report",
      },
      { icon: Gavel, labelKey: "Métricas de Contestação", path: "/admin/dispute-metrics" },
      {
        icon: Activity,
        labelKey: "Auditoria de Escalações",
        path: "/admin/dispute-escalation-audit",
      },
      { icon: Activity, labelKey: "Saúde de Integrações", path: "/admin/integrations-health" },
      { icon: Gauge, labelKey: "Telemetria de Queries", path: "/admin/telemetria" },
      { icon: ShieldAlert, labelKey: "Politicas DLP", path: "/admin/dlp/policies" },
      { icon: AlertOctagon, labelKey: "Incidentes DLP", path: "/admin/dlp/incidents" },
      { icon: ShieldOff, labelKey: "Log de Redações DLP", path: "/admin/dlp/redactions" },
      { icon: ShieldAlert, labelKey: "Palavras Sensiveis", path: "/admin/dlp/keywords" },
      { icon: CalendarClock, labelKey: "Retencao de Dados", path: "/admin/retention" },
      { icon: UserCheck, labelKey: "Isenções de Aceite", path: "/admin/policy-exemptions" },
      { icon: Keyboard, labelKey: "Detalhe de Digitação", path: "/admin/keystrokes" },
      { icon: Radio, labelKey: "Conectores SIEM", path: "/admin/siem" },
      { icon: Crosshair, labelKey: "Classificação MITRE", path: "/admin/mitre" },
      { icon: FileKey, labelKey: "Fingerprints DLP", path: "/admin/dlp/fingerprints" },
      { icon: Flag, labelKey: "Feature Flags", path: "/admin/feature-flags" },
      { icon: Settings2, labelKey: "Configurações Globais", path: "/admin/app-config" },
      { icon: CreditCard, labelKey: "Solicitações de Plano", path: "/admin/plan-requests" },
      { icon: ShieldCheck, labelKey: "Pedidos do Titular (LGPD)", path: "/admin/dsar" },
      { icon: Fingerprint, labelKey: "Analise de Comportamento (UEBA)", path: "/admin/ueba" },
      { icon: BarChart3, labelKey: "Benchmarking Setorial", path: "/admin/benchmarking" },
      { icon: Route, labelKey: "Mineracao de Processos", path: "/admin/process-mining" },
      { icon: Network, labelKey: "Mineracao de Integracoes", path: "/admin/integration-mining" },
      { icon: HeartPulse, labelKey: "Coaching e Nudges", path: "/admin/coaching" },
      {
        icon: MessageSquareHeart,
        labelKey: "Sentimento das Comunicacoes",
        path: "/admin/sentiment",
      },
      { icon: ShieldAlert, labelKey: "Inteligencia de Ameacas", path: ROUTES.ADMIN_THREAT_INTEL },
      { icon: Boxes, labelKey: "Integracao EDR/XDR", path: "/admin/edr" },
      { icon: Zap, labelKey: "Edge Functions", path: "/admin/edge-functions" },
      {
        icon: MessageSquare,
        labelKey: "Modelos de Mensagem",
        path: "/admin/message-templates",
      },
      { icon: Gauge, labelKey: "Rate Limiting", path: "/admin/rate-limits" },
      {
        icon: Smartphone,
        labelKey: "Monitoramento Mobile",
        path: "/admin/mobile-monitoring",
        feature: "mobile_app",
      },
      {
        icon: Camera,
        labelKey: "Políticas de Monitoramento",
        path: "/admin/monitoring-policies",
      },
      { icon: ShieldAlert, labelKey: "Regras de Violacao", path: "/admin/violation-rules" },
      { icon: Video, labelKey: "Relatório Live View", path: "/admin/live-view-report" },
      { icon: Wifi, labelKey: "Diagnóstico ICE/TURN", path: "/admin/ice-diagnostics" },
      { icon: Download, labelKey: "nav.exportData", path: "/export" },
    ],
  },
  {
    id: "integrations",
    titleKey: "sections.integrations",
    items: [
      { icon: Link2, labelKey: "nav.integrations", path: "/integrations" },
      { icon: Webhook, labelKey: "nav.webhooks", path: "/integrations/webhooks" },
      { icon: MessageSquare, labelKey: "nav.whatsapp", path: "/integrations/whatsapp" },
    ],
  },
  {
    id: "settings",
    titleKey: "sections.settings",
    items: [
      { icon: Settings, labelKey: "nav.settings", path: ROUTES.SETTINGS },
      // Idem: telas completas (trocar senha, MFA, sessoes, IPs bloqueados;
      // status das integracoes; plano e cobranca) sem entrada em menu nenhum.
      { icon: Lock, labelKey: "Seguranca da Conta", path: ROUTES.SETTINGS_SECURITY },
      { icon: Link2, labelKey: "Integracoes (Configuracoes)", path: ROUTES.SETTINGS_INTEGRATIONS },
      { icon: CreditCard, labelKey: "Plano e Faturamento", path: ROUTES.SETTINGS_BILLING },
      { icon: Key, labelKey: "nav.apiKeys", path: ROUTES.SETTINGS_API },
      { icon: Book, labelKey: "Documentação API", path: "/docs/api" },
      { icon: DownloadCloud, labelKey: "Onboarding do Agente", path: "/agents/onboarding" },
    ],
  },
];

export const AppSidebar = memo(function AppSidebar({
  embedded = false,
  onNavigate,
}: {
  /** Renderiza dentro de um drawer (nao usa `fixed`, sempre expandido). */
  embedded?: boolean;
  /** Chamado ao clicar num item — usado pelo drawer para se fechar. */
  onNavigate?: () => void;
}) {
  const { sidebarCollapsed, toggleSidebarCollapse } = useUIStore();
  // Dentro do drawer mobile o menu precisa estar sempre expandido.
  const collapsed = !embedded && sidebarCollapsed;
  const { user } = useAuth();
  const location = useLocation();
  const { t } = useTranslation();
  const { isEnabled: featureEnabled } = useFeatureFlags();

  const displayName = useMemo(() => {
    if (!user) return "Usuário";
    return user.name || user.email?.split("@")[0] || "Usuário";
  }, [user]);

  const displayEmail = user?.email || "";

  const initials = useMemo(() => {
    if (!displayName || displayName === "Usuário") return "U";
    return displayName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [displayName]);

  const [openSections, setOpenSections] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    navSections.forEach((section) => {
      if (
        section.defaultOpen ||
        section.items.some((item) => location.pathname.startsWith(item.path))
      ) {
        initial.add(section.id);
      }
    });
    return initial;
  });

  const toggleSection = useCallback((id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          embedded
            ? "relative flex h-full w-full flex-col"
            : "z-sticky fixed top-0 left-0 flex h-full flex-col transition-all duration-200",
          "border-r border-[hsl(var(--sidebar-border))] bg-[hsl(var(--sidebar-background))]",
          !embedded && (collapsed ? "w-[60px]" : "w-[252px]")
        )}
      >
        {/* ── Brand Header ── */}
        <div className="flex h-14 shrink-0 items-center justify-between px-3">
          {!collapsed ? (
            <div className="flex items-center gap-2.5">
              <div className="from-primary flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br to-[hsl(var(--accent))]">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="text-base font-bold tracking-tight text-[hsl(var(--sidebar-accent-foreground))]">
                {APP_NAME}
              </span>
            </div>
          ) : (
            <div className="from-primary mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br to-[hsl(var(--accent))]">
              <Shield className="h-4 w-4 text-white" />
            </div>
          )}
          {!collapsed && (
            <button
              onClick={toggleSidebarCollapse}
              className="rounded-md p-1 text-[hsl(var(--sidebar-muted))] transition-colors hover:bg-[hsl(var(--sidebar-accent))] hover:text-[hsl(var(--sidebar-foreground))]"
              aria-label={t("header.collapseSidebar")}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* ── Divider ── */}
        <div className="mx-3 border-t border-[hsl(var(--sidebar-border))]" />

        {/* ── Navigation ── */}
        <ScrollArea className="flex-1 py-2">
          <nav className="space-y-0.5 px-2" aria-label={t("header.mainNavigation")}>
            {navSections.map((section, sectionIndex) => {
              // Item marcado com `feature` so aparece com a flag ligada em
              // /admin/feature-flags. Sem isso a flag existia no painel e nao
              // governava nada: ligar/desligar nao mudava a tela.
              const itensVisiveis = section.items.filter(
                (item) => !item.feature || featureEnabled(item.feature)
              );
              if (itensVisiveis.length === 0) return null;
              const isOpen = openSections.has(section.id);
              const hasActiveItem = section.items.some(
                (item) =>
                  location.pathname === item.path || location.pathname.startsWith(item.path + "/")
              );

              return (
                <div key={section.id} className={sectionIndex > 0 ? "mt-1" : ""}>
                  {/* ── Section Header ── */}
                  {!collapsed ? (
                    <button
                      type="button"
                      onClick={() => toggleSection(section.id)}
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? `sidebar-section-${section.id}` : undefined}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold tracking-[0.08em] uppercase transition-colors",
                        hasActiveItem
                          ? "text-[hsl(var(--sidebar-primary))]"
                          : "text-[hsl(var(--sidebar-group-label))] hover:text-[hsl(var(--sidebar-foreground))]"
                      )}
                    >
                      <span>{t(section.titleKey)}</span>
                      <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <ChevronDown className="h-3 w-3" />
                      </motion.div>
                    </button>
                  ) : (
                    sectionIndex > 0 && (
                      <div className="mx-2 my-1.5 border-t border-[hsl(var(--sidebar-border)/0.5)]" />
                    )
                  )}

                  {/* ── Section Items ── */}
                  <AnimatePresence initial={false}>
                    {(isOpen || collapsed) && (
                      <motion.div
                        id={`sidebar-section-${section.id}`}
                        initial={collapsed ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden"
                      >
                        {itensVisiveis.map((item) => {
                          const isActive =
                            location.pathname === item.path ||
                            location.pathname.startsWith(item.path + "/");
                          const label = t(item.labelKey);

                          const linkContent = (
                            <NavLink
                              key={item.path}
                              to={item.path}
                              onClick={onNavigate}
                              className={cn(
                                "group relative flex items-center gap-2.5 rounded-md px-2 py-[7px] text-sm transition-all duration-150 max-md:min-h-11",
                                isActive
                                  ? "bg-[hsl(var(--sidebar-primary)/0.15)] font-medium text-[hsl(var(--sidebar-primary))]"
                                  : "text-[hsl(var(--sidebar-foreground))] hover:bg-[hsl(var(--sidebar-accent))] hover:text-[hsl(var(--sidebar-accent-foreground))]"
                              )}
                            >
                              {/* Active indicator bar */}
                              {isActive && (
                                <motion.div
                                  layoutId="sidebar-active"
                                  className="absolute top-1 bottom-1 left-0 w-[3px] rounded-full bg-[hsl(var(--sidebar-primary))]"
                                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                                />
                              )}
                              <item.icon
                                className={cn(
                                  "h-[18px] w-[18px] shrink-0 transition-colors",
                                  isActive
                                    ? "text-[hsl(var(--sidebar-primary))]"
                                    : "text-[hsl(var(--sidebar-muted))] group-hover:text-[hsl(var(--sidebar-foreground))]"
                                )}
                              />
                              {!collapsed && <span className="truncate">{label}</span>}
                              {item.path === DISPUTE_METRICS_PATH && (
                                <SlaAlertsBadge collapsed={collapsed} />
                              )}
                            </NavLink>
                          );

                          if (collapsed) {
                            return (
                              <Tooltip key={item.path}>
                                <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                                <TooltipContent side="right" className="text-xs font-medium">
                                  {label}
                                </TooltipContent>
                              </Tooltip>
                            );
                          }

                          return linkContent;
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>
        </ScrollArea>

        {/* ── Footer ── */}
        <div className="shrink-0 border-t border-[hsl(var(--sidebar-border))] px-3 py-2">
          {!collapsed ? (
            <div className="flex items-center gap-2 px-1 py-1">
              <div className="from-primary flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br to-[hsl(var(--accent))] text-xs font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[hsl(var(--sidebar-accent-foreground))]">
                  {displayName}
                </p>
                <p className="truncate text-xs text-[hsl(var(--sidebar-muted))]">{displayEmail}</p>
              </div>
            </div>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="from-primary mx-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br to-[hsl(var(--accent))] text-xs font-bold text-white">
                  {initials}
                </div>
              </TooltipTrigger>
              <TooltipContent side="right">{displayName}</TooltipContent>
            </Tooltip>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
});
