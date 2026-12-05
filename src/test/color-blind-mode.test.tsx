import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { useColorBlindMode } from "@/hooks/useColorBlindMode";
import { ColorBlindModePanel } from "@/components/security/ColorBlindModePanel";

function Sonda() {
  const { mode, setColorBlindMode, availableModes } = useColorBlindMode();
  return (
    <div>
      <span data-testid="modo">{mode}</span>
      <span data-testid="modos">{availableModes.join(",")}</span>
      <button onClick={() => setColorBlindMode("deuteranopia")}>trocar</button>
    </div>
  );
}

describe("useColorBlindMode", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.style.filter = "";
    document.documentElement.removeAttribute("data-color-blind-mode");
  });

  it("comeca em none e expoe os cinco modos", () => {
    render(<Sonda />);
    expect(screen.getByTestId("modo").textContent).toBe("none");
    expect(screen.getByTestId("modos").textContent).toBe(
      "none,protanopia,deuteranopia,tritanopia,achromatopsia"
    );
  });

  it("aplica o filtro SVG no root e persiste no localStorage", () => {
    render(<Sonda />);
    act(() => {
      screen.getByText("trocar").click();
    });
    // jsdom reescreve para url("#id"); o navegador le igual
    expect(document.documentElement.style.filter).toContain("#deuteranopia");
    expect(document.documentElement.getAttribute("data-color-blind-mode")).toBe("deuteranopia");
    expect(localStorage.getItem("color-blind-mode")).toBe("deuteranopia");
  });
});

describe("ColorBlindModePanel", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renderiza o seletor e os filtros SVG", () => {
    render(<ColorBlindModePanel />);
    expect(screen.getByText("Modo daltonismo")).toBeTruthy();
    // os tres filtros de matriz precisam existir no DOM para o url(#id) funcionar
    expect(document.getElementById("protanopia")).toBeTruthy();
    expect(document.getElementById("deuteranopia")).toBeTruthy();
    expect(document.getElementById("tritanopia")).toBeTruthy();
  });
});
