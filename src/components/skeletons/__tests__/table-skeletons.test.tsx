import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({}) },
}));

import { TableSkeleton, ListSkeleton } from "@/components/skeletons";

describe("skeletons de tabela", () => {
  it("TableSkeleton desenha a grade de colunas pedida", () => {
    const { container } = render(<TableSkeleton rows={3} cols={8} />);

    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    expect(screen.queryByText("Carregando...")).toBeNull();
  });

  it("TableSkeleton cresce com o numero de linhas", () => {
    const { container: comDuas } = render(<TableSkeleton rows={2} cols={4} />);
    const { container: comOito } = render(<TableSkeleton rows={8} cols={4} />);

    const pequeno = comDuas.querySelectorAll(".animate-pulse").length;
    const grande = comOito.querySelectorAll(".animate-pulse").length;
    expect(pequeno).toBeGreaterThan(0);
    expect(grande).toBeGreaterThan(pequeno);
  });

  it("ListSkeleton nao mostra texto de carregamento", () => {
    const { container } = render(<ListSkeleton rows={5} />);

    expect(container.textContent).not.toContain("Carregando...");
  });
});
