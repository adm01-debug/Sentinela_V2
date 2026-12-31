import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

function renderBreadcrumbs(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Breadcrumbs />
    </MemoryRouter>
  );
}

describe("Breadcrumbs Component", () => {
  it("hides on dashboard route", () => {
    const { container } = renderBreadcrumbs("/dashboard");
    expect(container.innerHTML).toBe("");
  });

  it("hides on root route", () => {
    const { container } = renderBreadcrumbs("/");
    expect(container.innerHTML).toBe("");
  });

  it("shows home link on single-segment routes like /employees", () => {
    renderBreadcrumbs("/employees");
    expect(screen.getByLabelText("Trilha de navegação")).toBeInTheDocument();
    expect(screen.getByText("Funcionários")).toBeInTheDocument();
  });

  it("shows home link on single-segment routes like /alerts", () => {
    renderBreadcrumbs("/alerts");
    expect(screen.getByLabelText("Trilha de navegação")).toBeInTheDocument();
    expect(screen.getByText("Alertas")).toBeInTheDocument();
  });

  it("shows breadcrumbs for multi-segment routes", () => {
    renderBreadcrumbs("/admin/departments");
    expect(screen.getByLabelText("Trilha de navegação")).toBeInTheDocument();
    expect(screen.getByText("Departamentos")).toBeInTheDocument();
  });

  it("shows Home icon link", () => {
    renderBreadcrumbs("/admin/teams");
    const homeLink = screen.getByLabelText("Trilha de navegação").querySelector('a[href="/"]');
    expect(homeLink).toBeInTheDocument();
  });

  it("renders last crumb as non-link text", () => {
    renderBreadcrumbs("/admin/users");
    const lastCrumb = screen.getByText("Usuários");
    expect(lastCrumb.tagName).not.toBe("A");
    expect(lastCrumb).toHaveClass("font-medium");
  });

  it("renders intermediate crumbs as links", () => {
    renderBreadcrumbs("/reports/123");
    const reportsLink = screen.getByText("Relatórios");
    expect(reportsLink.tagName).toBe("A");
  });

  it("nao transforma em link o trecho que nao tem pagina propria", () => {
    renderBreadcrumbs("/admin/dlp/incidents");
    // A trilha segue o mapa de pais (E125): grupo -> DLP -> tela.
    expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Dlp" })).toBeNull();
    expect(screen.getByText("Monitoramento")).toBeInTheDocument();
    expect(screen.getByText("Prevenção de vazamento (DLP)")).toBeInTheDocument();
  });

  it("mantem o link do caminho pai que existe de verdade", () => {
    renderBreadcrumbs("/alerts/rules");
    expect(screen.getByRole("link", { name: "Alertas" })).toBeInTheDocument();
    expect(screen.getByText("Regras de alerta")).toBeInTheDocument();
  });

  it("handles unknown routes with capitalization", () => {
    renderBreadcrumbs("/admin/unknown-route");
    expect(screen.getByText("Unknown route")).toBeInTheDocument();
  });

  it("renders chevron separators", () => {
    const { container } = renderBreadcrumbs("/admin/audit");
    const chevrons = container.querySelectorAll("svg");
    expect(chevrons.length).toBeGreaterThan(0);
  });

  it("has proper aria-label", () => {
    renderBreadcrumbs("/admin/teams");
    expect(screen.getByLabelText("Trilha de navegação")).toBeInTheDocument();
  });

  it("accepts custom className", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/admin/teams"]}>
        <Breadcrumbs className="custom-class" />
      </MemoryRouter>
    );
    expect(container.querySelector(".custom-class")).toBeInTheDocument();
  });
});
