import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { StatCard } from "@/components/StatCard";

// A contagem animada juntava os digitos do texto: "7,4h" virava "74h" e
// "12 / 30" virava "1.230 / ". O valor em repouso tem de ser o recebido.
describe("StatCard — valor exato depois da contagem", () => {
  let quadros: FrameRequestCallback[] = [];
  let agora = 0;

  beforeEach(() => {
    quadros = [];
    agora = 0;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((quadro) => quadros.push(quadro));
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    vi.spyOn(performance, "now").mockImplementation(() => agora);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const desenha = (momento: number) =>
    act(() => {
      agora = momento;
      quadros.splice(0).forEach((quadro) => quadro(agora));
    });
  const numero = (raiz: HTMLElement) => raiz.querySelector(".tabular-nums")?.textContent;

  it.each([
    ["7,4h", "7,4h"],
    ["85,5%", "85,5%"],
    ["87.5%", "87.5%"],
    ["1.234", "1.234"],
    ["12 / 30", "12 / 30"],
    ["2h 15min", "2h 15min"],
    ["1,5 GB", "1,5 GB"],
    ["Maria 2", "Maria 2"],
    ["—", "—"],
    [7.4, "7,4"],
    [-3, "-3"],
    [12345, "12.345"],
  ])("%s termina como %s", (valor, esperado) => {
    const { container } = render(<StatCard title="Indicador" value={valor} />);
    desenha(3000);
    expect(numero(container)).toBe(esperado);
  });

  it("nunca passa do alvo no meio da contagem", () => {
    const { container } = render(<StatCard title="Horas" value="7,4h" />);
    desenha(600);
    const parcial = numero(container) ?? "";
    expect(parcial).toMatch(/^\d,\dh$/);
    expect(parseFloat(parcial.replace(",", "."))).toBeLessThan(7.4);
  });

  it("leitor de tela recebe o valor final e nao cada quadro", () => {
    const { container } = render(<StatCard title="Teclas" value={12345} />);
    desenha(100);
    expect(screen.getByLabelText("Teclas: 12.345")).toBeInTheDocument();
    expect(container.querySelector("[aria-live]")).toBeNull();
  });

  it("cartao sem destino nao finge ser clicavel e a variacao sai em pt-BR", () => {
    const parado = render(<StatCard title="A" value={1} trend={{ value: 12.5 }} />);
    expect(parado.container.innerHTML).not.toContain("cursor-pointer");
    expect(parado.getByText("12,5%")).toBeInTheDocument();
    parado.unmount();
    const clicavel = render(<StatCard title="A" value={1} onClick={() => {}} />);
    expect(clicavel.container.innerHTML).toContain("cursor-pointer");
  });
});
