import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import DashboardPage from "../DashboardPage";

// Mocks
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

// Argumentos recebidos pelos hooks de dados: e o que prova que o seletor de
// periodo e o filtro de departamento chegam as consultas, em vez de so mudarem
// texto na tela (era o bug: `period` alimentava apenas o rotulo da tendencia e
// `departmentFilter` recortava uma lista literal).
const hookCalls = {
  stats: [] as unknown[][],
  alerts: [] as unknown[][],
  activity: [] as unknown[][],
  activityChart: [] as unknown[][],
  productivityChart: [] as unknown[][],
};

vi.mock("@/hooks/useActiveEmployees", () => ({
  // "Ativos Agora" le employee_status (quem esta online), nao o cadastro.
  // O valor e diferente de activeEmployees (50) de proposito: o teste abaixo
  // falha se o card voltar a usar o cadastro.
  useOnlineEmployeesCount: () => ({ data: 7, isLoading: false }),
  useActiveEmployees: () => ({ data: [], isLoading: false }),
}));

vi.mock("@/hooks/useDashboard", () => ({
  ALL_DEPARTMENTS: "all",
  SEM_DEPARTAMENTO: "Sem departamento",
  useDashboardStats: (...args: unknown[]) => {
    hookCalls.stats.push(args);
    return {
      data: {
        totalEmployees: 100,
        activeEmployees: 50,
        averageProductivity: 87,
        alertsCount: 3,
        employeesTrend: 4.5,
        alertsInPeriod: 2,
        alertsTrend: -10,
        hasProductivityData: true,
        productivityTrend: 1.5,
      },
      isLoading: false,
    };
  },
  useRecentAlerts: (...args: unknown[]) => {
    hookCalls.alerts.push(args);
    return { data: [], isLoading: false };
  },
  useRecentActivity: (...args: unknown[]) => {
    hookCalls.activity.push(args);
    return { data: [], isLoading: false };
  },
  useActivityChart: (...args: unknown[]) => {
    hookCalls.activityChart.push(args);
    return {
      data: { points: [{ date: "2026-12-01", value: 90 }], hasData: true },
      isLoading: false,
      isError: false,
    };
  },
  useProductivityChart: (...args: unknown[]) => {
    hookCalls.productivityChart.push(args);
    return {
      data: { points: [{ date: "2026-12-01", value: 80 }], hasData: true },
      isLoading: false,
      isError: false,
    };
  },
  useDepartmentDistribution: () => ({
    data: [
      { name: "Engenharia", value: 7 },
      { name: "Sem departamento", value: 2 },
    ],
    isLoading: false,
    isError: false,
  }),
  useTopApplications: () => ({ data: [], isLoading: false }),
}));

const ALL_WIDGETS = [
  { id: "stats", type: "stats", title: "Indicadores", visible: true },
  { id: "insights", type: "custom", title: "Insights de IA", visible: true },
  { id: "charts", type: "chart", title: "Tendencias", visible: true },
  { id: "alerts", type: "alerts", title: "Alertas", visible: true },
  { id: "activity", type: "security", title: "Atividade", visible: true },
  { id: "department", type: "ranking", title: "Departamentos", visible: true },
  { id: "apps", type: "employees", title: "Aplicacoes", visible: true },
];
let mockedWidgets = ALL_WIDGETS;

vi.mock("@/hooks/useDashboardLayout", () => ({
  useDashboardLayout: () => ({ widgets: mockedWidgets }),
}));

// O widget de postura de seguranca so e montado para admin: as duas tabelas que
// ele le (user_risk_scores, dlp_incidents) tem RLS de admin/empresa.
let mockedIsAdmin = false;
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "u1", isAdmin: mockedIsAdmin } }),
}));
vi.mock("@/components/dashboard/SecurityPostureCard", () => ({
  SecurityPostureCard: () => <div data-testid="security-posture" />,
}));

vi.mock("@/hooks/useChartColors", () => ({
  useChartColors: () => ({
    primary: "#000",
    accent: "#111",
    success: "#222",
    info: "#333",
    warning: "#444",
    destructive: "#555",
  }),
}));

vi.mock("@/components/StatCard", () => ({
  StatCard: ({ title, value }: any) => (
    <div data-testid="stat-card">
      <div data-testid="stat-title">{title}</div>
      <div data-testid="stat-value">{value}</div>
    </div>
  ),
  StatCardsGrid: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/DashboardCustomizer", () => ({
  DashboardCustomizer: () => <div data-testid="dashboard-customizer" />,
}));

vi.mock("@/components/PageTransition", () => ({
  PageTransition: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/WelcomeBanner", () => ({
  WelcomeBanner: () => <div data-testid="welcome-banner" />,
}));

vi.mock("../dashboard/DashboardCharts", () => ({
  DashboardChartsRow: () => <div data-testid="charts-row" />,
  DepartmentPieChart: () => <div data-testid="pie-chart" />,
}));

