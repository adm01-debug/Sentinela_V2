import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Spinner, PageLoading, InlineLoading, ButtonLoading } from "@/components/ui";

// O index.ts do ui nao exportava nenhum componente de carregamento: existiam
// tres implementacoes (LoadingSpinner.tsx, loading.tsx e LoadingStates.tsx) e
// nenhuma delas acessivel pelo barril. Este teste trava o contrato.
describe("ui barrel - estados de carregamento", () => {
  it("Spinner e exportado pelo barril do ui", () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("PageLoading renderiza o esqueleto de pagina", () => {
    const { container } = render(<PageLoading />);
    // PageLoading e um skeleton de pagina inteira (Shimmer + SkeletonCard),
    // nao um texto: o conteudo usa `bg-muted` como placeholder.
    expect(container.querySelectorAll(".bg-muted").length).toBeGreaterThan(0);
  });

  it("InlineLoading e ButtonLoading renderizam o conteudo", () => {
    render(
      <>
        <InlineLoading text="Buscando" />
        <ButtonLoading>Salvando</ButtonLoading>
      </>
    );
    expect(screen.getByText("Buscando")).toBeInTheDocument();
    expect(screen.getByText("Salvando")).toBeInTheDocument();
  });
});
