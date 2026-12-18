import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";
import IntegrationsHealthPage from "@/pages/admin/IntegrationsHealthPage";
import { EDGE_FUNCTIONS } from "@/config/edge-functions";

// Painel de saude das integracoes: a lista de funcoes monitoradas precisa ser
// conferida no gateway, nao so por logs antigos. Uma edge removida do projeto
// respondia 404 e o painel seguia dizendo "operacional".

const EMPTY = { data: [], count: 0, error: null };

function tabela() {
  const builder: Record<string, unknown> = {};
  // `not` entrou quando a saude do WhatsApp passou a conferir a presenca da
  // credencial por contagem com filtro (sem trazer o token ao navegador).
  for (const metodo of ["select", "eq", "in", "not", "gte", "order", "limit"]) {
    builder[metodo] = () => builder;
  }
  builder.maybeSingle = () => Promise.resolve({ data: null, error: null });
  builder.then = (resolve: (value: unknown) => unknown) => Promise.resolve(EMPTY).then(resolve);
  return builder;
}

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => tabela() },
}));

vi.mock("@/components/admin/ChaosCoverageCard", () => ({
  ChaosCoverageCard: () => <div data-testid="chaos" />,
}));

// Os cards de observabilidade Slack tem teste de contrato proprio
// (slack-observability-cards.test.tsx); aqui o alvo sao os canais de edge.
vi.mock("@/components/admin/SlackIntegrationsCard", () => ({
  SlackIntegrationsCard: () => <div data-testid="slack-integrations" />,
}));
vi.mock("@/components/admin/SlackDlqCard", () => ({
  SlackDlqCard: () => <div data-testid="slack-dlq" />,
}));
vi.mock("@/components/admin/SlackUptimeHistoryCard", () => ({
  SlackUptimeHistoryCard: () => <div data-testid="slack-uptime" />,
}));
vi.mock("@/components/admin/SlackWebhookMttrCard", () => ({
  SlackWebhookMttrCard: () => <div data-testid="slack-mttr" />,
}));
vi.mock("@/components/admin/SlackFallbackSettingsCard", () => ({
  SlackFallbackSettingsCard: () => <div data-testid="slack-fallback-settings" />,
}));
vi.mock("@/components/admin/SlackFallbackHistoryCard", () => ({
  SlackFallbackHistoryCard: () => <div data-testid="slack-fallback-history" />,
}));

const renderPage = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
  return render(<IntegrationsHealthPage />, { wrapper: Wrapper });
};

describe("IntegrationsHealthPage", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://projeto.supabase.co");
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response("ok", { status: 200 })))
    );
  });

  it("verifica no gateway toda funcao de push monitorada", async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText("3/3")).toBeTruthy());
    const alvos = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.map((c) =>
      String(c[0])
    );
    expect(alvos.some((url) => url.endsWith("/functions/v1/send-push-notification"))).toBe(true);
    expect(alvos.some((url) => url.endsWith("/functions/v1/notify-dispute-decision"))).toBe(true);
    expect(alvos.some((url) => url.endsWith("/functions/v1/escalate-dispute-sla"))).toBe(true);
  });

  it("mostra o canal de funcoes fora do ar e expoe quais quebraram", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((url: string) =>
        Promise.resolve(
          new Response(url.includes("delete-user-data") ? "nao" : "ok", {
            status: url.includes("delete-user-data") ? 404 : 200,
          })
        )
      )
    );
    renderPage();
    await waitFor(() =>
      expect(screen.getByText(/funcao\(oes\) essencial\(is\) fora do ar/)).toBeTruthy()
    );
    // O nome aparece no canal essencial e, por consequencia, no canal completo.
    expect(screen.getAllByText(/delete-user-data/).length).toBeGreaterThan(0);
  });
  it("confere no gateway todas as funcoes publicadas do catalogo", async () => {
    // Derivado de EDGE_FUNCTIONS: o numero estava escrito a mao (51) e
    // quebrava a cada edge nova, sem apontar nada de errado no produto.
    const total = EDGE_FUNCTIONS.length;
    renderPage();
    await waitFor(() => expect(screen.getByText(`${total}/${total}`)).toBeTruthy());
    const alvos = (fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.map((c) =>
      String(c[0])
    );
    const nomes = EDGE_FUNCTIONS.map((fn) => fn.name);
    const faltando = nomes.filter(
      (nome) => !alvos.some((url) => url.endsWith(`/functions/v1/${nome}`))
    );
    expect(faltando).toEqual([]);
    expect(screen.getByText(`Todas as ${EDGE_FUNCTIONS.length} funcoes publicadas`)).toBeTruthy();
  });
});
