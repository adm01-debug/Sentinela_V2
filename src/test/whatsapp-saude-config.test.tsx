import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { useIntegrations } from "@/hooks/useIntegrations";

// `whatsapp_notification_settings` nao e gravada por nenhum arquivo do repo e
// esta com 0 linhas em producao; a config que a edge `send-whatsapp` carrega e
// `whatsapp_config`. Estes testes prendem a tabela certa e garantem que nenhuma
// coluna de token entra no select que roda no navegador.
const tabelasLidas: string[] = [];
const colunasPedidas: Record<string, string> = {};

const fromMock = vi.fn((tabela: string) => {
  tabelasLidas.push(tabela);
  const chain = {
    select: (colunas: string) => {
      colunasPedidas[tabela] = colunas;
      return chain;
    },
    order: () => chain,
    limit: () =>
      Promise.resolve({
        data:
          tabela === "whatsapp_config"
            ? [
                {
                  id: "cfg1",
                  provider: "evolution",
                  phone_number_id: null,
                  evolution_instance_name: "PRINCIPAL",
                  is_active: true,
                },
              ]
            : [],
        error: null,
      }),
  };
  return chain;
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (t: string) => fromMock(t) },
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("saude do WhatsApp - tabela de configuracao", () => {
  beforeEach(() => {
    tabelasLidas.length = 0;
    for (const k of Object.keys(colunasPedidas)) delete colunasPedidas[k];
    fromMock.mockClear();
  });

  it("le whatsapp_config e nunca whatsapp_notification_settings", async () => {
    const { result } = renderHook(() => useIntegrations(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(tabelasLidas).toContain("whatsapp_config");
    expect(tabelasLidas).not.toContain("whatsapp_notification_settings");
  });

  it("nao pede nenhuma coluna de segredo no select do navegador", async () => {
    const { result } = renderHook(() => useIntegrations(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const colunas = colunasPedidas["whatsapp_config"] ?? "";
    expect(colunas).not.toMatch(/access_token/);
    expect(colunas).not.toMatch(/evolution_instance_token/);
    expect(colunas).not.toMatch(/webhook_verify_token/);
    expect(colunas).toMatch(/is_active/);
  });

  it("identifica a instancia da Evolution quando nao ha numero da Meta", async () => {
    const { result } = renderHook(() => useIntegrations(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const wa = result.current.integrations.find((i) => i.type === "whatsapp");
    expect(wa?.name).toBe("WhatsApp: PRINCIPAL");
    expect(wa?.enabled).toBe(true);
  });
});
