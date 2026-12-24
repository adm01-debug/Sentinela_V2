import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BehaviorPatternsPanel } from "../BehaviorPatternsPanel";
import { useBehaviorPatterns, type BehaviorPattern } from "@/hooks/useBehaviorPatterns";

vi.mock("@/hooks/useBehaviorPatterns", () => ({ useBehaviorPatterns: vi.fn() }));

const mockHook = vi.mocked(useBehaviorPatterns);

const baseState = {
  patterns: [] as BehaviorPattern[],
  routines: [] as BehaviorPattern[],
  deviations: [] as BehaviorPattern[],
  anomalies: [] as BehaviorPattern[],
  isLoading: false,
  error: null as Error | null,
  burnout: null,
  attrition: null,
  analyzePatterns: vi.fn(),
  getPatternsByType: vi.fn(),
};

const desvio: BehaviorPattern = {
  id: "p1",
  type: "deviation",
  description: "Intervalos longos entre 15h e 16h",
  confidence: 0.71,
  frequency: "daily",
  recommendations: ["Revisar pausas do turno da tarde"],
};

describe("BehaviorPatternsPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHook.mockReturnValue(baseState as ReturnType<typeof useBehaviorPatterns>);
  });

  it("analisa ao abrir e mostra o estado vazio", () => {
    render(<BehaviorPatternsPanel />);

    expect(baseState.analyzePatterns).toHaveBeenCalled();
    expect(screen.getByText(/Nenhum padrão de comportamento identificado/)).toBeInTheDocument();
  });

  it("repassa o nome do funcionário para o filtro do backend", () => {
    render(<BehaviorPatternsPanel employeeName="Maria Souza" />);

    expect(mockHook).toHaveBeenCalledWith({ employeeName: "Maria Souza" });
    expect(screen.getByText(/para Maria Souza/)).toBeInTheDocument();
  });

  it("lista o padrão com tipo, confiança, frequência e recomendações", () => {
    mockHook.mockReturnValue({
      ...baseState,
      patterns: [desvio],
      deviations: [desvio],
    } as ReturnType<typeof useBehaviorPatterns>);

    render(<BehaviorPatternsPanel />);

    expect(screen.getByTestId("behavior-pattern-list")).toBeInTheDocument();
    expect(screen.getByText("Desvio")).toBeInTheDocument();
    expect(screen.getByText(/71% de confiança/)).toBeInTheDocument();
    expect(screen.getByText(/diário/)).toBeInTheDocument();
    expect(screen.getByText("1 desvio(s)")).toBeInTheDocument();
    expect(screen.getByText("Revisar pausas do turno da tarde")).toBeInTheDocument();
  });

  it("mostra o erro e permite tentar de novo", () => {
    mockHook.mockReturnValue({
      ...baseState,
      error: new Error("edge function offline"),
    } as ReturnType<typeof useBehaviorPatterns>);

    render(<BehaviorPatternsPanel />);

    expect(
      screen.getByText(/Não foi possível analisar os padrões: edge function offline/)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(baseState.analyzePatterns).toHaveBeenCalledTimes(2);
  });
});

const burnoutAlto = {
  level: "high" as const,
  score: 100,
  signals: [
    {
      id: "long_hours" as const,
      label: "Jornada longa recorrente",
      detail: "8 de 10 dias com 10h ou mais de atividade.",
      weight: 40,
    },
    {
      id: "weekend_work" as const,
      label: "Trabalho em fim de semana",
      detail: "2 dia(s) de atividade no sabado ou domingo.",
      weight: 25,
    },
  ],
  longDays: 8,
  weekendDays: 2,
  productivityDeltaPct: -30,
  summary:
    "Risco alto de burnout: jornada, fim de semana e produtividade apontam para esgotamento.",
};

describe("BehaviorPatternsPanel - burnout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHook.mockReturnValue(baseState as ReturnType<typeof useBehaviorPatterns>);
  });

  it("mostra o card de burnout com os sinais quando o risco nao e baixo", () => {
    mockHook.mockReturnValue({
      ...baseState,
      burnout: burnoutAlto,
    } as unknown as ReturnType<typeof useBehaviorPatterns>);

    render(<BehaviorPatternsPanel />);

    expect(screen.getByTestId("burnout-card")).toHaveAttribute("data-level", "high");
    expect(screen.getByText(/Risco de burnout: Alto/)).toBeInTheDocument();
    expect(screen.getByText(/Jornada longa recorrente:/)).toBeInTheDocument();
    expect(screen.getByText(/Trabalho em fim de semana:/)).toBeInTheDocument();
  });

  it("nao mostra o card quando o risco e baixo", () => {
    mockHook.mockReturnValue({
      ...baseState,
      burnout: { ...burnoutAlto, level: "low", score: 0, signals: [] },
    } as unknown as ReturnType<typeof useBehaviorPatterns>);

    render(<BehaviorPatternsPanel />);

    expect(screen.queryByTestId("burnout-card")).not.toBeInTheDocument();
  });
  it("mostra o risco de saída quando o backend aponta sinal", () => {
    mockHook.mockReturnValue({
      ...baseState,
      attrition: {
        level: "high",
        score: 70,
        summary: "Risco alto de saída.",
        signals: [
          {
            id: "engagement_drop",
            label: "Queda de engajamento",
            detail: "Produtividade caiu 22,0% entre a primeira e a segunda metade do período.",
            weight: 45,
          },
          {
            id: "absence",
            label: "Afastamento da tela",
            detail: "7 dias sem nenhuma atividade registrada.",
            weight: 20,
          },
        ],
      },
    } as ReturnType<typeof useBehaviorPatterns>);

    render(<BehaviorPatternsPanel employeeName="Maria Souza" />);

    const card = screen.getByTestId("attrition-risk-card");
    expect(card).toHaveAttribute("data-level", "high");
    expect(screen.getByText("Risco de saída: Alto")).toBeInTheDocument();
    expect(screen.getByText("70/100")).toBeInTheDocument();
    expect(screen.getByText(/Queda de engajamento:/)).toBeInTheDocument();
    expect(screen.getByText(/7 dias sem nenhuma atividade registrada/)).toBeInTheDocument();
  });

  it("não mostra o card de risco quando o nível é baixo", () => {
    mockHook.mockReturnValue({
      ...baseState,
      attrition: {
        level: "low",
        score: 0,
        summary: "Sem sinal de saída.",
        signals: [],
      },
    } as ReturnType<typeof useBehaviorPatterns>);

    render(<BehaviorPatternsPanel />);

    expect(screen.queryByTestId("attrition-risk-card")).not.toBeInTheDocument();
  });
});
