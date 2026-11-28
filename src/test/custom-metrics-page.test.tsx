import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const useMetrics = vi.fn();

vi.mock("@/hooks/useMetrics", () => ({
  useMetrics: (...args: unknown[]) => useMetrics(...args),
}));

import CustomMetricsPage from "@/pages/CustomMetricsPage";

const renderPage = () =>
  render(
    <MemoryRouter>
      <CustomMetricsPage />
    </MemoryRouter>
  );

describe("CustomMetricsPage", () => {
  beforeEach(() => {
    useMetrics.mockReset();
    useMetrics.mockReturnValue({ metrics: {}, trends: {}, isLoading: false, refresh: vi.fn() });
  });

  it("comeca sem indicador calculado", () => {
    renderPage();
    expect(screen.getByText(/Nenhum indicador calculado ainda/i)).toBeInTheDocument();
  });

  it("calcula o indicador e mostra o valor devolvido pelo hook", () => {
    useMetrics.mockReturnValue({
      metrics: { "count security_violations": 42 },
      trends: {},
      isLoading: false,
      refresh: vi.fn(),
    });

    renderPage();
    fireEvent.change(screen.getByPlaceholderText("Ex.: Violacoes graves"), {
      target: { value: "count security_violations" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Calcular/i }));

    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.queryByText(/Nenhum indicador calculado ainda/i)).not.toBeInTheDocument();
  });

  it("mostra loading durante o calculo", () => {
    useMetrics.mockReturnValue({ metrics: {}, trends: {}, isLoading: true, refresh: vi.fn() });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /Calcular/i }));
    expect(document.querySelector(".animate-spin")).toBeTruthy();
  });
});
