import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import { StatCard } from "@/components/StatCard";

// O `ResponsiveContainer` real mede o pai e nao renderiza no jsdom.
vi.mock("recharts", async () => {
  const actual = await vi.importActual<typeof import("recharts")>("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="rc">{children}</div>
    ),
  };
});

describe("StatCard — mini grafico de tendencia", () => {
  it("desenha o sparkline quando ha serie com mais de um ponto", () => {
    const { container } = render(
      <StatCard
        title="Produtividade"
        value="87%"
        sparklineData={[{ value: 10 }, { value: 30 }, { value: 20 }]}
      />
    );
    expect(container.querySelector('[data-testid="rc"]')).toBeInTheDocument();
  });

  it("nao desenha nada com um unico ponto, que nao forma tendencia", () => {
    const { container } = render(
      <StatCard title="Produtividade" value="87%" sparklineData={[{ value: 10 }]} />
    );
    expect(container.querySelector('[data-testid="rc"]')).not.toBeInTheDocument();
  });

  it("segue sem sparkline quando a serie nao e informada", () => {
    const { container } = render(<StatCard title="Ativos agora" value={12} />);
    expect(container.querySelector('[data-testid="rc"]')).not.toBeInTheDocument();
    expect(container.textContent).toContain("Ativos agora");
  });

  it("aceita a serie crua de numeros que os graficos do dashboard produzem", () => {
    const { container } = render(
      <StatCard title="Alertas" value={3} sparklineData={[1, 5, 3, 8, 2]} />
    );
    expect(container.querySelector('[data-testid="rc"]')).toBeInTheDocument();
  });
});
