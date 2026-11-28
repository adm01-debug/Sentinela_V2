import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import RolesPage from "@/pages/RolesPage";

const insert = vi.fn();
const update = vi.fn();
const remove = vi.fn();
const from = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (...args: unknown[]) => from(...args) },
}));

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: { role: "admin", isAdmin: true } }),
}));

const rolesData = [
  {
    id: "r-admin",
    name: "Administrador",
    description: "Acesso total",
    is_system: true,
    permissions: [{ id: "p1", name: "employees.view", module: "employees", action: "view" }],
  },
];

vi.mock("@/hooks/useGranularPermissions", () => ({
  useRolesWithPermissions: () => ({ data: rolesData, isLoading: false }),
  usePermissionsByModule: () => ({
    employees: [{ id: "p1", name: "employees.view", module: "employees", action: "view" }],
  }),
  useBulkUpdateRolePermissions: () => ({ mutate: vi.fn(), isPending: false }),
  useCreateRole: () => ({ mutate: insert, isPending: false }),
  useUpdateRole: () => ({ mutate: update, isPending: false }),
  useDeleteRole: () => ({ mutate: remove, isPending: false }),
}));

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return (
    <MemoryRouter>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  insert.mockReset();
  update.mockReset();
  remove.mockReset();
  from.mockReset();
});

describe("funcoes e permissoes - cadastro", () => {
  it("cria uma funcao nova com nome e descricao", async () => {
    render(<RolesPage />, { wrapper });

    fireEvent.click(screen.getByRole("button", { name: /nova funcao/i }));
    fireEvent.change(screen.getByLabelText("Nome"), {
      target: { value: "Supervisor de turno" },
    });
    fireEvent.change(screen.getByLabelText("Descricao"), {
      target: { value: "Acompanha escalas" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^salvar$/i }));

    await waitFor(() => {
      expect(insert).toHaveBeenCalledWith(
        { name: "Supervisor de turno", description: "Acompanha escalas" },
        expect.objectContaining({ onSuccess: expect.any(Function) })
      );
    });
  });

  it("nao oferece excluir para funcao do sistema", () => {
    render(<RolesPage />, { wrapper });
    expect(screen.queryByRole("button", { name: /excluir/i })).toBeNull();
  });
});
