import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorBoundary } from "@/lib/error-handling/boundary";

// Em producao import.meta.env.DEV e false; aqui o vitest roda como dev.
vi.stubEnv("DEV", false);
vi.mock("@/lib/error-handling/handler", () => ({ handleError: () => {} }));

const Explode = () => {
  throw new Error("coluna secreta_xyz nao existe");
};

describe("ErrorBoundary global", () => {
  it("mostra mensagem em portugues e nao vaza detalhe tecnico ao usuario", () => {
    const erroConsole = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Explode />
      </ErrorBoundary>
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Algo deu errado")).toBeInTheDocument();
    expect(screen.queryByText(/secreta_xyz/)).toBeNull();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument();
    erroConsole.mockRestore();
  });
});
