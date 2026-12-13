import { supabase } from "@/integrations/supabase/client";

export interface DashboardMetrics {
  productivity: number;
  activeHours: number;
  activeUsers: number;
  appsUsed: number;
  chartData: Array<{ date: string; productivity: number }>;
}

export interface AppAnalytics {
  byCategory: Array<{ category: string; count: number; duration: number }>;
  topApps: Array<{ app: string; category: string; count: number; duration: number }>;
  byHour: Array<{ hour: number; duration: number }>;
}

export interface ProductivityAnalytics {
  topPerformers: Array<{ id: string; name: string; score: number; productivity: number }>;
  byDepartment: Array<{ label: string; value: number; employeeCount: number }>;
  metrics: Array<{ label: string; value: number; unit?: string }>;
}

export interface TrendsAnalytics {
  insights: Array<{
    id: string;
    title: string;
    value: number;
    trend: "up" | "down";
    description: string;
  }>;
  monthlyData: Array<{ label: string; productivity: number; activeHours: number }>;
  predictions: Array<{ metric: string; current: number; predicted: number; change: number }>;
}

const DAY_MS = 86_400_000;

function periodToDays(period?: string): number {
  const match = /^(\d+)d$/.exec(period ?? "7d");
  return match ? Number(match[1]) : 7;
}

function sinceDate(days: number): string {
  return new Date(Date.now() - days * DAY_MS).toISOString().slice(0, 10);
}

function scoreOf(active: number, idle: number): number {
  const total = active + idle;
  return total > 0 ? Math.round((active / total) * 100) : 0;
}

function normalizeApps(raw: unknown): Array<{ app: string; duration: number }> {
  if (!Array.isArray(raw)) return [];
  const out: Array<{ app: string; duration: number }> = [];
  for (const item of raw as Array<Record<string, unknown>>) {
    if (!item || typeof item !== "object") continue;
    const app = String(item.app ?? item.name ?? item.identifier ?? "").trim();
    const rawDur = item.duration ?? item.seconds ?? item.time ?? 0;
    const duration = typeof rawDur === "number" ? rawDur : Number(rawDur) || 0;
    if (app && duration > 0) out.push({ app, duration });
  }
  return out;
}

interface LogRow {
  employee_name: string | null;
  productive_time_seconds: number | null;
  unproductive_time_seconds: number | null;
  neutral_time_seconds: number | null;
  apps_used: unknown;
  recorded_date: string;
}

async function fetchLogs(since: string): Promise<LogRow[]> {
  const { data, error } = await supabase
    .from("productivity_logs")
    .select(
      "employee_name, productive_time_seconds, unproductive_time_seconds, neutral_time_seconds, apps_used, recorded_date"
    )
    .gte("recorded_date", since)
    .order("recorded_date", { ascending: true });
  if (error) throw error;
  return (data ?? []) as LogRow[];
}

