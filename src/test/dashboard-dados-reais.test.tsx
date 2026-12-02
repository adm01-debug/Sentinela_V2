import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import {
  ALL_DEPARTMENTS,
  SEM_DEPARTAMENTO,
  chartDays,
  useActivityChart,
  useDashboardStats,
  useDepartmentDistribution,
  useProductivityChart,
  useRecentActivity,
  useRecentAlerts,
} from "@/hooks/useDashboard";
import { DepartmentPieChart } from "@/pages/dashboard/DashboardCharts";
import { supabase } from "@/integrations/supabase/client";

type Call = { table: string; method: string; args: unknown[] };

const calls: Call[] = [];
/** Resultado por tabela; cada entrada e consumida em ordem de chamada. */
let results: Record<string, unknown[]> = {};

function makeBuilder(table: string) {
  const queue = results[table] ?? [];
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "eq", "gte", "lt", "in", "is", "order", "limit"]) {
    builder[method] = vi.fn((...args: unknown[]) => {
      calls.push({ table, method, args });
      return builder;
    });
  }
  builder.then = (onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) => {
    const next = queue.length > 1 ? queue.shift() : queue[0];
    return Promise.resolve(next ?? { data: [], error: null, count: 0 }).then(
      onFulfilled,
      onRejected
    );
  };
  return builder;
}

const wrapper = ({ children }: { children: ReactNode }) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

const callsTo = (table: string, method: string) =>
  calls.filter((c) => c.table === table && c.method === method);

beforeEach(() => {
  calls.length = 0;
  results = {};
  vi.spyOn(supabase, "from").mockImplementation(((table: string) => makeBuilder(table)) as never);
});

describe("useDepartmentDistribution", () => {
  it("agrupa funcionarios ativos por departamento e nomeia os sem departamento", async () => {
    results = {
      employees: [
        {
          data: [
            { department: "Engenharia", status: "active" },
            { department: "Engenharia", status: "active" },
            { department: null, status: "active" },
            { department: "   ", status: "active" },
          ],
          error: null,
        },
      ],
    };

    const { result } = renderHook(() => useDepartmentDistribution(), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data).toEqual([
      { name: "Engenharia", value: 2 },
      { name: SEM_DEPARTAMENTO, value: 2 },
    ]);
    // So funcionario ativo entra na distribuicao.
    expect(callsTo("employees", "eq")[0]?.args).toEqual(["status", "active"]);
  });
});

