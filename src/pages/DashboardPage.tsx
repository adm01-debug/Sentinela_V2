import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Users, Activity, TrendingUp, AlertTriangle, Filter, X } from "lucide-react";
import { type Period } from "./dashboard/dashboardData";
import {
  DashboardChartsRow,
  DepartmentPieChart,
  type ChartPoint,
} from "./dashboard/DashboardCharts";
import { DashboardAlertsCard, DashboardActivityCard } from "./dashboard/DashboardCards";
import { DashboardSkeleton } from "./dashboard/DashboardSkeleton";
import {
  ALL_DEPARTMENTS,
  useActivityChart,
  useDashboardStats,
  useDepartmentDistribution,
  useProductivityChart,
  useRecentActivity,
  useRecentAlerts,
} from "@/hooks/useDashboard";
import { useChartColors } from "@/hooks/useChartColors";
import { useOnlineEmployeesCount } from "@/hooks/useActiveEmployees";
import { StatCard } from "@/components/StatCard";
import { DashboardCustomizer } from "@/components/DashboardCustomizer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/PageHeader";
import { WelcomeBanner } from "@/components/WelcomeBanner";
import { OnboardingChecklist } from "@/components/onboarding/OnboardingChecklist";

import { PresentationMode } from "@/components/dashboard/PresentationMode";
import { useDashboardLayout } from "@/hooks/useDashboardLayout";
import { AIInsights } from "@/components/dashboard/AIInsights";
import { TopApplicationsCard } from "@/components/dashboard/TopApplicationsCard";
import { SecurityPostureCard } from "@/components/dashboard/SecurityPostureCard";
import {
  DashboardDeadlines,
  DashboardNotifications,
  DashboardQuickTasks,
  DashboardSystemStatus,
} from "@/components/dashboard/DashboardOperationalWidgets";
import { useAuth } from "@/hooks/useAuth";

/** Rotulo curto para o eixo X das series diarias: 2026-12-02 -> 02/12. */
const dayLabel = (iso: string) => {
  const [, m, d] = iso.split("-");
  return d && m ? `${d}/${m}` : iso;
};

/** Sem dado por falha: mostra "—" em vez de 0, que pareceria um numero real. */
const INDISPONIVEL = "—";
const falhou = (isError: boolean) => isError;

