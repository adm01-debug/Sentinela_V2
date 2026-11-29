import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ViolationRulesPage from "@/pages/admin/ViolationRulesPage";
import { RULE_TYPES } from "@/hooks/useViolationRulesPage";
import type { ViolationRule } from "@/hooks/useViolationRulesPage";

const handleOpenCreate = vi.fn();
const handleToggle = vi.fn();
const handleSubmit = vi.fn();

const base = {
  searchTerm: "",
  setSearchTerm: vi.fn(),
  typeFilter: "all",
  setTypeFilter: vi.fn(),
  severityFilter: "all",
  setSeverityFilter: vi.fn(),
  statusFilter: "all",
  setStatusFilter: vi.fn(),
  isDialogOpen: false,
  isDeleteDialogOpen: false,
  setIsDeleteDialogOpen: vi.fn(),
  editingRule: null,
  deletingRule: null,
  setDeletingRule: vi.fn(),
  formData: {
    name: "",
    description: "",
    type: "blocked_site",
    severity: "medium",
    is_active: true,
    notify_employee: false,
    notify_admin: true,
  },
  setFormData: vi.fn(),
  rules: [],
  stats: {
    total: 0,
    active: 0,
    byType: [],
    bySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
  },
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  handleOpenCreate,
  handleOpenEdit: vi.fn(),
  handleCloseDialog: vi.fn(),
  handleSubmit,
  handleDelete: vi.fn(),
  handleToggle,
  RULE_TYPES,
};

type HookState = ReturnType<typeof import("@/hooks/useViolationRulesPage").useViolationRulesPage>;

const hookState: { current: HookState } = { current: base as unknown as HookState };

vi.mock("@/hooks/useViolationRulesPage", async () => {
  const actual = await vi.importActual<typeof import("@/hooks/useViolationRulesPage")>(
    "@/hooks/useViolationRulesPage"
  );
  return {
    ...actual,
    useViolationRulesPage: () => hookState.current,
  };
});

const rule: ViolationRule = {
  id: "r1",
  name: "linkedin.com",
  description: "rede social bloqueada",
  type: "blocked_site" as const,
  severity: "critical" as const,
  is_active: true,
  notify_employee: true,
  notify_admin: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

function renderPage() {
  return render(
    <MemoryRouter>
      <ViolationRulesPage />
    </MemoryRouter>
  );
}

describe("ViolationRulesPage", () => {
  beforeEach(() => {
    handleOpenCreate.mockClear();
    handleToggle.mockClear();
    handleSubmit.mockClear();
    hookState.current = base as unknown as HookState;
  });

  it("oferece os tipos aceitos pelo banco e nenhum tipo inexistente", () => {
    renderPage();
    const values = RULE_TYPES.map((t) => t.value);
    expect(values).toEqual([
      "blocked_site",
      "blocked_keyword",
      "blocked_app",
      "blocked_file_extension",
      "work_hours",
    ]);
    expect(values).not.toContain("geofence");
  });

  it("abre o formulario de criacao e so salva com valor preenchido", () => {
    hookState.current = { ...base, isDialogOpen: true } as unknown as HookState;
    renderPage();
    const salvar = screen.getByRole("button", { name: "Criar regra" });
    expect(salvar).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(base.handleCloseDialog).toHaveBeenCalled();
  });

  it("lista a regra com severidade e permite alternar o status", () => {
    hookState.current = {
      ...base,
      rules: [rule],
      stats: { ...base.stats, total: 1, active: 1 },
    } as unknown as HookState;
    renderPage();
    expect(screen.getByText("linkedin.com")).toBeInTheDocument();
    expect(screen.getByText("Site bloqueado")).toBeInTheDocument();
    expect(screen.getByText("Critica")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Desativar linkedin.com" }));
    expect(handleToggle).toHaveBeenCalledWith(rule);
  });

  it("mostra estado vazio orientando a criar a primeira regra", () => {
    renderPage();
    expect(screen.getByText(/Nenhuma regra cadastrada/)).toBeInTheDocument();
  });
});
