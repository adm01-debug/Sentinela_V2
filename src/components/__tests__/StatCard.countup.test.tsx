import { afterEach, describe, it, expect, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { StatCard } from "@/components/StatCard";

// O numero do cartao sobe de 0 ate o alvo com requestAnimationFrame. Se a
// animacao sumir do componente, o valor final continua certo e o teste
// passaria; por isso ele exige o valor parcial no meio do caminho.
describe("StatCard — contagem crescente do numero", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("mostra valor parcial antes de chegar ao alvo, com o sufixo intacto", () => {
    vi.useFakeTimers();
    const { container } = render(<StatCard title="Produtividade" value="87%" />);
    const numero = () => container.querySelector(".tabular-nums")?.textContent ?? "";

    expect(numero()).toBe("0%");
    act(() => {
      vi.advanceTimersByTime(600);
    });
    const parcial = numero();
    expect(parcial).not.toBe("0%");
    expect(parcial).not.toBe("87%");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(numero()).toBe("87%");
  });

  it("nao anima valor que nao e numerico", () => {
    const { container } = render(<StatCard title="Estado" value="Indisponivel" />);
    expect(container.querySelector(".tabular-nums")?.textContent).toBe("Indisponivel");
  });

  it("mostra zero direto, sem quadro de animacao", () => {
    const { container } = render(<StatCard title="Violacoes" value={0} />);
    expect(container.querySelector(".tabular-nums")?.textContent).toBe("0");
  });
});
