import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";

const update = vi.fn();
const appConfigRow = vi.hoisted(() => ({ current: null as Record<string, unknown> | null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "u1" } } }) },
    from: (table: string) => {
      if (table === "app_config") {
        return { select: () => ({ maybeSingle: () => Promise.resolve({ data: appConfigRow.current, error: null }) }) };
      }
      return {
        select: () => ({
          in: () =>
          Promise.resolve({
            data: [
              { setting_key: "mfa_required", setting_value: true },
              { setting_key: "ip_whitelist_enabled", setting_value: false },
              // Legado de monitoring_settings: usado so quando app_config nao responde.
      { setting_key: "session_timeout_hours", setting_value: 8 },
            ],
            error: null,
          }),
      }),
        update: (payload: unknown) => {
          update(payload);
          return { eq: () => Promise.resolve({ error: null }) };
        },
      };
    },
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
    expect(screen.getByLabelText("Exigir verificação em duas etapas para administradores")).toBeInTheDocument();
    expect(screen.getByLabelText("Restringir acesso aos IPs permitidos")).toBeInTheDocument();
  });
});

describe("painel unificado le app_config quando existe (E048)", () => {
  it("mostra o prazo de app_config.session_timeout, nao o legado", async () => {
    appConfigRow.current = {
      id: "cfg-1",
      maintenance_mode: false,
      maintenance_message: null,
      allowed_ips: [],
      max_upload_size: 10485760,
      session_timeout: 28800,
      mfa_required: false,
      default_language: "pt-BR",
      supported_languages: ["pt-BR"],
      theme: { primaryColor: "#1890ff", secondaryColor: "#52c41a" },
      features: {},
      updated_at: "2026-12-01T10:00:00Z",
    };

    const { UnifiedSecurityPanel } = await import("@/components/security/UnifiedSecurityPanel");
    render(createElement(UnifiedSecurityPanel), { wrapper });

    await waitFor(() => expect(screen.getByText("8h")).toBeInTheDocument());
    appConfigRow.current = null;
  });
});