export const analyticsService = {
  async getDashboardMetrics(params?: { period?: string }): Promise<DashboardMetrics> {
    const days = periodToDays(params?.period);
    const rows = await fetchLogs(sinceDate(days));

    const byDate = new Map<string, { active: number; idle: number }>();
    const employees = new Set<string>();
    const apps = new Set<string>();
    let activeTotal = 0;
    let idleTotal = 0;

    for (const row of rows) {
      const active = (row.productive_time_seconds ?? 0) + (row.neutral_time_seconds ?? 0);
      const idle = row.unproductive_time_seconds ?? 0;
      activeTotal += active;
      idleTotal += idle;
      if (row.employee_name) employees.add(row.employee_name);
      for (const a of normalizeApps(row.apps_used)) apps.add(a.app);

      const bucket = byDate.get(row.recorded_date) ?? { active: 0, idle: 0 };
      bucket.active += active;
      bucket.idle += idle;
      byDate.set(row.recorded_date, bucket);
    }

    const chartData = Array.from(byDate.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, v]) => ({ date, productivity: scoreOf(v.active, v.idle) }));

    return {
      productivity: scoreOf(activeTotal, idleTotal),
      activeHours: Math.round((activeTotal / 3600) * 10) / 10,
      activeUsers: employees.size,
      appsUsed: apps.size,
      chartData,
    };
  },

  async getApplicationAnalytics(): Promise<AppAnalytics> {
    const rows = await fetchLogs(sinceDate(7));
    const totals = new Map<string, number>();
    let productiveFromApps = 0;
    let unproductiveFromApps = 0;

    for (const row of rows) {
      for (const a of normalizeApps(row.apps_used)) {
        totals.set(a.app, (totals.get(a.app) ?? 0) + a.duration);
      }
      productiveFromApps += row.productive_time_seconds ?? 0;
      unproductiveFromApps += row.unproductive_time_seconds ?? 0;
    }

    const ranked = Array.from(totals.entries())
      .map(([app, duration]) => ({ app, duration }))
      .sort((a, b) => b.duration - a.duration);

    const neutral =
      ranked.reduce((s, a) => s + a.duration, 0) - productiveFromApps - unproductiveFromApps;

    const byCategory = [
      {
        category: "Produtivo",
        count: ranked.length,
        duration: Math.round((productiveFromApps / 3600) * 10) / 10,
      },
      {
        category: "Neutro",
        count: 0,
        duration: Math.round((Math.max(0, neutral) / 3600) * 10) / 10,
      },
      {
        category: "Improdutivo",
        count: 0,
        duration: Math.round((unproductiveFromApps / 3600) * 10) / 10,
      },
    ].filter((c) => c.duration > 0);

    const topApps = ranked.slice(0, 10).map((a) => ({
      app: a.app,
      category: a.app,
      count: Math.round((a.duration / 3600) * 10) / 10,
      duration: Math.round((a.duration / 3600) * 10) / 10,
    }));

    return { byCategory, topApps, byHour: [] };
  },

  async getProductivityAnalytics(): Promise<ProductivityAnalytics> {
    const rows = await fetchLogs(sinceDate(30));

    const perEmployee = new Map<string, { active: number; idle: number }>();
    for (const row of rows) {
      const name = row.employee_name ?? "Sem nome";
      const bucket = perEmployee.get(name) ?? { active: 0, idle: 0 };
      bucket.active += row.productive_time_seconds ?? 0;
      bucket.idle += (row.unproductive_time_seconds ?? 0) + (row.neutral_time_seconds ?? 0);
      perEmployee.set(name, bucket);
    }

    const topPerformers = Array.from(perEmployee.entries())
      .map(([employeeName, v]) => ({
        id: employeeName,
        name: employeeName,
        score: scoreOf(v.active, v.idle),
        productivity: scoreOf(v.active, v.idle),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    const { data: employeeRows } = await supabase.from("employees").select("name, department");
    const departmentOf = new Map<string, string>();
    for (const e of (employeeRows ?? []) as Array<{ name: string; department: string | null }>) {
      if (e.department) departmentOf.set(e.name, e.department);
    }

    const perDepartment = new Map<
      string,
      { active: number; idle: number; employees: Set<string> }
    >();
    for (const [name, v] of perEmployee) {
      const dept = departmentOf.get(name) ?? "Sem departamento";
      const bucket = perDepartment.get(dept) ?? {
        active: 0,
        idle: 0,
        employees: new Set<string>(),
      };
      bucket.active += v.active;
      bucket.idle += v.idle;
      bucket.employees.add(name);
      perDepartment.set(dept, bucket);
    }

    const byDepartment = Array.from(perDepartment.entries())
      .map(([department, v]) => ({
        label: department,
        value: scoreOf(v.active, v.idle),
        employeeCount: v.employees.size,
      }))
      .sort((a, b) => b.value - a.value);

    let active = 0;
    let idle = 0;
    for (const v of perEmployee.values()) {
      active += v.active;
      idle += v.idle;
    }

    return {
      topPerformers,
      byDepartment,
      metrics: [
        { label: "Colaboradores monitorados", value: perEmployee.size },
        { label: "Média de produtividade", value: scoreOf(active, idle), unit: "%" },
        { label: "Horas produtivas", value: Math.round(active / 360) / 10, unit: "h" },
        { label: "Horas improdutivas", value: Math.round(idle / 360) / 10, unit: "h" },
      ],
    };
  },

  async getTrendsAnalytics(): Promise<TrendsAnalytics> {
    const rows = await fetchLogs(sinceDate(180));

    const perMonth = new Map<string, { active: number; idle: number }>();
    for (const row of rows) {
      const month = row.recorded_date.slice(0, 7);
      const bucket = perMonth.get(month) ?? { active: 0, idle: 0 };
      bucket.active += row.productive_time_seconds ?? 0;
      bucket.idle += (row.unproductive_time_seconds ?? 0) + (row.neutral_time_seconds ?? 0);
      perMonth.set(month, bucket);
    }

    const monthlyData = Array.from(perMonth.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, v]) => ({
        label: month,
        productivity: scoreOf(v.active, v.idle),
        activeHours: Math.round((v.active / 3600) * 10) / 10,
      }));

    const insights: TrendsAnalytics["insights"] = [];
    const predictions: TrendsAnalytics["predictions"] = [];

    if (monthlyData.length >= 2) {
      const last = monthlyData[monthlyData.length - 1];
      const prev = monthlyData[monthlyData.length - 2];
      const delta = last.productivity - prev.productivity;
      insights.push({
        id: "variacao-mensal",
        title: "Variação mensal",
        value: delta,
        trend: delta >= 0 ? "up" : "down",
        description: `Produtividade passou de ${prev.productivity}% em ${prev.label} para ${last.productivity}% em ${last.label}.`,
      });
    }

    if (monthlyData.length >= 2) {
      const recent = monthlyData.slice(-3);
      const avgDelta =
        (recent[recent.length - 1].productivity - recent[0].productivity) /
        Math.max(1, recent.length - 1);
      const lastMonth = recent[recent.length - 1];
      const predicted = Math.max(0, Math.min(100, Math.round(lastMonth.productivity + avgDelta)));
      predictions.push({
        metric: "Produtividade",
        current: lastMonth.productivity,
        predicted,
        change: predicted - lastMonth.productivity,
      });

      const hoursDelta =
        (recent[recent.length - 1].activeHours - recent[0].activeHours) /
        Math.max(1, recent.length - 1);
      predictions.push({
        metric: "Horas ativas",
        current: lastMonth.activeHours,
        predicted: Math.max(0, Math.round((lastMonth.activeHours + hoursDelta) * 10) / 10),
        change: Math.round(hoursDelta * 10) / 10,
      });
    }

    return { insights, monthlyData, predictions };
  },
};

export default analyticsService;
