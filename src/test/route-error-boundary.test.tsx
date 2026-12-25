import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { ReactNode } from "react";
import { RouteErrorBoundary } from "@/components/layout/RouteErrorBoundary";

const removeQueries = vi.fn();
const clear = vi.fn();
vi.mock("@/lib/queryClient", () => ({
  queryClient: {
    removeQueries: (...args: unknown[]) => removeQueries(...args),
    clear: (...args: unknown[]) => clear(...args),
  },
}));
vi.mock("@/lib/errorTracker", () => ({ captureError: vi.fn() }));

function Quebra(): ReactNode {
  throw new Error("falha simulada na tela");
}

describe("RouteErrorBoundary", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    removeQueries.mockClear();
    clear.mockClear();
  });

  it("mostra o aviso e preserva o resto da tela", () => {
    render(
      <div>
        <nav>menu lateral</nav>
        <RouteErrorBoundary>
          <Quebra />
        </RouteErrorBoundary>
      </div>
    );
    expect(screen.getByText("Algo deu errado")).toBeInTheDocument();
    expect(screen.getByText("menu lateral")).toBeInTheDocument();
  });

  it("tentar novamente remove apenas as consultas inativas", () => {
    render(
      <RouteErrorBoundary>
        <Quebra />
      </RouteErrorBoundary>
    );
    fireEvent.click(screen.getByRole("button", { name: /Tentar novamente/i }));
    expect(removeQueries).toHaveBeenCalledWith({ type: "inactive" });
    expect(clear).not.toHaveBeenCalled();
  });
});
