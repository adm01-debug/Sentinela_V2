import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  CircularProgress,
  InlineLoading,
  PageLoading,
  SegmentedProgress,
  Spinner,
  StepsProgress,
} from "@/components/ui";

// O barril do ui e a porta de entrada dos componentes de carregamento. Ele ja
// exportou tres implementacoes conflitantes de spinner; este teste trava o
// contrato atual e os componentes que sairam das pastas orfas (progress/).
describe("ui barrel - estados de carregamento e progresso", () => {
  it("Spinner e exportado pelo barril do ui", () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("PageLoading renderiza o esqueleto de pagina", () => {
    const { container } = render(<PageLoading />);
    expect(container.querySelectorAll(".bg-muted").length).toBeGreaterThan(0);
  });

  it("InlineLoading renderiza o texto informado", () => {
    render(<InlineLoading text="Buscando" />);
    expect(screen.getByText("Buscando")).toBeInTheDocument();
  });

  it("StepsProgress mostra todas as etapas e a atual", () => {
    render(
      <StepsProgress
        steps={[{ label: "Coleta" }, { label: "Analise" }, { label: "Relatorio" }]}
        currentStep={1}
      />
    );
    expect(screen.getByText("Coleta")).toBeInTheDocument();
    expect(screen.getByText("Relatorio")).toBeInTheDocument();
  });

  it("CircularProgress expoe o percentual calculado", () => {
    render(<CircularProgress value={25} max={100} />);
    expect(screen.getByText("25%")).toBeInTheDocument();
  });

  it("SegmentedProgress pinta os segmentos concluidos", () => {
    const { container } = render(<SegmentedProgress segments={7} completed={3} />);
    expect(container.querySelectorAll(".bg-primary").length).toBe(3);
    expect(container.querySelectorAll(".bg-muted").length).toBe(4);
  });
});
