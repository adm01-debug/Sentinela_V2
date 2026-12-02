import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";
import { useDlpIncidentSummary, useTopRiskEmployees } from "@/hooks/useSecurityPosture";
import { mergeWithDefaults } from "@/hooks/useDashboardLayout";
import { SecurityPostureCard } from "@/components/dashboard/SecurityPostureCard";
import { supabase } from "@/integrations/supabase/client";

type Row = Record<string, unknown>;
let riskRows: Row[] = [];
let employeeRows: Row[] = [];
let dlpRows: Row[] = [];

function builder(table: string) {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "gte", "in", "order", "limit", "not"]) {
    b[m] = vi.fn(() => b);
  }
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) => {
    const data =
      table === "user_risk_scores" ? riskRows : table === "employees" ? employeeRows : dlpRows;
    return Promise.resolve({ data, error: null }).then(ok, err);
  };
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

beforeEach(() => {
  riskRows = [];
  employeeRows = [];
  dlpRows = [];
  vi.spyOn(supabase, "from").mockImplementation(((t: string) => builder(t)) as never);
});

describe("useTopRiskEmployees", () => {
  it("usa o score MAIS RECENTE de cada colaborador, nao o maior do historico", async () => {
    // user_risk_scores e append-only: pegar os maiores scores da tabela
    // misturaria um pico antigo com o risco atual.
    riskRows = [
      {
        employee_id: "e1",
        score: 30,
        level: "medium",
        calculated_at: "2026-12-01T10:00:00Z",
        shadow_mode: false,
        mitre_techniques: [],
      },
      {
        employee_id: "e1",
        score: 95,
        level: "critical",
        calculated_at: "2026-11-20T10:00:00Z",
        shadow_mode: false,
        mitre_techniques: ["T1567"],
      },
      {
        employee_id: "e2",
        score: 60,
        level: "high",
        calculated_at: "2026-12-01T09:00:00Z",
        shadow_mode: true,
        mitre_techniques: ["T1078"],
      },
    ];
    employeeRows = [
      { id: "e1", name: "Fulano" },
      { id: "e2", name: "Beltrano" },
    ];

    const { result } = renderHook(() => useTopRiskEmployees(5), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data).toEqual([
      {
        employeeId: "e2",
        name: "Beltrano",
        score: 60,
        level: "high",
        calculatedAt: "2026-12-01T09:00:00Z",
        shadowMode: true,
        mitreTechniques: ["T1078"],
      },
      {
        employeeId: "e1",
        name: "Fulano",
        score: 30,
        level: "medium",
        calculatedAt: "2026-12-01T10:00:00Z",
        shadowMode: false,
        mitreTechniques: [],
      },
    ]);
  });

  it("colaborador apagado nao vira nome vazio", async () => {
    riskRows = [
      {
        employee_id: "e9",
        score: 50,
        level: "high",
        calculated_at: "2026-12-01T10:00:00Z",
        shadow_mode: false,
        mitre_techniques: null,
      },
    ];
    employeeRows = [];

    const { result } = renderHook(() => useTopRiskEmployees(5), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data![0].name).toBe("Colaborador removido");
    expect(result.current.data![0].mitreTechniques).toEqual([]);
  });

  it("sem score no periodo devolve lista vazia e nao consulta employees", async () => {
    const { result } = renderHook(() => useTopRiskEmployees(5), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data).toEqual([]);
    const tabelas = (supabase.from as unknown as ReturnType<typeof vi.fn>).mock.calls.map(
      (c) => c[0]
    );
    expect(tabelas).not.toContain("employees");
  });

  it("nivel desconhecido cai em medium em vez de quebrar o estilo", async () => {
    riskRows = [
      {
        employee_id: "e1",
        score: 10,
        level: "SEVERISSIMO",
        calculated_at: "2026-12-01T10:00:00Z",
        shadow_mode: false,
        mitre_techniques: [],
      },
    ];
    employeeRows = [{ id: "e1", name: "Fulano" }];

    const { result } = renderHook(() => useTopRiskEmployees(5), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data![0].level).toBe("medium");
  });
});

