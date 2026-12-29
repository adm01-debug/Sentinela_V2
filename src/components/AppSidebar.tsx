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
import { getRouteName } from "@/constants/route-names";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SlaAlertsBadge } from "@/components/disputes/SlaAlertsBadge";

const DISPUTE_METRICS_PATH = "/admin/dispute-metrics";

interface NavItem {
  icon: React.ComponentType<{ className?: string }>;
  /** Rota. O nome vem de ROUTE_NAMES (fonte unica). */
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
      { icon: Home, path: ROUTES.DASHBOARD },
      { icon: Users, path: ROUTES.EMPLOYEES },
      { icon: Activity, path: ROUTES.ACTIVITIES },
      { icon: Clock, path: "/activities/timeline" },
      { icon: Monitor, path: "/monitoring" },
    ],
  },
  {
    id: "time",
    titleKey: "sections.timeHours",
    items: [
      { icon: Timer, path: "/time-clock" },
      { icon: FolderKanban, path: "/projects" },
      { icon: ClipboardList, path: "/timesheets" },
      { icon: UserCheck, path: "/attendance" },
      { icon: BarChart, path: "/hours-tracking" },
    ],
  },
  {
    id: "security",
    titleKey: "sections.security",
    items: [
      { icon: Shield, path: "/violations" },
      { icon: Bell, path: ROUTES.ALERTS },
      { icon: Camera, path: ROUTES.SCREENSHOTS },
      { icon: Video, path: "/admin/session-recordings" },
      { icon: FileSymlink, path: "/admin/file-transfers" },
      { icon: Globe, path: "/internet-access" },
    ],
  },
  {
    id: "analytics",
    titleKey: "sections.analytics",
    items: [
      { icon: BarChart3, path: ROUTES.ANALYTICS },
      // As tres telas abaixo existem desde sempre e nao tinham entrada em menu
      // nenhum: so a rota em AppRoutes.tsx. Eram inalcancaveis pela interface.
      { icon: Timer, path: ROUTES.ANALYTICS_PRODUCTIVITY },
      { icon: Monitor, path: ROUTES.ANALYTICS_APPLICATIONS },
      { icon: BarChart, path: ROUTES.ANALYTICS_TRENDS },
      { icon: FileText, path: ROUTES.REPORTS },
      { icon: FileText, path: "/reports/scheduled", feature: "advanced_reports" },
      { icon: BarChart3, path: "/reports/metrics", feature: "advanced_reports" },
      { icon: Brain, path: "/ai-analysis" },
      { icon: Brain, path: ROUTES.AI_RECOMMENDATIONS },
      { icon: BarChart3, path: ROUTES.AI_TRENDS },
    ],
  },
  {
    id: "devices",
    titleKey: "sections.devices",
    items: [
      { icon: Smartphone, path: "/devices" },
      { icon: MapPin, path: "/geofencing" },
      { icon: Bell, path: "/geofencing/alerts" },
    ],
  },
  {
    id: "org",
    titleKey: "sections.organization",
    items: [
      { icon: Building2, path: ROUTES.ADMIN_DEPARTMENTS },
      { icon: Users, path: ROUTES.ADMIN_TEAMS },
      { icon: GitBranch, path: "/organization/chart" },
      { icon: Calendar, path: "/calendar" },
      { icon: Clock, path: "/work-schedules" },
      { icon: Gamepad2, path: "/gamification" },
    ],
  },
  {
    id: "admin",
    titleKey: "sections.admin",
    items: [
      { icon: UserCog, path: ROUTES.ADMIN_USERS },
      { icon: ShieldCheck, path: ROUTES.ADMIN_ROLES },
      { icon: ScrollText, path: ROUTES.ADMIN_AUDIT },
      { icon: Lock, path: ROUTES.ADMIN_SECURITY },
      { icon: FileCheck, path: "/compliance" },
      { icon: FileCheck, path: "/admin/compliance-frameworks" },
      { icon: EyeOff, path: "/admin/screen-capture-privacy" },
      { icon: Coins, path: ROUTES.ADMIN_FINOPS },
      { icon: ShieldAlert, path: ROUTES.ADMIN_DISASTER_RECOVERY },
      { icon: FileSearch, path: ROUTES.ADMIN_FORENSICS },
      { icon: Clock, path: ROUTES.ADMIN_FOCUS_TIME },
      { icon: Fingerprint, path: ROUTES.ADMIN_SSO },
      { icon: RefreshCw, path: ROUTES.ADMIN_FONTES_SINCRONIZACAO },
      { icon: ClipboardCheck, path: "/admin/acknowledgment-report" },
      { icon: Gavel, path: "/admin/dispute-metrics" },
      { icon: Activity, path: "/admin/dispute-escalation-audit" },
      { icon: Activity, path: "/admin/integrations-health" },
      { icon: Gauge, path: "/admin/telemetria" },
      { icon: ShieldAlert, path: "/admin/dlp/policies" },
      { icon: AlertOctagon, path: "/admin/dlp/incidents" },
      { icon: ShieldOff, path: "/admin/dlp/redactions" },
      { icon: ShieldAlert, path: "/admin/dlp/keywords" },
      { icon: CalendarClock, path: "/admin/retention" },
      { icon: UserCheck, path: "/admin/policy-exemptions" },
      { icon: Keyboard, path: "/admin/keystrokes" },
      { icon: Radio, path: "/admin/siem" },
      { icon: Crosshair, path: "/admin/mitre" },
      { icon: FileKey, path: "/admin/dlp/fingerprints" },
      { icon: Flag, path: "/admin/feature-flags" },
      { icon: Settings2, path: "/admin/app-config" },
      { icon: CreditCard, path: "/admin/plan-requests" },
      { icon: ShieldCheck, path: "/admin/dsar" },
      { icon: Fingerprint, path: "/admin/ueba" },
      { icon: BarChart3, path: "/admin/benchmarking" },
      { icon: Route, path: "/admin/process-mining" },
      { icon: Network, path: "/admin/integration-mining" },
      { icon: HeartPulse, path: "/admin/coaching" },
      { icon: MessageSquareHeart, path: "/admin/sentiment" },
      { icon: ShieldAlert, path: ROUTES.ADMIN_THREAT_INTEL },
      { icon: Boxes, path: "/admin/edr" },
      { icon: Zap, path: "/admin/edge-functions" },
      { icon: MessageSquare, path: "/admin/message-templates" },
      { icon: Gauge, path: "/admin/rate-limits" },
      { icon: Smartphone, path: "/admin/mobile-monitoring", feature: "mobile_app" },
      { icon: Camera, path: "/admin/monitoring-policies" },
      { icon: ShieldAlert, path: "/admin/violation-rules" },
      { icon: Video, path: "/admin/live-view-report" },
      { icon: Wifi, path: "/admin/ice-diagnostics" },
      { icon: Download, path: "/export" },
    ],
  },
  {
    id: "integrations",
    titleKey: "sections.integrations",
    items: [
      { icon: Link2, path: "/integrations" },
      { icon: Webhook, path: "/integrations/webhooks" },
      { icon: MessageSquare, path: "/integrations/whatsapp" },
    ],
  },
  {
    id: "settings",
    titleKey: "sections.settings",
    items: [
      { icon: Settings, path: ROUTES.SETTINGS },
      // Idem: telas completas (trocar senha, MFA, sessoes, IPs bloqueados;
      // status das integracoes; plano e cobranca) sem entrada em menu nenhum.
      { icon: Lock, path: ROUTES.SETTINGS_SECURITY },
      { icon: Link2, path: ROUTES.SETTINGS_INTEGRATIONS },
      { icon: CreditCard, path: ROUTES.SETTINGS_BILLING },
      { icon: Key, path: ROUTES.SETTINGS_API },
      { icon: Book, path: "/docs/api" },
      { icon: DownloadCloud, path: "/agents/onboarding" },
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
                        {section.items
                          .filter((item) => !item.feature || featureEnabled(item.feature))
                          .map((item) => {
                            const isActive =
                              location.pathname === item.path ||
                              location.pathname.startsWith(item.path + "/");
                            const label = getRouteName(item.path, t) ?? item.path;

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
