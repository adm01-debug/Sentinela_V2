import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

const { userRef, fromMock, rpcMock } = vi.hoisted(() => ({
  userRef: { current: { id: "user-1", isAdmin: false, role: "user" } as
    | { id: string; isAdmin?: boolean; role?: string }
    | null },
  fromMock: vi.fn(),
  rpcMock: vi.fn(),
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ user: userRef.current, isAuthenticated: !!userRef.current }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: fromMock, rpc: rpcMock, auth: { getUser: vi.fn() } },
}));

vi.mock("@/hooks/useSecurity", async () => {
  const actual = await vi.importActual<typeof import("@/hooks/useSecurity")>(
    "@/hooks/useSecurity"
  );
  return {
    ...actual,
    useSecurity: () => ({
      securityState: { lastActivity: new Date(), sessionStarted: new Date(), isIdle: false, activeSessions: 1 },
      showIdleWarning: false,
      sessionMinutes: actual.minutosDeInatividade(1800),
      warningSeconds: 300,
      updateActivity: vi.fn(),
      validateSession: vi.fn(),
      logSecurityEvent: vi.fn(),
      generateCSRFToken: vi.fn(),
      sanitizeInput: vi.fn(),
      sanitizeHTML: vi.fn(),
      isSecure: true,
    }),
  };
});

vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => <nav>menu</nav> }));
vi.mock("@/components/Header", () => ({ Header: () => <header>topo</header> }));
vi.mock("@/components/HealthMonitor", () => ({ HealthMonitor: () => null }));
vi.mock("@/components/PWAInstallPrompt", () => ({ PWAInstallPrompt: () => null }));
vi.mock("@/components/ServiceWorkerUpdateNotice", () => ({ ServiceWorkerUpdateNotice: () => null }));
vi.mock("@/components/CommandPalette", () => ({ CommandPalette: () => null }));
vi.mock("@/components/ScrollToTopButton", () => ({ ScrollToTopButton: () => null }));
vi.mock("@/components/KeyboardShortcutsProvider", () => ({
  KeyboardShortcutsProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import { MainLayout } from "@/layouts/MainLayout";
import { decidirManutencao } from "@/hooks/useMaintenanceGuard";
import { minutosDeInatividade as minutosDoSessao } from "@/hooks/useSecurity";

function layoutBuilder(rows: unknown[]) {
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "or", "eq", "is", "order", "limit", "maybeSingle"]) {
    builder[method] = vi.fn(() => builder);
  }
  builder.then = (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) =>
    Promise.resolve({
      data: rows,
      error: null,
    }).then(ok, bad);
  return builder;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return (
    <MemoryRouter>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </MemoryRouter>
  );
};

beforeEach(() => {
  userRef.current = { id: "user-1", isAdmin: false, role: "user" };
  fromMock.mockReset();
  rpcMock.mockReset();
  rpcMock.mockResolvedValue({ data: "company-1", error: null });
});

describe("decidirManutencao", () => {
  it("linha desligada deixa o sistema aberto", () => {
    expect(decidirManutencao([{ maintenance_mode: false }], false)).toEqual({ active: false });
  });

  it("linha ligada fecha para usuario comum com a mensagem salva", () => {
    expect(
      decidirManutencao([{ maintenance_mode: true, maintenance_message: "Voltamos as 22h" }], false)
    ).toEqual({ active: true, message: "Voltamos as 22h", canBypass: false });
  });

  it("mensagem vazia cai no texto padrao", () => {
    const decisao = decidirManutencao([{ maintenance_mode: true, maintenance_message: "  " }], false);
    expect(decisao).toMatchObject({ active: true });
    expect(decisao.active && decisao.message).toContain("atualizando o sistema");
  });

  it("admin continua entrando mesmo com manutencao ligada", () => {
    expect(decidirManutencao([{ maintenance_mode: true }], true)).toMatchObject({
      active: true,
      canBypass: true,
    });
  });
});

describe("minutosDeInatividade", () => {
  it("usa o session_timeout salvo (1800 s = 30 min)", () => {
    expect(minutosDoSessao(1800)).toBe(30);
  });

  it("aplica piso de 5 min e padrao de 15 sem valor", () => {
    expect(minutosDoSessao(60)).toBe(5);
    expect(minutosDoSessao(null)).toBe(15);
  });
});

describe("MainLayout com manutencao ligada", () => {
  it("usuario comum ve a mensagem em vez do sistema", async () => {
    fromMock.mockReturnValue(
      layoutBuilder([{ maintenance_mode: true, maintenance_message: "Voltamos as 22h", company_id: "company-1" }])
    );
    render(<MainLayout />, { wrapper });

    expect(await screen.findByTestId("maintenance-message")).toHaveTextContent("Voltamos as 22h");
    expect(screen.getByText(/programada/i)).toBeInTheDocument();
    expect(screen.queryByText("menu")).not.toBeInTheDocument();
  });

  it("admin navega o sistema normal", async () => {
    userRef.current = { id: "user-1", isAdmin: true, role: "admin" };
    fromMock.mockReturnValue(
      layoutBuilder([{ maintenance_mode: true, maintenance_message: "Voltamos as 22h" }])
    );
    render(<MainLayout />, { wrapper });

    expect(await screen.findByText("menu")).toBeInTheDocument();
    expect(screen.queryByTestId("maintenance-message")).not.toBeInTheDocument();
  });

  it("sem manutencao o sistema abre normalmente", async () => {
    fromMock.mockReturnValue(layoutBuilder([{ maintenance_mode: false }]));
    render(<MainLayout />, { wrapper });

    expect(await screen.findByText("menu")).toBeInTheDocument();
  });
});
