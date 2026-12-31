import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({}) },
}));

import { ChartSkeleton, ListSkeleton } from "@/components/skeletons";

describe("skeletons de carregamento", () => {
  it("ChartSkeleton desenha blocos animados em vez de texto de carregamento", () => {
    const { container } = render(<ChartSkeleton height={300} />);

    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
    expect(screen.queryByText("Carregando...")).toBeNull();
  });

  it("ListSkeleton cresce com o numero de linhas pedido", () => {
    const { container: comDuas } = render(<ListSkeleton rows={2} />);
    const { container: comSeis } = render(<ListSkeleton rows={6} />);

    const pequeno = comDuas.querySelectorAll(".animate-pulse").length;
    const grande = comSeis.querySelectorAll(".animate-pulse").length;
    expect(pequeno).toBeGreaterThan(0);
    expect(grande).toBeGreaterThan(pequeno);
  });
});
