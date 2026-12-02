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

/**
 * Dublê do PostgREST. Precisa cobrir dois usos novos:
 *  - `range(de, ate)`, porque `useTopRiskEmployees` varre a janela por páginas
 *    (o `.limit(500)` anterior cortava ANTES do dedup por colaborador);
 *  - `select(col, { count: 'exact', head: true })`, porque o resumo de DLP
 *    passou a contar no banco em vez de saturar em 1000 linhas.
 */
function builder(table: string) {
  const b: Record<string, unknown> = {};
  let headCount = false;
  let severity: string | null = null;

  b.select = vi.fn((_cols?: unknown, opts?: { count?: string; head?: boolean }) => {
    if (opts?.head) headCount = true;
    return b;
  });
  for (const m of ["gte", "in", "order", "not"]) {
    b[m] = vi.fn(() => b);
  }
  let limite: number | null = null;
  b.limit = vi.fn((n: number) => {
    limite = n;
    return b;
  });
  b.eq = vi.fn((col: string, value: unknown) => {
    if (col === "severity") severity = String(value);
    return b;
  });

  const linhas = () =>
    table === "user_risk_scores" ? riskRows : table === "employees" ? employeeRows : dlpRows;

  b.range = vi.fn((from: number, to: number) => {
    const pagina = linhas().slice(from, to + 1);
    return {
      then: (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) =>
        Promise.resolve({ data: pagina, error: null }).then(ok, err),
    };
  });

  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) => {
    const todas = linhas();
    if (headCount) {
      const alvo = severity ? todas.filter((r) => String(r.severity) === severity) : todas;
      return Promise.resolve({ data: null, count: alvo.length, error: null }).then(ok, err);
    }
    const recorte = limite === null ? todas : todas.slice(0, limite);
    return Promise.resolve({ data: recorte, error: null }).then(ok, err);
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

    expect(result.current.data!.employees).toEqual([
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
    expect(result.current.data!.employees[0].name).toBe("Colaborador removido");
    expect(result.current.data!.employees[0].mitreTechniques).toEqual([]);
  });

  it("sem score no periodo devolve lista vazia e nao consulta employees", async () => {
    const { result } = renderHook(() => useTopRiskEmployees(5), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data!.employees).toEqual([]);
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
    expect(result.current.data!.employees[0].level).toBe("medium");
  });
});

// O corte de 500 linhas acontecia ANTES do dedup por colaborador. Com ate 100
// linhas por execucao do calculo, 500 linhas cobriam cinco execucoes: quem nao
// estava nelas ficava invisivel — inclusive o unico colaborador critico —
// enquanto o card prometia 14 dias.
describe("useTopRiskEmployees: janela varrida por paginas", () => {
  it("encontra o colaborador critico que esta depois das primeiras 1000 linhas", async () => {
    // 1200 linhas de um colaborador tranquilo, e no fim o critico.
    riskRows = [
      ...Array.from({ length: 1200 }, (_, i) => ({
        employee_id: "e-calmo",
        score: 10,
        level: "low",
        calculated_at: `2026-12-01T10:${String(i % 60).padStart(2, "0")}:00Z`,
        shadow_mode: false,
        mitre_techniques: [],
      })),
      {
        employee_id: "e-critico",
        score: 92,
        level: "critical",
        calculated_at: "2026-11-25T10:00:00Z",
        shadow_mode: false,
        mitre_techniques: ["T1567"],
      },
    ];
    employeeRows = [
      { id: "e-calmo", name: "Calmo" },
      { id: "e-critico", name: "Critico" },
    ];

    const { result } = renderHook(() => useTopRiskEmployees(5, 14), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    const nomes = result.current.data!.employees.map((e) => e.name);
    expect(nomes).toContain("Critico");
    expect(result.current.data!.employees[0].name).toBe("Critico");
    expect(result.current.data!.consideredEmployees).toBe(2);
    expect(result.current.data!.scanned).toBe(1201);
    expect(result.current.data!.truncated).toBe(false);
  });

  it("dedup vale entre paginas: o mais recente ganha mesmo em pagina diferente", async () => {
    riskRows = [
      {
        employee_id: "e1",
        score: 20,
        level: "low",
        calculated_at: "2026-12-02T10:00:00Z",
        shadow_mode: false,
        mitre_techniques: [],
      },
      ...Array.from({ length: 1100 }, () => ({
        employee_id: "outro",
        score: 15,
        level: "low",
        calculated_at: "2026-12-01T10:00:00Z",
        shadow_mode: false,
        mitre_techniques: [],
      })),
      {
        employee_id: "e1",
        score: 99,
        level: "critical",
        calculated_at: "2026-11-20T10:00:00Z",
        shadow_mode: false,
        mitre_techniques: [],
      },
    ];
    employeeRows = [
      { id: "e1", name: "Fulano" },
      { id: "outro", name: "Outro" },
    ];

    const { result } = renderHook(() => useTopRiskEmployees(5, 14), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    const fulano = result.current.data!.employees.find((e) => e.name === "Fulano")!;
    expect(fulano.score).toBe(20);
    expect(fulano.level).toBe("low");
  });

  it("sem score na janela devolve lista vazia com os contadores em zero", async () => {
    const { result } = renderHook(() => useTopRiskEmployees(5, 14), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data!.employees).toEqual([]);
    expect(result.current.data!.consideredEmployees).toBe(0);
    expect(result.current.data!.truncated).toBe(false);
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

// Antes isto era UMA consulta com `.limit(1000)` e `total: rows.length`: acima
// de mil incidentes no periodo o card saturava em "1000" sem avisar ninguem.
describe("useDlpIncidentSummary: total vem de COUNT, nao do teto de linhas", () => {
  it("total e severidades nao saturam em 1000", async () => {
    dlpRows = [
      ...Array.from({ length: 1500 }, (_, i) => ({
        id: `low-${i}`,
        employee_name: "Fulano",
        classifier_code: "CPF",
        severity: "low",
        detected_at: "2026-12-01T10:00:00Z",
        source_type: "clipboard",
      })),
      ...Array.from({ length: 30 }, (_, i) => ({
        id: `crit-${i}`,
        employee_name: "Ciclano",
        classifier_code: "CARTAO",
        severity: "critical",
        detected_at: "2026-12-02T10:00:00Z",
        source_type: "file",
      })),
    ];

    const { result } = renderHook(() => useDlpIncidentSummary(7, 5), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data!.total).toBe(1530);
    const porNivel = new Map(result.current.data!.bySeverity.map((e) => [e.severity, e.count]));
    expect(porNivel.get("low")).toBe(1500);
    expect(porNivel.get("critical")).toBe(30);
    expect(porNivel.get("high")).toBe(0);
    expect(porNivel.get("medium")).toBe(0);
    expect(result.current.data!.actionable).toBe(30);
  });

  it("a lista de ultimos incidentes respeita o limite pedido", async () => {
    dlpRows = Array.from({ length: 50 }, (_, i) => ({
      id: `i-${i}`,
      employee_name: "Fulano",
      classifier_code: "CPF",
      severity: "high",
      detected_at: "2026-12-01T10:00:00Z",
      source_type: "clipboard",
    }));

    const { result } = renderHook(() => useDlpIncidentSummary(7, 3), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    // O total vem do COUNT (50), a lista respeita o limite pedido (3).
    expect(result.current.data!.total).toBe(50);
    expect(result.current.data!.latest).toHaveLength(3);
  });
});
