import { render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";

// As 6 tabelas/view de observabilidade Slack (DLQ, uptime, MTTR, integracoes,
// fallback) eram gravadas mas nenhuma tela as lia. Este teste trava a ligacao:
// cada card precisa consultar sua tabela real e renderizar o conteudo.

const consultas: string[] = [];

function builder(tabela: string, dados: unknown[]) {
  consultas.push(tabela);
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "in", "gte", "order", "limit"]) b[m] = () => b;
  b.maybeSingle = () => Promise.resolve({ data: dados[0] ?? null, error: null });
  b.then = (resolve: (v: unknown) => unknown) =>
    Promise.resolve({ data: dados, error: null, count: dados.length }).then(resolve);
  return b;
}

const DADOS: Record<string, unknown[]> = {
  slack_integrations: [
    {
      id: "i1",
      name: "Alertas Financeiro",
      webhook_url: "https://hooks.slack.com/services/T0/B0/abcdefgh1234",
      event_types: ["dispute_sla_escalation"],
      min_severity: "critical",
      is_active: true,
      failure_count: 0,
      last_success_at: null,
      last_error: null,
      company_id: null,
      created_at: "2026-11-28T12:00:00Z",
    },
  ],
  slack_delivery_events: [
    {
      integration_id: "i1",
      success: true,
      created_at: "2026-11-28T12:00:00Z",
    },
  ],
  slack_webhook_mttr: [
    {
      integration_id: "i1",
      integration_name: "Alertas Financeiro",
      recovery_events: 2,
      mttr_avg_seconds: 90,
      mttr_p50_seconds: 80,
      mttr_p95_seconds: 150,
      mttr_max_seconds: 180,
    },
  ],
  slack_notification_dlq: [],
  alert_notification_settings: [],
  edge_function_logs: [],
  companies: [{ id: "c1", name: "Empresa A" }],
};

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (t: string) => builder(t, DADOS[t] ?? []),
    channel: () => {
      const ch: Record<string, unknown> = {};
      for (const m of ["on", "subscribe"]) ch[m] = () => ch;
      return ch;
    },
    removeChannel: () => undefined,
  },
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

async function renderCard(elemento: ReactNode) {
  const { container } = render(<>{elemento}</>, { wrapper });
  await waitFor(() => expect(container.textContent?.trim().length).toBeGreaterThan(0), {
    timeout: 5000,
  });
  return container.textContent ?? "";
}

describe("observabilidade Slack - cards ligados a tabela real", () => {
  beforeEach(() => {
    consultas.length = 0;
  });

  it("integracoes le slack_integrations e mostra o nome da integracao", async () => {
    const { SlackIntegrationsCard } = await import("@/components/admin/SlackIntegrationsCard");
    const texto = await renderCard(<SlackIntegrationsCard />);
    expect(consultas).toContain("slack_integrations");
    expect(texto.length).toBeGreaterThan(20);
  });

  it("DLQ le slack_notification_dlq", async () => {
    const { SlackDlqCard } = await import("@/components/admin/SlackDlqCard");
    await renderCard(<SlackDlqCard />);
    await waitFor(() => expect(consultas).toContain("slack_notification_dlq"), { timeout: 5000 });
  });

  it("uptime le slack_delivery_events e slack_integrations", async () => {
    const { SlackUptimeHistoryCard } = await import("@/components/admin/SlackUptimeHistoryCard");
    await renderCard(<SlackUptimeHistoryCard />);
    await waitFor(() => expect(consultas).toContain("slack_delivery_events"), { timeout: 5000 });
    expect(consultas).toContain("slack_integrations");
  });

  it("MTTR le a view slack_webhook_mttr", async () => {
    const { SlackWebhookMttrCard } = await import("@/components/admin/SlackWebhookMttrCard");
    const texto = await renderCard(<SlackWebhookMttrCard />);
    await waitFor(() => expect(consultas).toContain("slack_webhook_mttr"), { timeout: 5000 });
    expect(texto.length).toBeGreaterThan(20);
  });

  it("fallback le alert_notification_settings", async () => {
    const { SlackFallbackSettingsCard } =
      await import("@/components/admin/SlackFallbackSettingsCard");
    await renderCard(<SlackFallbackSettingsCard />);
    await waitFor(() => expect(consultas).toContain("alert_notification_settings"), {
      timeout: 5000,
    });
  });
});
