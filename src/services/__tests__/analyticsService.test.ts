import { describe, it, expect, vi, beforeEach } from "vitest";

const logsRef: { current: unknown[] } = { current: [] };
const employeesRef: { current: unknown[] } = { current: [] };

vi.mock("@/integrations/supabase/client", () => {
  const makeQuery = (rows: () => unknown[]) => {
    const q = {
      select: () => q,
      gte: () => q,
      order: () => q,
      limit: () => Promise.resolve({ data: rows(), error: null }),
      then: (resolve: (v: unknown) => unknown) =>
        Promise.resolve({ data: rows(), error: null }).then(resolve),
    };
    return q;
  };
  return {
    supabase: {
      from: (table: string) =>
        makeQuery(() => (table === "employees" ? employeesRef.current : logsRef.current)),
    },
  };
});

import analyticsService from "@/services/analyticsService";

describe("analyticsService", () => {
  beforeEach(() => {
    logsRef.current = [];
    employeesRef.current = [];
  });

  it("calcula produtividade a partir dos tempos produtivo e improdutivo", async () => {
    logsRef.current = [
      {
        employee_name: "Ana",
        productive_time_seconds: 2700,
        unproductive_time_seconds: 900,
        neutral_time_seconds: 0,
        apps_used: [{ app: "VS Code", duration: 1800 }],
        recorded_date: "2026-01-10",
      },
    ];

    const metrics = await analyticsService.getDashboardMetrics({ period: "7d" });

    expect(metrics.productivity).toBe(75);
    expect(metrics.activeHours).toBe(0.8);
    expect(metrics.activeUsers).toBe(1);
    expect(metrics.appsUsed).toBe(1);
    expect(metrics.chartData).toEqual([{ date: "2026-01-10", productivity: 75 }]);
  });

  it("retorna zeros quando não há registros", async () => {
    const metrics = await analyticsService.getDashboardMetrics({ period: "30d" });

    expect(metrics.productivity).toBe(0);
    expect(metrics.activeUsers).toBe(0);
    expect(metrics.chartData).toEqual([]);
  });

  it("agrupa top performers por colaborador", async () => {
    logsRef.current = [
      {
        employee_name: "Ana",
        productive_time_seconds: 3600,
        unproductive_time_seconds: 0,
        neutral_time_seconds: 0,
        apps_used: [],
        recorded_date: "2026-01-10",
      },
      {
        employee_name: "Bruno",
        productive_time_seconds: 0,
        unproductive_time_seconds: 3600,
        neutral_time_seconds: 0,
        apps_used: [],
        recorded_date: "2026-01-10",
      },
    ];
    employeesRef.current = [
      { name: "Ana", department: "TI" },
      { name: "Bruno", department: "TI" },
    ];

    const result = await analyticsService.getProductivityAnalytics();

    expect(result.topPerformers[0]).toMatchObject({ name: "Ana", score: 100 });
    expect(result.topPerformers[1]).toMatchObject({ name: "Bruno", score: 0 });
    expect(result.byDepartment[0].label).toBe("TI");
    expect(result.byDepartment[0].employeeCount).toBe(2);
  });

  it("não inventa tendência com menos de dois meses de dados", async () => {
    logsRef.current = [
      {
        employee_name: "Ana",
        productive_time_seconds: 3600,
        unproductive_time_seconds: 3600,
        neutral_time_seconds: 0,
        apps_used: [],
        recorded_date: "2026-01-10",
      },
    ];

    const result = await analyticsService.getTrendsAnalytics();

    expect(result.insights).toEqual([]);
    expect(result.predictions).toEqual([]);
    expect(result.monthlyData).toEqual([{ label: "2026-01", productivity: 50, activeHours: 1 }]);
  });
});