vi.mock("../dashboard/DashboardCards", () => ({
  DashboardAlertsCard: () => <div data-testid="alerts-card" />,
  DashboardActivityCard: () => <div data-testid="activity-card" />,
}));

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hookCalls.stats = [];
    hookCalls.alerts = [];
    hookCalls.activity = [];
    hookCalls.activityChart = [];
    hookCalls.productivityChart = [];
  });

  const renderDashboard = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <DashboardPage />
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  it("renders stats cards correctly", () => {
    renderDashboard();

    expect(screen.getByText("dashboard.title")).toBeInTheDocument();

    const titles = screen.getAllByTestId("stat-title");
    expect(titles.some((t) => t.textContent === "dashboard.totalEmployees")).toBe(true);

    const values = screen.getAllByTestId("stat-value");
    expect(values.some((v) => v.textContent === "100")).toBe(true);
    // "Ativos Agora" e quem esta online (employee_status), nao o cadastro:
    // 7 vem de useOnlineEmployeesCount; 50 (activeEmployees) e o valor errado.
    expect(values.some((v) => v.textContent === "7")).toBe(true);
    expect(values.some((v) => v.textContent === "50")).toBe(false);
    expect(values.some((v) => v.textContent === "87%")).toBe(true);
    // O card de alertas mostra `alertsInPeriod` (2), a grandeza que a propria
    // tendencia "vs periodo anterior" descreve. Antes mostrava `alertsCount`
    // (3), o total acumulado de nao lidas, que ignora o filtro de periodo.
    expect(values.some((v) => v.textContent === "2")).toBe(true);
    expect(values.some((v) => v.textContent === "3")).toBe(false);
  });

  it("toggles filters visibility", () => {
    renderDashboard();

    const filterButton = screen.getByRole("button", { name: /Filtros/i });

    // Select component trigger text "Todos os departamentos" should not be present initially
    expect(screen.queryByText("Todos os departamentos")).not.toBeInTheDocument();

    fireEvent.click(filterButton);

    // Now it should be visible
    expect(screen.getByText("Todos os departamentos")).toBeInTheDocument();
  });

  it("esconde os widgets desmarcados no personalizador", () => {
    mockedWidgets = ALL_WIDGETS.map((w) => (w.id === "stats" ? { ...w, visible: false } : w));

    renderDashboard();

    expect(screen.queryAllByTestId("stat-title")).toHaveLength(0);
    mockedWidgets = ALL_WIDGETS;
  });

  it("changes period when buttons are clicked", () => {
    renderDashboard();

    const monthButton = screen.getByRole("tab", { name: /Mês/i });

    fireEvent.click(monthButton);
    expect(monthButton).toHaveClass("bg-primary");
  });

  it("propaga o periodo selecionado para todas as consultas, nao so para o rotulo", () => {
    renderDashboard();

    expect(hookCalls.stats.at(-1)).toEqual(["week", "all"]);
    expect(hookCalls.activityChart.at(-1)).toEqual(["week", "all"]);
    expect(hookCalls.productivityChart.at(-1)).toEqual(["week", "all"]);

    fireEvent.click(screen.getByRole("tab", { name: /Mês/i }));

    expect(hookCalls.stats.at(-1)).toEqual(["month", "all"]);
    expect(hookCalls.activityChart.at(-1)).toEqual(["month", "all"]);
    expect(hookCalls.productivityChart.at(-1)).toEqual(["month", "all"]);
    expect(hookCalls.alerts.at(-1)).toEqual([4, "all"]);
    expect(hookCalls.activity.at(-1)).toEqual([5, "all"]);
  });

  it("nao mostra mais os departamentos fixos que nao existiam no banco", () => {
    renderDashboard();

    fireEvent.click(screen.getByRole("button", { name: /Filtros/i }));

    expect(screen.getByText("Todos os departamentos")).toBeInTheDocument();
    // Antes o <Select> tinha engineering/marketing/sales/hr escritos no JSX e um
    // donut com Engenharia 35 / Marketing 22 / Vendas 28 / RH 15 / Financeiro 18
    // / Suporte 10. A lista agora vem de useDepartmentDistribution.
    for (const antigo of ["Marketing", "Vendas", "Financeiro", "Suporte"]) {
      expect(screen.queryByText(antigo)).not.toBeInTheDocument();
    }
  });

  it("nao exibe nomes ficticios quando alertas e atividades vem vazios", () => {
    renderDashboard();

    for (const nome of [
      "Carlos Silva",
      "Ana Costa",
      "Pedro Santos",
      "Maria Oliveira",
      "João Lima",
    ]) {
      expect(screen.queryByText(new RegExp(nome))).not.toBeInTheDocument();
    }
  });

  it("monta a postura de seguranca so para admin", () => {
    mockedIsAdmin = false;
    const semAdmin = renderDashboard();
    expect(screen.queryByTestId("security-posture")).not.toBeInTheDocument();
    semAdmin.unmount();

    mockedIsAdmin = true;
    renderDashboard();
    expect(screen.getByTestId("security-posture")).toBeInTheDocument();
    mockedIsAdmin = false;
  });

  it("exibe zero em vez de numeros ficticios quando o banco nao responde", () => {
    renderDashboard();

    const values = screen.getAllByTestId("stat-value").map((v) => v.textContent);
    // Os literais 128/45/87%/3 eram o fallback hardcoded de empresa inventada.
    expect(values).not.toContain("128");
    expect(values).toContain("100");
  });
});
