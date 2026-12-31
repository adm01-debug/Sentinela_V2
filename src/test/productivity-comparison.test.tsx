import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  useProductivityData,
  useProductivityDepartments,
  useProductivityStats,
} from "@/hooks/useProductivityComparison";
import { supabase } from "@/integrations/supabase/client";

type Row = Record<string, unknown>;

let employees: Row[] = [];
let logs: Row[] = [];
let violations: Row[][] = [];
let violationCall = 0;

function builder(table: string) {
  const b: Record<string, unknown> = {};
  for (const m of ["select", "eq", "gte", "lt", "lte", "not", "order", "limit"]) {
    b[m] = vi.fn(() => b);
  }
  b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) => {
    let data: Row[] = [];
    if (table === "employees") data = employees;
    else if (table === "productivity_logs") data = logs;
    else if (table === "security_violations") data = violations[violationCall++] ?? [];
    return Promise.resolve({ data, error: null }).then(ok, err);
  };
  return b;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

const dia = (atras: number) => {
  const d = new Date();
  d.setDate(d.getDate() - atras);
  return d.toISOString().slice(0, 10);
};

beforeEach(() => {
  employees = [];
  logs = [];
  violations = [];
  violationCall = 0;
  vi.spyOn(supabase, "from").mockImplementation(((t: string) => builder(t)) as never);
});

