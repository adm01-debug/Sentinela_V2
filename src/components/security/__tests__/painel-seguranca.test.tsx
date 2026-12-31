import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";

const update = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "u1" } } }) },
    from: () => ({
      select: () => ({
        in: () =>
          Promise.resolve({
            data: [
              { setting_key: "mfa_required", setting_value: true },
              { setting_key: "ip_whitelist_enabled", setting_value: false },
              { setting_key: "session_timeout_hours", setting_value: 8 },
            ],
            error: null,
          }),
      }),
      update: (payload: unknown) => {
        update(payload);
        return { eq: () => Promise.resolve({ error: null }) };
      },
    }),
  },
}));

vi.mock("@/hooks/useMFA", () => ({
  useMFA: () => ({ isEnrolled: true, factors: [], loading: false, checkMFAStatus: vi.fn() }),
}));
vi.mock("@/hooks/useDeviceDetection", () => ({ useDeviceDetection: () => ({}) }));
vi.mock("@/hooks/useBlockedIPs", () => ({ useBlockedIPs: () => ({ data: [], blockedIPs: [] }) }));
vi.mock("@/hooks/useReauthentication", () => ({
  useReauthentication: () => ({
    requiresReauth: () => false,
    requestReauth: vi.fn(),
    verifyPassword: vi.fn(),
    verifyMFA: vi.fn(),
    cancelReauth: vi.fn(),
    isRequired: false,
    action: null,
    isVerifying: false,
    error: null,
  }),
}));

import { SecurityAlertsTab } from "@/components/security/SecurityAlertsTab";

function wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return createElement(QueryClientProvider, { client: qc }, children);
}

const alertaNaoLido = {
  id: "alerta-1",
  read: false,
  severity: "high",
  title: "Uso de USB nao autorizado",
  violation_type: "usb_unauthorized",
  created_at: new Date().toISOString(),
};

describe("aba de alertas de seguranca", () => {
  beforeEach(() => update.mockClear());

  it("oferece marcar como lido quando a acao esta disponivel", () => {
    render(createElement(SecurityAlertsTab, { alerts: [alertaNaoLido], onMarkAsRead: vi.fn() }), {
      wrapper,
    });
    expect(screen.getByText(/marcar como lido/i)).toBeInTheDocument();
  });

  it("nao mostra a acao em alerta ja lido", () => {
    render(
      createElement(SecurityAlertsTab, {
        alerts: [{ ...alertaNaoLido, read: true }],
        onMarkAsRead: vi.fn(),
      }),
      { wrapper }
    );
    expect(screen.queryByText(/marcar como lido/i)).not.toBeInTheDocument();
  });

  it("dispara onMarkAsRead com o id do alerta", () => {
    const onMarkAsRead = vi.fn();
    render(createElement(SecurityAlertsTab, { alerts: [alertaNaoLido], onMarkAsRead }), {
      wrapper,
    });
    fireEvent.click(screen.getByText(/marcar como lido/i));
    expect(onMarkAsRead).toHaveBeenCalledWith("alerta-1");
  });

  it("exibe mensagem de vazio quando nao ha alertas", () => {
    render(createElement(SecurityAlertsTab, { alerts: [] }), { wrapper });
    expect(screen.getByText(/Nenhum alerta de seguran/i)).toBeInTheDocument();
  });
});

describe("painel unificado le monitoring_settings como chave-valor", () => {
  it("mostra os valores reais gravados nas chaves", async () => {
    const { UnifiedSecurityPanel } = await import("@/components/security/UnifiedSecurityPanel");
    render(createElement(UnifiedSecurityPanel), { wrapper });
    await waitFor(() => expect(screen.getByText("8h")).toBeInTheDocument());
    expect(screen.getByLabelText("Exigir MFA para todos os usuários")).toBeInTheDocument();
    expect(screen.queryByLabelText("Restringir acesso aos IPs permitidos")).not.toBeInTheDocument();
    expect(screen.queryByText("Whitelist de IP")).not.toBeInTheDocument();
  });
});

describe("E049 - alcance do bloqueio e whitelist sem atalho inexistente", () => {
  it("o painel de IPs bloqueados diz que vale para envio de dados dos agentes, nao para login", () => {
    const fs = require("fs");
    const src = fs.readFileSync(require("path").resolve(__dirname, "../../BlockedIPsPanel.tsx"), "utf8");
    expect(src).toMatch(/envio de dados dos agentes/);
    expect(src).toMatch(/n.o para o login no site/);
  });
  it("nao existe chave nem selo de bypass de autenticacao na whitelist", () => {
    const fs = require("fs");
    const path = require("path");
    const manager = fs.readFileSync(path.resolve(__dirname, "../IPWhitelistManager.tsx"), "utf8");
    const hook = fs.readFileSync(path.resolve(__dirname, "../../../hooks/useIPWhitelist.ts"), "utf8");
    expect(manager).not.toMatch(/wl-bypass-auth|Bypass Autentica/);
    expect(hook).not.toMatch(/bypass_auth: data|bypass_auth\?:|bypass_auth: boolean/);
    expect(hook).toMatch(/bypass_auth: false/);
  });
});
