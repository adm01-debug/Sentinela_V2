import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { ButtonLoading } from "@/components/ui";

// ButtonLoading era exportado pelo barril do ui desde sempre e nenhum
// consumidor o usava: as telas montavam <Loader2 className="animate-spin" />
// na mao dentro do botao. Este teste trava o comportamento que os botoes
// passaram a depender.
describe("ButtonLoading", () => {
  it("mostra o texto de processamento junto com o spinner", () => {
    render(<ButtonLoading>Salvando</ButtonLoading>);

    expect(screen.getByText("Salvando")).toBeInTheDocument();
    expect(document.querySelector("svg")).not.toBeNull();
  });

  it("usa 'Processando' quando nao recebe texto", () => {
    render(<ButtonLoading />);

    expect(screen.getByText("Processando...")).toBeInTheDocument();
  });
});

// As duas telas que ainda montavam <Loader2> na mao dentro do botao passaram a
// usar os spinners do ui. Trava o resultado: se alguem voltar a mao, o teste
// quebra. A varredura e textual de proposito � montar InviteUserPage inteira
// exigiria mock de rede, e o alvo aqui e o padrao de spinner, nao a pagina.
describe("paginas sem spinner montado a mao no botao", () => {
  const casos = [
    ["InviteUserPage", "src/pages/InviteUserPage.tsx", "ButtonLoading"],
    ["AgentOnboardingPage", "src/pages/AgentOnboardingPage.tsx", "Spinner"],
  ] as const;

  it.each(casos)("%s importa o spinner do ui (%s)", async (_nome, caminho, esperado) => {
    const { readFileSync } = await import("node:fs");
    const fonte = readFileSync(caminho, "utf8");
    expect(fonte).toContain(esperado);
  });

  it.each(casos)("%s nao usa Loader2 dentro de botao (%s)", async (_nome, caminho) => {
    const { readFileSync } = await import("node:fs");
    const fonte = readFileSync(caminho, "utf8");
    // AgentOnboardingPage usa Loader2 num aviso de "aguardando sinal", que nao
    // e botao � por isso a checagem e so do padrao antigo dentro de <Button>.
    expect(fonte).not.toMatch(/<Button[^>]*>[\s\S]{0,200}<Loader2/);
  });
});
