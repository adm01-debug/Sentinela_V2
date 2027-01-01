import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

const consulta = <T,>(data: T) => ({
  data,
  isLoading: false,
  isError: false,
  isFetching: false,
  error: null,
  refetch: vi.fn(),
});

vi.mock("@/hooks/useIntegrationMining", async (original) => ({
  ...(await original<typeof import("@/hooks/useIntegrationMining")>()),
  useEmpresaDoUsuario: () => consulta("empresa-1"),
}));

vi.mock("@/hooks/useCollaborationSentiment", async (original) => ({
  ...(await original<typeof import("@/hooks/useCollaborationSentiment")>()),
  useCollaborationSentiment: () =>
    consulta([
      {
        pessoa: "Ana",
        media: -6,
        tom: "critico",
        eventos: 8,
        eventos_periodo: 10,
        cobertura: 0.8,
        confiavel: true,
        pior_evento: -9,
      },
    ]),
  useCollaborationSentimentDaily: () =>
    consulta([{ dia: "2026-12-30", media: -6, eventos: 8, tensos: 1, criticos: 2 }]),
}));

import SentimentPage from "@/pages/admin/SentimentPage";

const abre = () =>
  render(
    <MemoryRouter>
      <SentimentPage />
    </MemoryRouter>
  );

describe("SentimentPage", () => {
  it("a aba Evolução diária mostra a série, nao um painel vazio", async () => {
    abre();
    await userEvent.click(screen.getByRole("tab", { name: "Evolução diária" }));
    expect(screen.getByText("Evolução do tom da equipe")).toBeInTheDocument();
    expect(screen.getByText("30/12/26")).toBeInTheDocument();
  });

  it("o cartao de criticos sai em vermelho", () => {
    abre();
    const cartao = screen.getByText("Críticos").closest(".rounded-lg, [class*='border']");
    expect(cartao?.querySelector(".text-destructive")?.textContent).toBe("1");
  });
});