export const DashboardPage = () => {
  const [period, setPeriod] = useState<Period>("week");
  const [showFilters, setShowFilters] = useState(false);
  const [departmentFilter, setDepartmentFilter] = useState(ALL_DEPARTMENTS);
  const [now, setNow] = useState(() => new Date());

  // Periodo e departamento alimentam TODAS as consultas — antes o seletor de
  // periodo so trocava o texto da tendencia e o filtro de departamento so
  // recortava uma lista literal, sem tocar em KPI, grafico, alerta ou atividade.
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = useDashboardStats(period, departmentFilter);
  // "Ativos Agora" precisa ser quem esta online de fato (employee_status), nao
  // o cadastro: employees.status='active' inclui quem nunca abriu o agente.
  const {
    data: onlineNow,
    isError: onlineNowError,
    refetch: refetchOnlineNow,
  } = useOnlineEmployeesCount();
  const {
    data: realAlerts,
    isError: alertsError,
    refetch: refetchAlerts,
  } = useRecentAlerts(4, departmentFilter);
  const {
    data: realActivity,
    isError: activityError,
    refetch: refetchActivity,
  } = useRecentActivity(5, departmentFilter);
  const {
    data: activityChart,
    isLoading: activityLoading,
    isError: activityChartError,
  } = useActivityChart(period, departmentFilter);
  const {
    data: productivityChart,
    isLoading: productivityLoading,
    isError: productivityError,
  } = useProductivityChart(period, departmentFilter);
  const {
    data: departments,
    isLoading: departmentsLoading,
    isError: departmentsError,
  } = useDepartmentDistribution();
  const colors = useChartColors();
  const { t } = useTranslation();
  const { widgets } = useDashboardLayout();
  const { user } = useAuth();
  // `user_risk_scores` e `dlp_incidents` tem RLS de admin/empresa: para usuario
  // comum as duas consultas voltam vazias. Montar o card nele seria exibir
  // "nenhum incidente" como se fosse ausencia de incidente, e nao falta de
  // permissao — por isso o widget so existe para admin.
  const isAdmin = user?.role === "admin" || user?.isAdmin === true;

  // O DashboardCustomizer grava a escolha em dashboard_layouts e nada no dashboard
  // a lia: o usuario configurava e a tela nao mudava. Aqui a visibilidade salva
  // passa a valer, com tudo visivel por padrao.
  const isVisible = (id: string) => widgets.find((w) => w.id === id)?.visible !== false;

  // Relógio ao vivo — atualiza a cada 30s para o indicador "Ao vivo"
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const palette = useMemo(
    () => [
      colors.primary,
      colors.accent,
      colors.success,
      colors.info,
      colors.warning,
      colors.destructive,
    ],
    [colors]
  );

  // Distribuicao real por departamento (employees ativos agrupados por
  // `department`), com a cor atribuida por posicao na paleta do tema.
  const departmentData = useMemo(() => {
    const rows = departments ?? [];
    const visible =
      departmentFilter === ALL_DEPARTMENTS ? rows : rows.filter((d) => d.name === departmentFilter);
    return visible.map((d, i) => ({ ...d, color: palette[i % palette.length] }));
  }, [departments, departmentFilter, palette]);

  const departmentOptions = useMemo(() => (departments ?? []).map((d) => d.name), [departments]);

  const activityPoints = useMemo<ChartPoint[]>(
    () =>
      activityChart?.hasData
        ? activityChart.points.map((p) => ({ label: dayLabel(p.date), value: p.value }))
        : [],
    [activityChart]
  );

  const productivityPoints = useMemo<ChartPoint[]>(
    () =>
      productivityChart?.hasData
        ? productivityChart.points.map((p) => ({ label: dayLabel(p.date), value: p.value }))
        : [],
    [productivityChart]
  );

  const trendLabel =
    period === "day"
      ? "vs. dia anterior"
      : period === "month"
        ? "vs. 30 dias anteriores"
        : "vs. semana anterior";

  // Tendencia so aparece quando ha serie historica para calcula-la. "Ativos
  // agora" nao tem: `employees` guarda status atual, sem historico — por isso o
  // card sai sem tendencia em vez de exibir um numero inventado.
  const statsCards = useMemo(
    () => [
      // `falhou` so vale quando nao ha numero na tela: com dado ja carregado uma
      // atualizacao que falha mantem o valor anterior em vez de virar zero.
      {
        title: t("dashboard.totalEmployees"),
        value: stats ? stats.totalEmployees : falhou(statsError) ? INDISPONIVEL : 0,
        icon: Users,
        iconColor: "bg-primary/10 text-primary",
        trend: stats
          ? { value: stats.employeesTrend, label: `admissões ${trendLabel}` }
          : undefined,
        accentColor: "primary" as const,
        isError: !stats && statsError,
      },
      {
        title: t("dashboard.activeNow"),
        value: onlineNow != null ? onlineNow : falhou(onlineNowError) ? INDISPONIVEL : 0,
        icon: Activity,
        iconColor: "bg-success/10 text-success",
        accentColor: "success" as const,
        pulse: true,
        isError: onlineNow == null && onlineNowError,
      },
      // A serie diaria ja alimenta o grafico de produtividade do periodo: o mesmo
      // dado vira o mini grafico do card, sem requisicao nova.
      {
        title: t("dashboard.productivity"),
        value: stats ? stats.averageProductivity + "%" : falhou(statsError) ? INDISPONIVEL : "0%",
        icon: TrendingUp,
        iconColor: "bg-warning/10 text-warning",
        trend: stats?.hasProductivityData
          ? { value: stats.productivityTrend, label: trendLabel }
          : undefined,
        accentColor: "warning" as const,
        sparklineData: productivityPoints,
        sparklineColor: "hsl(var(--warning))",
      },
      {
        title: t("dashboard.alerts"),
        value: stats ? stats.alertsInPeriod : falhou(statsError) ? INDISPONIVEL : 0,
        icon: AlertTriangle,
        iconColor: "bg-destructive/10 text-destructive",
        trend: stats
          ? { value: stats.alertsTrend, label: trendLabel, isPositive: stats.alertsTrend <= 0 }
          : undefined,
        accentColor: "destructive" as const,
        sparklineData: activityPoints,
        sparklineColor: "hsl(var(--destructive))",
      },
    ],
    [
      stats,
      t,
      trendLabel,
      onlineNow,
      productivityPoints,
      activityPoints,
      statsError,
      onlineNowError,
    ]
  );

  const alerts = useMemo(() => realAlerts ?? [], [realAlerts]);
  const activities = useMemo(() => realActivity ?? [], [realActivity]);

  const tentarNovamente = () => {
    if (statsError) void refetchStats();
    if (onlineNowError) void refetchOnlineNow();
    if (alertsError) void refetchAlerts();
    if (activityError) void refetchActivity();
  };

  if (statsLoading) return <DashboardSkeleton />;

  const totalEmployees = stats?.totalEmployees ?? 0;
  const activeEmployees = stats?.activeEmployees ?? 0;
  const productivity = stats?.averageProductivity ?? 0;
  const alertsCount = stats?.alertsCount ?? 0;

  return (
    <div className="space-y-4">
      <WelcomeBanner />
      <OnboardingChecklist />

      <PageHeader
        title={t("dashboard.title")}
        description={`${t("dashboard.subtitle")} — ${new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}`}
        showBackButton={false}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="text-muted-foreground mr-2 hidden items-center gap-1.5 text-xs sm:flex"
              aria-live="polite"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="bg-success absolute inline-flex h-full w-full animate-ping rounded-full opacity-70" />
                <span className="bg-success relative inline-flex h-2 w-2 rounded-full" />
              </span>
              <span>
                Ao vivo · {now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
            <div role="tablist" aria-label="Período" className="flex gap-1 sm:mr-2">
              {(["day", "week", "month"] as Period[]).map((p) => (
                <Button
                  key={p}
                  role="tab"
                  aria-selected={period === p}
                  variant={period === p ? "default" : "outline"}
                  onClick={() => setPeriod(p)}
                  className="min-h-11 min-w-11 px-3 sm:min-h-9 sm:min-w-9"
                >
                  {p === "day" ? "Dia" : p === "week" ? "Semana" : "Mês"}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9"
              aria-label={departmentFilter !== ALL_DEPARTMENTS ? "Filtros (1 ativo)" : "Filtros"}
              aria-expanded={showFilters}
            >
              <Filter className="mr-1.5 h-4 w-4" />
              Filtros
              {departmentFilter !== ALL_DEPARTMENTS && (
                <Badge
                  variant="secondary"
                  className="ml-1.5 flex h-5 min-w-5 items-center justify-center px-1"
                >
                  1
                </Badge>
              )}
            </Button>
            <PresentationMode
              slides={[
                {
                  id: "kpis",
                  title: "Indicadores-chave",
                  content: (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {statsCards.map((card) => (
                        <StatCard key={card.accentColor} {...card} />
                      ))}
                    </div>
                  ),
                },
                {
                  id: "charts",
                  title: "Tendências & Performance",
                  content: (
                    <DashboardChartsRow
                      colors={colors}
                      period={period}
                      activity={activityPoints}
                      productivity={productivityPoints}
                      isLoading={activityLoading || productivityLoading}
                      isError={activityChartError || productivityError}
                    />
                  ),
                },
                {
                  id: "ops",
                  title: "Alertas, Atividade & Departamentos",
                  content: (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                      <DashboardAlertsCard alerts={alerts} />
                      <DashboardActivityCard activities={activities} />
                      <DepartmentPieChart
                        departmentData={departmentData}
                        isLoading={departmentsLoading}
                        isError={departmentsError}
                      />
                    </div>
                  ),
                },
              ]}
            />
            <DashboardCustomizer />
          </div>
        }
      />

      {showFilters && (
        <div className="bg-muted/30 flex items-center gap-4 rounded-md border p-3">
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Departamento" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_DEPARTMENTS}>Todos os departamentos</SelectItem>
              {departmentOptions.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {departmentFilter !== ALL_DEPARTMENTS && (
            <Button variant="ghost" size="sm" onClick={() => setDepartmentFilter(ALL_DEPARTMENTS)}>
              <X className="mr-1 h-4 w-4" />
              Limpar
            </Button>
          )}
        </div>
      )}

      {/* Stats Cards */}
      {isVisible("stats") && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statsCards.map((card, i) => (
            <div
              key={card.accentColor}
              className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both"
              style={{ animationDelay: `${i * 80}ms`, animationDuration: "400ms" }}
            >
              <StatCard {...card} />
            </div>
          ))}
        </div>
      )}

      {isVisible("insights") && (
        <AIInsights
          totalEmployees={totalEmployees}
          activeEmployees={activeEmployees}
          productivity={productivity}
          alertsCount={alertsCount}
          isError={statsError && !stats}
          onRetry={tentarNovamente}
        />
      )}

      {isVisible("charts") && (
        <DashboardChartsRow
          colors={colors}
          period={period}
          activity={activityPoints}
          productivity={productivityPoints}
          isLoading={activityLoading || productivityLoading}
          isError={activityError || productivityError}
        />
      )}

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {isVisible("alerts") && (
          <DashboardAlertsCard
            alerts={alerts}
            isError={alertsError && alerts.length === 0}
            onRetry={tentarNovamente}
          />
        )}
        {isVisible("activity") && (
          <DashboardActivityCard
            activities={activities}
            isError={activityError && activities.length === 0}
            onRetry={tentarNovamente}
          />
        )}
        {isVisible("department") && (
          <DepartmentPieChart
            departmentData={departmentData}
            isLoading={departmentsLoading}
            isError={departmentsError}
          />
        )}
        {isVisible("apps") && <TopApplicationsCard />}
      </div>

      {isAdmin && isVisible("security") && <SecurityPostureCard />}

      {/* Estes quatro widgets existiam no repo desde jan/2026 sem nenhum
          consumidor. Aqui eles recebem dados reais: `tasks`, `security_violations`,
          os prazos legais dos pedidos LGPD e a edge `health-check`. */}
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
        {isVisible("quick-tasks") && <DashboardQuickTasks />}
        {isVisible("notifications") && <DashboardNotifications />}
        {isVisible("deadlines") && <DashboardDeadlines />}
        {isAdmin && isVisible("system-status") && <DashboardSystemStatus />}
      </div>
    </div>
  );
};

export default DashboardPage;
