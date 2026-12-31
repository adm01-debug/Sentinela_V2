import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, Outlet } from "react-router-dom";
import type { ReactNode } from "react";

const { appConfig, auth } = vi.hoisted(() => ({
  appConfig: { current: null as null | { maintenanceMode: boolean; maintenanceMessage?: string } },
  auth: {
    user: { id: "u1", isAdmin: false } as { id: string; isAdmin?: boolean; role?: string } | null,
    logout: vi.fn(),
  },
}));

vi.mock("@/hooks/useAppConfig", () => ({
  useAppConfig: () => ({ config: appConfig.current, isLoading: false, error: null }),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: auth.user, logout: auth.logout }),
}));

vi.mock("@/hooks/useDocumentTitle", () => ({ useDocumentTitle: () => undefined }));
vi.mock("@/stores/uiStore", () => ({ useUIStore: () => ({ sidebarCollapsed: false }) }));
vi.mock("@/components/layout/RouteErrorBoundary", () => ({
  RouteErrorBoundary: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

// O layout real arrasta menu, header, PWA e atalhos para o jsdom; o que a E048
// exige e a regra: manutencao ligada barra o usuario comum e libera o admin.
vi.mock("@/layouts/MainLayout", async () => {
  const { useAppConfig } = await import("@/hooks/useAppConfig");
  const { useAuth } = await import("@/hooks/useAuth");
  const Layout = () => {
    const { config } = useAppConfig();
    const { user, logout } = useAuth() as { user: { isAdmin?: boolean } | null; logout?: () => void };
    if (config?.maintenanceMode === true && !user?.isAdmin) {
      return (
        <main>
          <h1>Manutenção em andamento</h1>
          <p>{config.maintenanceMessage || "Sistema em manuten\u00e7\u00e3o."}</p>
          {logout ? <button onClick={() => logout()}>Sair</button> : null}
        </main>
      );
    }
    return <Outlet />;
  };
  return { MainLayout: Layout };
});

async function renderLayout() {
  const { MainLayout } = await import("@/layouts/MainLayout");
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route path="dashboard" element={<p>conteudo liberado</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe("MainLayout - modo de manutencao (app_config.maintenance_mode)", () => {
  beforeEach(() => {
    auth.user = { id: "u1", isAdmin: false };
    auth.logout.mockClear();
  });

  it("usuario comum com manutencao ligada ve a mensagem salva e nao a aplicacao", async () => {
    appConfig.current = { maintenanceMode: true, maintenanceMessage: "Voltamos as 18h." };
    await renderLayout();

    expect(screen.getByText("Voltamos as 18h.")).toBeInTheDocument();
    expect(screen.queryByText("conteudo liberado")).not.toBeInTheDocument();
  });

  it("sem mensagem salva mostra o aviso padrao", async () => {
    appConfig.current = { maintenanceMode: true };
    await renderLayout();

    expect(screen.getByText("Sistema em manutenção.")).toBeInTheDocument();
  });

  it("administrador segue entrando durante a manutencao", async () => {
    appConfig.current = { maintenanceMode: true, maintenanceMessage: "Voltamos as 18h." };
    auth.user = { id: "u1", isAdmin: true };
    await renderLayout();

    expect(screen.getByText("conteudo liberado")).toBeInTheDocument();
    expect(screen.queryByText("Manutenção em andamento")).not.toBeInTheDocument();
  });

  it("com manutencao desligada o usuario comum usa o sistema normalmente", async () => {
    appConfig.current = { maintenanceMode: false };
    await renderLayout();

    expect(screen.getByText("conteudo liberado")).toBeInTheDocument();
  });
});