describe("useDlpIncidentSummary", () => {
  it("conta por severidade mantendo zero explicito nas quatro faixas", async () => {
    dlpRows = [
      {
        id: "1",
        employee_name: "Fulano",
        classifier_code: "PAN",
        severity: "critical",
        detected_at: "2026-12-01T10:00:00Z",
        source_type: "clipboard",
      },
      {
        id: "2",
        employee_name: "Beltrano",
        classifier_code: "CPF",
        severity: "high",
        detected_at: "2026-12-01T09:00:00Z",
        source_type: "file",
      },
      {
        id: "3",
        employee_name: "Ciclano",
        classifier_code: null,
        severity: "low",
        detected_at: "2026-12-01T08:00:00Z",
        source_type: "email",
      },
    ];

    const { result } = renderHook(() => useDlpIncidentSummary(7), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data!.total).toBe(3);
    expect(result.current.data!.actionable).toBe(2);
    expect(result.current.data!.bySeverity).toEqual([
      { severity: "critical", count: 1 },
      { severity: "high", count: 1 },
      { severity: "medium", count: 0 },
      { severity: "low", count: 1 },
    ]);
    // classifier ausente cai no source_type, nao em string vazia
    expect(result.current.data!.latest[2].classifier).toBe("email");
  });

  it("fila vazia nao inventa incidente", async () => {
    const { result } = renderHook(() => useDlpIncidentSummary(7), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data!.total).toBe(0);
    expect(result.current.data!.actionable).toBe(0);
    expect(result.current.data!.bySeverity.every((s) => s.count === 0)).toBe(true);
  });
});

describe("mergeWithDefaults", () => {
  it("acrescenta widget novo ao layout ja salvo pelo usuario", () => {
    // Antes o layout salvo substituia os padroes: widget novo nunca aparecia no
    // personalizador, mas era renderizado (isVisible devolve true para id
    // ausente) e o usuario nao conseguia desliga-lo.
    const salvo = [
      {
        id: "stats",
        type: "stats" as const,
        title: "Indicadores",
        position: { x: 0, y: 0, w: 1, h: 1 },
        visible: false,
        size: "full" as const,
      },
    ];
    const merged = mergeWithDefaults(salvo);

    expect(merged.find((w) => w.id === "stats")!.visible).toBe(false);
    expect(merged.find((w) => w.id === "security")).toBeDefined();
    expect(merged.find((w) => w.id === "apps")!.visible).toBe(true);
  });

  it("descarta id que nao existe mais no codigo", () => {
    const merged = mergeWithDefaults([
      {
        id: "widget-extinto",
        type: "custom" as const,
        title: "x",
        position: { x: 0, y: 0, w: 1, h: 1 },
        visible: true,
        size: "full" as const,
      },
    ]);
    expect(merged.some((w) => w.id === "widget-extinto")).toBe(false);
  });

  it("layout vazio ou nulo devolve os padroes", () => {
    expect(mergeWithDefaults([]).length).toBeGreaterThan(0);
    expect(mergeWithDefaults(null).some((w) => w.id === "security")).toBe(true);
  });
});

describe("SecurityPostureCard", () => {
  const renderCard = () =>
    render(
      <MemoryRouter>
        <SecurityPostureCard />
      </MemoryRouter>,
      { wrapper }
    );

  it("explica por que nao ha score em vez de deixar o card vazio", async () => {
    renderCard();
    await waitFor(() =>
      expect(screen.getByText(/Nenhum score calculado nos últimos 14 dias/)).toBeInTheDocument()
    );
    expect(screen.getByText(/precisa de 7 dias de coleta/)).toBeInTheDocument();
    expect(screen.getByText(/Nenhum incidente DLP nos últimos 7 dias/)).toBeInTheDocument();
  });

  it("marca shadow mode, que e score sem alerta disparado", async () => {
    riskRows = [
      {
        employee_id: "e1",
        score: 80,
        level: "critical",
        calculated_at: new Date().toISOString(),
        shadow_mode: true,
        mitre_techniques: ["T1119"],
      },
    ];
    employeeRows = [{ id: "e1", name: "Fulano" }];

    renderCard();
    await waitFor(() => expect(screen.getByText("Fulano")).toBeInTheDocument());
    expect(screen.getByText("shadow")).toBeInTheDocument();
    expect(screen.getByText(/T1119/)).toBeInTheDocument();
  });
});