describe("filtro de departamento nas consultas do dashboard", () => {
  it("nao restringe nada quando o filtro e 'todos'", async () => {
    results = { security_violations: [{ data: [], error: null }] };

    const { result } = renderHook(() => useRecentAlerts(4, ALL_DEPARTMENTS), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(callsTo("employees", "select")).toHaveLength(0);
    expect(callsTo("security_violations", "in")).toHaveLength(0);
  });

  it("resolve os nomes do departamento em employees e filtra security_violations por eles", async () => {
    results = {
      employees: [{ data: [{ name: "Fulano" }, { name: "Beltrano" }], error: null }],
      security_violations: [{ data: [], error: null }],
    };

    const { result } = renderHook(() => useRecentAlerts(4, "Engenharia"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(callsTo("employees", "eq")[0]?.args).toEqual(["department", "Engenharia"]);
    expect(callsTo("security_violations", "in")[0]?.args).toEqual([
      "employee_name",
      ["Fulano", "Beltrano"],
    ]);
  });

  // O donut "Por Departamento" agrupa por `department` com trim, entao quem
  // tem string vazia ou so espaco cai em "Sem departamento". O filtro usava
  // `.is('department', null)` e deixava essas pessoas de fora: dois cards
  // vizinhos da mesma tela se contradiziam.
  it("'Sem departamento' usa a MESMA regra do donut: nulo, vazio ou so espaco", async () => {
    results = {
      employees: [
        {
          data: [
            { name: "Nulo", department: null },
            { name: "Vazio", department: "" },
            { name: "Espaco", department: "   " },
            { name: "ComDepto", department: "TI" },
          ],
          error: null,
        },
      ],
      productivity_logs: [{ data: [], error: null }],
    };

    const { result } = renderHook(() => useRecentActivity(5, SEM_DEPARTAMENTO), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(callsTo("employees", "is")).toHaveLength(0);
    expect(callsTo("employees", "eq")).toHaveLength(0);
    expect(callsTo("productivity_logs", "in")[0]?.args).toEqual([
      "employee_name",
      ["Nulo", "Vazio", "Espaco"],
    ]);
  });

  it("departamento nomeado continua filtrando por igualdade no banco", async () => {
    results = {
      employees: [{ data: [{ name: "Ciclano" }], error: null }],
      productivity_logs: [{ data: [], error: null }],
    };

    const { result } = renderHook(() => useRecentActivity(5, "TI"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(callsTo("employees", "eq")[0]?.args).toEqual(["department", "TI"]);
    expect(callsTo("productivity_logs", "in")[0]?.args).toEqual(["employee_name", ["Ciclano"]]);
  });
});

describe("series dos graficos", () => {
  it("janela e diaria: 'dia' cai para 7 dias porque recorded_date nao tem hora", () => {
    expect(chartDays("day")).toBe(7);
    expect(chartDays("week")).toBe(7);
    expect(chartDays("month")).toBe(30);
  });

  it("marca hasData=false quando nao ha nenhum registro, mantendo os dias do eixo", async () => {
    results = { productivity_logs: [{ data: [], error: null }] };

    const { result } = renderHook(() => useActivityChart("week"), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data?.hasData).toBe(false);
    expect(result.current.data?.points).toHaveLength(7);
    expect(result.current.data?.points.every((p) => p.value === 0)).toBe(true);
  });

  it("soma produtivo + neutro em minutos por dia", async () => {
    const hoje = new Date().toISOString().slice(0, 10);
    results = {
      productivity_logs: [
        {
          data: [
            { recorded_date: hoje, productive_time_seconds: 3600, neutral_time_seconds: 600 },
            { recorded_date: hoje, productive_time_seconds: 1200, neutral_time_seconds: 0 },
          ],
          error: null,
        },
      ],
    };

    const { result } = renderHook(() => useActivityChart("week"), { wrapper });
    await waitFor(() => expect(result.current.data?.hasData).toBe(true));

    expect(result.current.data?.points.at(-1)).toEqual({ date: hoje, value: 90 });
  });

  it("calcula percentual de produtividade por dia", async () => {
    const hoje = new Date().toISOString().slice(0, 10);
    results = {
      productivity_logs: [
        {
          data: [
            {
              recorded_date: hoje,
              productive_time_seconds: 300,
              unproductive_time_seconds: 100,
              neutral_time_seconds: 100,
            },
          ],
          error: null,
        },
      ],
    };

    const { result } = renderHook(() => useProductivityChart("week"), { wrapper });
    await waitFor(() => expect(result.current.data?.hasData).toBe(true));

    expect(result.current.data?.points.at(-1)).toEqual({ date: hoje, value: 60 });
  });
});

describe("useDashboardStats", () => {
  it("devolve zeros e tendencia neutra com banco vazio, sem numero inventado", async () => {
    results = {
      employees: [{ data: [], error: null, count: 0 }],
      security_violations: [{ data: [], error: null, count: 0 }],
      productivity_logs: [{ data: [], error: null }],
    };

    const { result } = renderHook(() => useDashboardStats("week"), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data).toMatchObject({
      totalEmployees: 0,
      activeEmployees: 0,
      averageProductivity: 0,
      alertsCount: 0,
      employeesTrend: 0,
      alertsTrend: 0,
      hasProductivityData: false,
    });
  });
});

describe("DepartmentPieChart", () => {
  it("mostra estado vazio em vez de donut quando nao ha funcionario ativo", () => {
    render(<DepartmentPieChart departmentData={[]} />);
    expect(screen.getByText("Nenhum funcionario ativo cadastrado.")).toBeInTheDocument();
  });

  it("mostra estado de erro quando a consulta falha", () => {
    render(<DepartmentPieChart departmentData={[]} isError />);
    expect(screen.getByText("Nao foi possivel carregar os departamentos.")).toBeInTheDocument();
  });
});
