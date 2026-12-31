import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorBoundary } from "@/lib/error-handling/boundary";

// Em producao import.meta.env.DEV e false; aqui o vitest roda como dev.
vi.stubEnv("DEV", false);
const handleError = vi.hoisted(() => vi.fn());
vi.mock("@/lib/error-handling/handler", () => ({ handleError }));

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

  it("reporta o erro mesmo com DEV=false (producao)", () => {
    const erroConsole = vi.spyOn(console, "error").mockImplementation(() => {});
    handleError.mockClear();
    render(
      <ErrorBoundary>
        <Explode />
      </ErrorBoundary>
    );
    expect(handleError).toHaveBeenCalledTimes(1);
    erroConsole.mockRestore();
  });

  it("reexport de ui/error-boundary aponta para o mesmo componente", async () => {
    const ui = await import("@/components/ui/error-boundary");
    const lib = await import("@/lib/error-handling/boundary");
    expect(ui.ErrorBoundary).toBe(lib.ErrorBoundary);
  });
});