describe("useProductivityData", () => {
  it("calcula score pela fracao produtiva e desconta 5 pontos por violacao", async () => {
    employees = [{ id: "e1", name: "Fulano", department: "Engenharia" }];
    logs = [
      {
        employee_name: "Fulano",
        recorded_date: dia(1),
        productive_time_seconds: 3600 * 8,
        unproductive_time_seconds: 3600 * 2,
        neutral_time_seconds: 0,
        apps_used: [{ name: "Chrome" }, { name: "VSCode" }],
      },
    ];
    // 1a chamada = periodo atual, 2a = periodo anterior
    violations = [[{ employee_name: "Fulano" }], []];

    const { result } = renderHook(() => useProductivityData({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    const row = result.current.data![0];
    // 8h produtivas de 10h = 80%, menos 5 pela violacao = 75.
    expect(row.productivity_score).toBe(75);
    expect(row.active_time_hours).toBe(8);
    expect(row.idle_time_hours).toBe(2);
    expect(row.applications_used).toBe(2);
    expect(row.violations_count).toBe(1);
  });

  it("tendencia e real: compara o periodo atual com o anterior de mesmo tamanho", async () => {
    employees = [{ id: "e1", name: "Fulano", department: null }];
    logs = [
      // atual: 100% produtivo
      {
        employee_name: "Fulano",
        recorded_date: dia(1),
        productive_time_seconds: 3600,
        unproductive_time_seconds: 0,
        neutral_time_seconds: 0,
        apps_used: null,
      },
      // anterior: 50% produtivo
      {
        employee_name: "Fulano",
        recorded_date: dia(10),
        productive_time_seconds: 1800,
        unproductive_time_seconds: 1800,
        neutral_time_seconds: 0,
        apps_used: null,
      },
    ];
    violations = [[], []];

    const { result } = renderHook(() => useProductivityData({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    const row = result.current.data![0];
    expect(row.productivity_score).toBe(100);
    expect(row.trend).toBe("up");
    // 100 contra 50 = +100%. Antes era Math.random().
    expect(row.trend_percentage).toBe(100);
  });

  it("sem periodo anterior medido a tendencia e 'unknown', nao 'stable'", async () => {
    employees = [{ id: "e1", name: "Fulano", department: null }];
    logs = [
      {
        employee_name: "Fulano",
        recorded_date: dia(1),
        productive_time_seconds: 3600,
        unproductive_time_seconds: 0,
        neutral_time_seconds: 0,
        apps_used: null,
      },
    ];
    violations = [[], []];

    const { result } = renderHook(() => useProductivityData({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data![0].trend).toBe("unknown");
    expect(result.current.data![0].trend_percentage).toBe(0);
  });

  it("variacao abaixo da banda de ruido conta como estavel", async () => {
    employees = [{ id: "e1", name: "Fulano", department: null }];
    logs = [
      {
        employee_name: "Fulano",
        recorded_date: dia(1),
        productive_time_seconds: 5000,
        unproductive_time_seconds: 5000,
        neutral_time_seconds: 0,
        apps_used: null,
      },
      {
        employee_name: "Fulano",
        recorded_date: dia(10),
        productive_time_seconds: 5050,
        unproductive_time_seconds: 4950,
        neutral_time_seconds: 0,
        apps_used: null,
      },
    ];
    violations = [[], []];

    const { result } = renderHook(() => useProductivityData({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data![0].trend).toBe("stable");
  });

  it("colaborador sem coleta fica com zero e nao e inventado", async () => {
    employees = [{ id: "e1", name: "Fulano", department: null }];
    logs = [];
    violations = [[], []];

    const { result } = renderHook(() => useProductivityData({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    const row = result.current.data![0];
    expect(row.productivity_score).toBe(0);
    expect(row.active_time_hours).toBe(0);
    expect(row.applications_used).toBe(0);
    expect(row.trend).toBe("unknown");
  });

  it("aceita apps_used como mapa nome->segundos", async () => {
    employees = [{ id: "e1", name: "Fulano", department: null }];
    logs = [
      {
        employee_name: "Fulano",
        recorded_date: dia(1),
        productive_time_seconds: 3600,
        unproductive_time_seconds: 0,
        neutral_time_seconds: 0,
        apps_used: { Chrome: 600, Slack: 300, VSCode: 900 },
      },
    ];
    violations = [[], []];

    const { result } = renderHook(() => useProductivityData({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data![0].applications_used).toBe(3);
  });

  it("ordena por score desc por padrao e respeita sortBy name", async () => {
    employees = [
      { id: "a", name: "Ana", department: null },
      { id: "b", name: "Bruno", department: null },
    ];
    logs = [
      {
        employee_name: "Ana",
        recorded_date: dia(1),
        productive_time_seconds: 1000,
        unproductive_time_seconds: 3000,
        neutral_time_seconds: 0,
        apps_used: null,
      },
      {
        employee_name: "Bruno",
        recorded_date: dia(1),
        productive_time_seconds: 3000,
        unproductive_time_seconds: 1000,
        neutral_time_seconds: 0,
        apps_used: null,
      },
    ];
    violations = [[], [], [], []];

    const { result } = renderHook(() => useProductivityData({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data!.map((r) => r.full_name)).toEqual(["Bruno", "Ana"]);
  });

  it("filtra por departamento", async () => {
    employees = [
      { id: "a", name: "Ana", department: "Engenharia" },
      { id: "b", name: "Bruno", department: "Vendas" },
    ];
    logs = [];
    violations = [[], []];

    const { result } = renderHook(() => useProductivityData({ days: 7, department: "Vendas" }), {
      wrapper,
    });
    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data!.map((r) => r.full_name)).toEqual(["Bruno"]);
  });
});

describe("useProductivityStats", () => {
  it("so considera na media quem tem registro no periodo", async () => {
    employees = [
      { id: "a", name: "Ana", department: null },
      { id: "b", name: "SemColeta", department: null },
    ];
    logs = [
      {
        employee_name: "Ana",
        recorded_date: dia(1),
        productive_time_seconds: 3600,
        unproductive_time_seconds: 0,
        neutral_time_seconds: 0,
        apps_used: null,
      },
    ];
    violations = [[], [], [], []];

    const { result } = renderHook(() => useProductivityStats({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    // Incluir "SemColeta" como score 0 derrubaria a media para 50 sem medir nada.
    expect(result.current.data!.average_score).toBe(100);
    expect(result.current.data!.measured_employees).toBe(1);
    expect(result.current.data!.top_performer).toBe("Ana");
  });

  it("devolve zeros quando ninguem tem registro", async () => {
    employees = [{ id: "a", name: "Ana", department: null }];
    logs = [];
    violations = [[], [], [], []];

    const { result } = renderHook(() => useProductivityStats({ days: 7 }), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data).toMatchObject({
      average_score: 0,
      top_performer: "-",
      lowest_performer: "-",
      measured_employees: 0,
      productivity_trend: 0,
    });
  });
});

describe("useProductivityDepartments", () => {
  it("devolve departamentos distintos, sem vazio, ordenados", async () => {
    employees = [
      { department: "Vendas" },
      { department: "Engenharia" },
      { department: "Vendas" },
      { department: "   " },
    ];

    const { result } = renderHook(() => useProductivityDepartments(), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data).toEqual(["Engenharia", "Vendas"]);
  });
});
