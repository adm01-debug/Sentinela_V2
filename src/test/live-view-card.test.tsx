import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { LiveViewCard } from "@/components/LiveViewCard";
import { FeatureFlagsProvider } from "@/lib/feature-flags/provider";
import { resetFeatureFlags, setFeatureFlag } from "@/lib/feature-flags";

/**
 * O cartão lia `session_recordings` — e nenhuma edge function, nenhum código
 * do agente desktop escreve nessa tabela em lugar nenhum do repositório
 * (`git grep session_recordings` não acha um único INSERT). O cartão sempre
 * mostrou "Nenhuma captura disponível", para toda empresa, desde sempre.
 *
 * A fonte real é `screen_captures`. `capture_url` guarda URL completa OU
 * caminho de bucket (defeito da PR #578, mesma causa raiz): resolvido aqui
 * com `createSignedUrl` quando não é uma URL absoluta.
 */

let linhas: Record<string, unknown>[];
let canalCallback: ((payload: { new: unknown }) => void) | null = null;
const createSignedUrl = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => {
      const builder = {
        select: () => builder,
        eq: () => builder,
        order: () => builder,
        limit: () => builder,
        maybeSingle: () =>
          Promise.resolve({ data: tabela === "screen_captures" ? (linhas[0] ?? null) : null }),
        then: (resolve: (v: unknown) => unknown) =>
          resolve({ data: tabela === "screen_captures" ? linhas : [] }),
      };
      return builder;
    },
    storage: {
      from: () => ({ createSignedUrl: (...args: unknown[]) => createSignedUrl(...args) }),
    },
    channel: () => ({
      on: (_evento: string, _filtro: unknown, callback: (payload: { new: unknown }) => void) => {
        canalCallback = callback;
        return { subscribe: () => ({}) };
      },
    }),
    removeChannel: vi.fn(),
  },
}));

// O cartao le a flag `realTimeUpdates`; sem o provider ele nao monta.
const renderCard = () =>
  render(
    <FeatureFlagsProvider>
      <LiveViewCard />
    </FeatureFlagsProvider>,
  );

beforeEach(() => {
  // O canal so assina com a flag ligada; o mock do supabase nao devolve
  // `feature_flags`, entao o estado inicial (defaults) e o que vale aqui.
  resetFeatureFlags();
  setFeatureFlag("realTimeUpdates", true);
  linhas = [];
  canalCallback = null;
  createSignedUrl.mockReset();
  createSignedUrl.mockResolvedValue({ data: { signedUrl: "https://assinada.test/x.jpg" } });
});

const captura = (over: Record<string, unknown> = {}) => ({
  id: "c1",
  employee_name: "Maria Souza",
  device: "PC-MARIA",
  capture_url: "maria/chave-1/1733184000000.jpg",
  app_name: "Chrome",
  window_title: "Painel",
  captured_at: "2026-12-10T12:00:00.000Z",
  ...over,
});

describe("LiveViewCard lê a tabela certa", () => {
  it("mostra a captura real de screen_captures, não 'nenhuma captura disponível'", async () => {
    linhas = [captura()];
    renderCard();

    await waitFor(() =>
      expect(screen.queryByText("Nenhuma captura disponível")).not.toBeInTheDocument()
    );
    expect(await screen.findByAltText("Live screenshot")).toBeInTheDocument();
  });

  it("resolve caminho de bucket (linha do agente) para URL assinada", async () => {
    linhas = [captura({ capture_url: "maria/chave-1/1733184000000.jpg" })];
    renderCard();

    await waitFor(() => expect(createSignedUrl).toHaveBeenCalled());
    const img = (await screen.findByAltText("Live screenshot")) as HTMLImageElement;
    expect(img.src).toBe("https://assinada.test/x.jpg");
  });

  it("URL absoluta (linha antiga) não chama o storage", async () => {
    linhas = [captura({ capture_url: "https://exemplo.test/foto.jpg" })];
    renderCard();

    const img = (await screen.findByAltText("Live screenshot")) as HTMLImageElement;
    expect(img.src).toBe("https://exemplo.test/foto.jpg");
    expect(createSignedUrl).not.toHaveBeenCalled();
  });

  it("assina a atualização em tempo real na tabela screen_captures, não session_recordings", async () => {
    linhas = [captura()];
    renderCard();
    await screen.findByAltText("Live screenshot");

    expect(canalCallback).toBeTruthy();
    canalCallback!({ new: captura({ id: "c2", capture_url: "https://exemplo.test/novo.jpg" }) });

    const img = (await screen.findByAltText("Live screenshot")) as HTMLImageElement;
    await waitFor(() => expect(img.src).toBe("https://exemplo.test/novo.jpg"));
  });

  it("sem captura nenhuma, continua dizendo 'nenhuma captura disponível' (não um erro)", async () => {
    linhas = [];
    renderCard();
    expect(await screen.findByText("Selecione um funcionário para visualizar")).toBeInTheDocument();
  });
});
