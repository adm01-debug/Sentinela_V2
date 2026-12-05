import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ErrorFallback } from "@/components/ui/ErrorFallback";
import { LoadingOverlay } from "@/components/ui/LoadingOverlay";

describe("estados de erro e carregamento", () => {
  it("ErrorFallback nao renderiza texto placeholder e traz acao de tentar de novo", () => {
    const retry = vi.fn();
    render(<ErrorFallback onRetry={retry} />);
    expect(screen.queryByText(/ErrorFallback Component/)).toBeNull();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("LoadingOverlay usa a implementacao real com spinner e mensagem", () => {
    render(<LoadingOverlay />);
    expect(screen.queryByText(/LoadingOverlay Component/)).toBeNull();
    expect(screen.getByText("Carregando...")).toBeInTheDocument();
  });
});
