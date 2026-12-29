import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { EmployeesPage } from "../EmployeesPage";

// Mocks
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const employeeFixture = {
  id: "1",
  name: "Employee One",
  department: "IT",
  status: "active",
};

// Estado controlavel: os testes de dialog precisam abrir/editar os flags
// (isEditOpen, isDeleteOpen, isDeviceOpen) e ver a pagina reagir. Um objeto
// fixo devolvido pelo mock nao permite isso.
const defaultHookState = () => ({
  employees: [employeeFixture],
  filteredEmployees: [employeeFixture],
  teams: [{ id: "1", name: "Team Alpha" }],
  stats: { total: 1, active: 1, inactive: 0, withTeam: 0, withDevices: 0 },
  isError: false,
  refetch: vi.fn(),
  loading: false,
  filters: { searchTerm: "", statusFilter: "all", teamFilter: "all" },
  setSearchTerm: vi.fn(),
  setStatusFilter: vi.fn(),
  setTeamFilter: vi.fn(),
  clearFilters: vi.fn(),
  isCreateOpen: false,
  openEditDialog: vi.fn(),
  openDeleteDialog: vi.fn(),
  openDeviceDialog: vi.fn(),
  handleUnassignDevice: vi.fn(),
  selectedEmployee: null as typeof employeeFixture | null,
  formData: {
    name: "",
    email: "",
    department: "",
    position: "",
    team_id: "",
    status: "active",
    hire_date: "",
    phone: "",
    notes: "",
  },
  setFormData: vi.fn(),
  deviceData: { device_name: "", device_type: "desktop", is_primary: false },
  setDeviceData: vi.fn(),
  isEditOpen: false,
  isDeleteOpen: false,
  isDeviceOpen: false,
  isUpdating: false,
  isDeleting: false,
  isAssigningDevice: false,
  handleUpdate: vi.fn(),
  handleCreate: vi.fn(),
  handleDelete: vi.fn(),
  handleAssignDevice: vi.fn(),
  setIsCreateOpen: vi.fn(),
  closeEditDialog: vi.fn(),
  closeDeleteDialog: vi.fn(),
  closeDeviceDialog: vi.fn(),
});

let mockHookState: ReturnType<typeof defaultHookState>;

vi.mock("@/hooks/useEmployeesPage", () => ({
  useEmployeesPage: () => mockHookState,
}));

vi.mock("@/hooks/useChartColors", () => ({
  useChartColors: () => ({
    success: "#000",
    muted: "#111",
    warning: "#222",
    destructive: "#333",
    border: "#444",
    primary: "#555",
  }),
}));

// Mock Recharts
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  BarChart: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid="bar-chart">{children}</div>
  ),
  Bar: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
  PieChart: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  Pie: () => <div />,
  Cell: () => <div />,
}));

vi.mock("@/components/PageTransition", () => ({
  PageTransition: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/employees/EmployeeStatsCards", () => ({
  EmployeeStatsCards: () => <div data-testid="stats-cards" />,
}));

vi.mock("@/components/employees/EmployeeFilters", () => ({
  // O mock precisa repassar `graficos`: e ali que o EmployeeFilters real coloca
  // o botao que abre os graficos. Sem repassar, o botao some da pagina (E070).
  EmployeeFilters: ({ graficos }: { graficos?: React.ReactNode }) => (
    <div data-testid="employee-filters">{graficos}</div>
  ),
}));

vi.mock("@/components/employees/EmployeeTable", () => ({
  EmployeeTable: () => <div data-testid="employee-table" />,
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

describe("EmployeesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHookState = defaultHookState();
  });

  const renderEmployees = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <EmployeesPage />
        </BrowserRouter>
      </QueryClientProvider>
    );
  };

  it("renders correctly", async () => {
    renderEmployees();
    expect(screen.getByText("employees.title")).toBeInTheDocument();
    expect(screen.getByText("employees.addEmployee")).toBeInTheDocument();
    expect(screen.getByTestId("stats-cards")).toBeInTheDocument();
    expect(screen.getByTestId("employee-filters")).toBeInTheDocument();
    expect(screen.getByTestId("employee-table")).toBeInTheDocument();
    // Os graficos comecam recolhidos para a lista aparecer na primeira tela (E070).
    expect(screen.queryByTestId("bar-chart")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /gr[aá]ficos/i }));
    expect(await screen.findByTestId("bar-chart")).toBeInTheDocument();
    expect(screen.getByTestId("pie-chart")).toBeInTheDocument();
  });

  it("navigates to create page on button click", () => {
    renderEmployees();
    const addButton = screen.getByText("employees.addEmployee");
    fireEvent.click(addButton);
    expect(mockNavigate).toHaveBeenCalledWith("/employees/new");
  });

  it("abre o dialog de edicao quando isEditOpen esta ligado", () => {
    mockHookState.isEditOpen = true;
    mockHookState.selectedEmployee = employeeFixture;
    mockHookState.formData = { ...mockHookState.formData, name: "Employee One" };
    renderEmployees();
    expect(screen.getByText("Editar Funcionário")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Employee One")).toBeInTheDocument();
  });

  it("abre a confirmacao de exclusao nomeando o funcionario", () => {
    mockHookState.isDeleteOpen = true;
    mockHookState.selectedEmployee = employeeFixture;
    renderEmployees();
    expect(screen.getByText("Excluir funcionário")).toBeInTheDocument();
    expect(screen.getByText(/Remover Employee One/)).toBeInTheDocument();
  });

  it("abre o dialog de vinculo de dispositivo quando isDeviceOpen esta ligado", () => {
    mockHookState.isDeviceOpen = true;
    mockHookState.selectedEmployee = employeeFixture;
    renderEmployees();
    expect(screen.getByText("Vincular Dispositivo")).toBeInTheDocument();
    expect(screen.getByText(/Vincule um dispositivo a Employee One/)).toBeInTheDocument();
  });
});
