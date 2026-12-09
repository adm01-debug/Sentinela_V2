import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import HelpPage from "../HelpPage";
import { ROUTES } from "@/constants";

// Rotas que vivem fora de ROUTES mas estao registradas em AppRoutes.
const LITERAIS_REGISTRADOS = ["/monitoring-policies", "/docs/api"];

const renderPage = () =>
  render(
    <MemoryRouter>
      <HelpPage />
    </MemoryRouter>
  );

describe("HelpPage", () => {
  it("renderiza a central de ajuda", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Central de ajuda" })).toBeTruthy();
  });

  it("nao cria link para rota morta", () => {
    const { container } = renderPage();
    const validas = new Set<string>([...Object.values(ROUTES), ...LITERAIS_REGISTRADOS]);
    const links = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));

    expect(links.length).toBeGreaterThan(0);
    const mortos = links.filter((href) => href === null || !validas.has(href));
    expect(mortos).toEqual([]);
  });

  it("lista os atalhos reais do sistema", () => {
    renderPage();
    expect(screen.getByText("Alt + D")).toBeTruthy();
    expect(screen.getByText("Alt + S")).toBeTruthy();
  });
});
