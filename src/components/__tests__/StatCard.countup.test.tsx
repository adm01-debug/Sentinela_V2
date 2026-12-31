import { afterEach, describe, it, expect, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { StatCard } from "@/components/StatCard";

// O numero do cartao sobe de 0 ate o alvo com requestAnimationFrame. Se a
// animacao sumir do componente, o valor final continua certo e o teste
// passaria; por isso ele exige o valor parcial no meio do caminho.
// O quadro e o relogio sao falsos para o caso nao depender do tempo de parede
// do runner (um runner ocupado desenhava o 1o quadro depois dos 1.200 ms).
describe("StatCard — contagem crescente do numero", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("mostra valor parcial antes de chegar ao alvo, com o sufixo intacto", () => {
    const quadros: FrameRequestCallback[] = [];
    let agora = 0;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((quadro) => {
      quadros.push(quadro);
      return quadros.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(performance, "now").mockImplementation(() => agora);

    const { container } = render(<StatCard title="Produtividade" value="87%" />);
    const numero = () => container.querySelector(".tabular-nums")?.textContent ?? "";
    const desenha = (momento: number) =>
      act(() => {
        agora = momento;
        quadros.splice(0).forEach((quadro) => quadro(agora));
      });

    expect(numero()).toBe("0%");
    desenha(600);
    const parcial = numero();
    expect(parcial).not.toBe("0%");
    expect(parcial).not.toBe("87%");

    desenha(3000);
    expect(numero()).toBe("87%");
  });

  it("nao anima valor que nao e numerico", () => {
    const { container } = render(<StatCard title="Estado" value="Indisponivel" />);
    expect(container.querySelector(".tabular-nums")?.textContent).toBe("Indisponivel");
  });

  it("mostra zero direto, sem depender de quadro de animacao", () => {
    // Nenhum quadro entra: o zero tem de aparecer so com o render.
    const pedeQuadro = vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    const { container } = render(<StatCard title="Violacoes" value={0} />);
    expect(container.querySelector(".tabular-nums")?.textContent).toBe("0");
    expect(pedeQuadro).not.toHaveBeenCalled();
  });
});
