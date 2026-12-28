import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import { PermissionGuard } from "@/guards";
import { PERMISSIONS } from "@/constants/permissions";

const toastError = vi.fn();

vi.mock("sonner", () => ({
  toast: { error: (...args: unknown[]) => toastError(...args) },
}));

const permissionsRef = { current: [] as string[], isLoading: false };

vi.mock("@/hooks/usePermissions", () => ({
  usePermissions: () => ({
    permissions: permissionsRef.current,
    isLoading: permissionsRef.isLoading,
    hasPermission: (p: string) => permissionsRef.current.includes(p),
  }),
}));

function renderGuard() {
  return render(
    <MemoryRouter initialEntries={["/admin/roles"]}>
      <Routes>
        <Route path="/dashboard" element={<div>dashboard</div>} />
        <Route
          path="/admin/roles"
          element={
            <PermissionGuard permission={PERMISSIONS.ADMIN_ROLES}>
              <div>matriz de permissoes</div>
            </PermissionGuard>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("PermissionGuard", () => {
  it("libera quando a permissao configurada esta atribuida", () => {
    permissionsRef.current = [PERMISSIONS.ADMIN_ROLES];
    permissionsRef.isLoading = false;
    renderGuard();
    expect(screen.getByText("matriz de permissoes")).toBeTruthy();
  });

  it("manda para o dashboard quando falta a permissao", () => {
    toastError.mockClear();
    permissionsRef.current = [PERMISSIONS.EMPLOYEES_VIEW];
    permissionsRef.isLoading = false;
    renderGuard();
    expect(screen.getByText("dashboard")).toBeTruthy();
  });

  it("avisa que falta permissao em vez de sumir sem explicacao", () => {
    toastError.mockClear();
    permissionsRef.current = [PERMISSIONS.EMPLOYEES_VIEW];
    permissionsRef.isLoading = false;
    renderGuard();
    expect(toastError).toHaveBeenCalledWith(
      "Seu perfil não tem acesso a esta tela. Fale com o administrador.",
      { id: "acesso-negado" }
    );
  });

  it("nao avisa quando a permissao esta atribuida", () => {
    toastError.mockClear();
    permissionsRef.current = [PERMISSIONS.ADMIN_ROLES];
    permissionsRef.isLoading = false;
    renderGuard();
    expect(toastError).not.toHaveBeenCalled();
  });

  it("as constantes usam o formato modulo.acao do banco", () => {
    expect(PERMISSIONS.ADMIN_ROLES).toBe("roles.view");
    expect(PERMISSIONS.EMPLOYEES_VIEW).toBe("employees.view");
    expect(PERMISSIONS.TEAMS_VIEW).toBe("teams.view");
  });
});
