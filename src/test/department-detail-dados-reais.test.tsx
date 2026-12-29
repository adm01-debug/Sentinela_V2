import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DepartmentDetailPage from "@/pages/DepartmentDetailPage";
import { useDashboardStats } from "@/hooks/useDashboard";
import { useDepartment } from "@/hooks/useDepartments";

vi.mock("@/hooks/useDepartments", () => ({
  useDepartment: vi.fn(),
}));

vi.mock("@/hooks/useDashboard", () => ({
  useDashboardStats: vi.fn(),
  ALL_DEPARTMENTS: "all",
}));

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/departments/dep-1"]}>
      <Routes>
        <Route path="/departments/:id" element={<DepartmentDetailPage />} />
      </Routes>
    </MemoryRouter>
  );

const statsBase = {
  totalEmployees: 0,
  activeEmployees: 0,
  averageProductivity: 0,
  productivityTrend: 0,
  alertsCount: 0,
  employeesTrend: 0,
  alertsInPeriod: 0,
  alertsTrend: 0,
  hasProductivityData: false,
  productiveSecondsInPeriod: 0,
};

beforeEach(() => {
  vi.mocked(useDepartment).mockReturnValue({
    data: { id: "dep-1", name: "Comercial", created_at: "", updated_at: "" },
    isLoading: false,
  } as never);
  vi.mocked(useDashboardStats).mockReturnValue({ data: statsBase, isLoading: false } as never);
});

describe("DepartmentDetailPage — metricas reais", () => {
  it("mostra funcionarios ativos do departamento em vez de employee_count inexistente", () => {
    vi.mocked(useDashboardStats).mockReturnValue({
      data: {
        ...statsBase,
        activeEmployees: 12,
        hasProductivityData: true,
        averageProductivity: 73,
        productiveSecondsInPeriod: 23400,
      },
      isLoading: false,
    } as never);

    renderPage();

    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("Funcionários ativos")).toBeInTheDocument();
    expect(screen.getByText("73%")).toBeInTheDocument();
    expect(screen.getByText("6 h 30 min")).toBeInTheDocument();
    expect(screen.queryByText("N/A")).not.toBeInTheDocument();
  });

  it("consulta as estatisticas do departamento na janela do dia", () => {
    renderPage();

    expect(vi.mocked(useDashboardStats)).toHaveBeenCalledWith("day", "Comercial");
  });

  it("mostra ausencia de registro quando nao ha produtividade no dia", () => {
    renderPage();

    expect(screen.getByText("Sem registro hoje")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.queryByText("N/A")).not.toBeInTheDocument();
  });
});
