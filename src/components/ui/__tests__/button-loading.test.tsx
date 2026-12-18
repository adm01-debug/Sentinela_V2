import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { ButtonLoading } from "@/components/ui";

describe("ButtonLoading", () => {
  it("mostra o texto de processamento junto com o spinner", () => {
    render(<ButtonLoading>Salvando</ButtonLoading>);

    expect(screen.getByText("Salvando")).toBeInTheDocument();
    expect(document.querySelector("svg")).not.toBeNull();
  });

  it("usa 'Processando' quando nao recebe texto", () => {
    render(<ButtonLoading />);

    expect(screen.getByText("Processando...")).toBeInTheDocument();
  });
});
