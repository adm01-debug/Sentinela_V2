import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SkipLinks } from "../SkipLinks";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (k: string) =>
      ({
        "a11y.skipToContent": "Pular para o conteudo principal",
        "a11y.skipToNav": "Pular para a navegacao",
        "a11y.a11yLinksLabel": "Links de acessibilidade",
      })[k] ?? k,
  }),
}));

describe("SkipLinks", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    // jsdom nao implementa scrollIntoView
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("renderiza os alvos com os rotulos traduzidos", () => {
    render(<SkipLinks />);
    expect(screen.getByText("Pular para o conteudo principal")).toBeTruthy();
    expect(screen.getByText("Pular para a navegacao")).toBeTruthy();
    expect(screen.getByLabelText("Links de acessibilidade")).toBeTruthy();
  });

  it("move o foco para o alvo e libera o tabindex ao sair", () => {
    vi.useFakeTimers();
    const alvo = document.createElement("main");
    alvo.id = "main-content";
    document.body.appendChild(alvo);

    render(<SkipLinks />);
    fireEvent.click(screen.getByText("Pular para o conteudo principal"));
    vi.advanceTimersByTime(200);

    expect(alvo.getAttribute("tabindex")).toBe("-1");
    alvo.dispatchEvent(new FocusEvent("blur"));
    expect(alvo.hasAttribute("tabindex")).toBe(false);
    vi.useRealTimers();
  });
});
