import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Comparativo de produtividade entre colaboradores.
 *
 * Alimentado por `productivity_logs` e `security_violations` — as duas tabelas
 * que o front ja consulta. Nenhum campo e constante nem sorteado: a versao
 * anterior deste hook (sem consumidor) devolvia
 * `trend_percentage: Math.round((Math.random() - 0.5) * 20)` e mantinha
 * `applications_used`, `keystrokes`, `mouse_clicks` e `screenshots_count`
 * fixos em 0, o que numa tela de comparacao se le como "esse colaborador nao
 * usou nenhum aplicativo".
 */

// ============================================================
// TYPES
// ============================================================

export interface EmployeeProductivity {
  id: string;
  full_name: string;
  department?: string;
  /** 0..100: fracao de tempo produtivo, menos 5 pontos por violacao (teto 30). */
  productivity_score: number;
  active_time_hours: number;
  idle_time_hours: number;
  neutral_time_hours: number;
  /** Aplicativos distintos no periodo, agregados de `productivity_logs.apps_used`. */
  applications_used: number;
  violations_count: number;
  /** Comparado com o periodo anterior de mesmo tamanho. */
  trend: "up" | "down" | "stable" | "unknown";
  /** Variacao percentual do score; 0 quando nao ha periodo anterior medido. */
  trend_percentage: number;
}

export interface ProductivityStats {
  average_score: number;
  top_performer: string;
  lowest_performer: string;
  total_active_hours: number;
  total_idle_hours: number;
  productivity_trend: number;
  /** Quantos colaboradores tem registro no periodo (os demais ficam sem score). */
  measured_employees: number;
}

export interface ProductivityFilters {
  department?: string;
  /** Tamanho da janela em dias; a janela anterior de mesmo tamanho e a base da tendencia. */
  days?: number;
  sortBy?: "score" | "active_time" | "name";
  sortOrder?: "asc" | "desc";
}

const DEFAULT_DAYS = 7;
/** Variacao de score abaixo disso e ruido, nao tendencia. */
const STABLE_BAND = 2;

interface ProdLogRow {
  employee_name: string | null;
  recorded_date: string | null;
  productive_time_seconds: number | null;
  unproductive_time_seconds: number | null;
  neutral_time_seconds: number | null;
  apps_used: unknown;
}

const dayISO = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
};

/** Nomes de aplicativo em `apps_used`, que aceita array de objetos ou mapa nome->segundos. */
function appNames(apps: unknown): string[] {
  if (!apps) return [];
  if (Array.isArray(apps)) {
    return (apps as Array<{ name?: string }>).map((a) => a?.name).filter((n): n is string => !!n);
  }
  if (typeof apps === "object") return Object.keys(apps as Record<string, unknown>);
  return [];
}

interface Bucket {
  productive: number;
  unproductive: number;
  neutral: number;
  apps: Set<string>;
  rows: number;
}

const emptyBucket = (): Bucket => ({
  productive: 0,
  unproductive: 0,
  neutral: 0,
  apps: new Set<string>(),
  rows: 0,
});

function accumulate(target: Map<string, Bucket>, row: ProdLogRow) {
  const name = row.employee_name;
  if (!name) return;
  const b = target.get(name) ?? emptyBucket();
  b.productive += row.productive_time_seconds ?? 0;
  b.unproductive += row.unproductive_time_seconds ?? 0;
  b.neutral += row.neutral_time_seconds ?? 0;
  for (const app of appNames(row.apps_used)) b.apps.add(app);
  b.rows += 1;
  target.set(name, b);
}

/** Score 0..100 do bucket, com a penalidade de violacoes aplicada. */
function scoreOf(bucket: Bucket | undefined, violations: number): number | null {
  if (!bucket || bucket.rows === 0) return null;
  const total = bucket.productive + bucket.unproductive + bucket.neutral;
  if (total <= 0) return 0;
  const ratio = bucket.productive / total;
  const penalty = Math.min(violations * 5, 30);
  return Math.max(0, Math.min(100, ratio * 100 - penalty));
}

// ============================================================
// QUERIES
// ============================================================

export function useProductivityData(filters?: ProductivityFilters) {
  const days = Math.max(1, filters?.days ?? DEFAULT_DAYS);

  return useQuery<EmployeeProductivity[]>({
    queryKey: [
      "productivity-comparison",
      days,
      filters?.department ?? null,
      filters?.sortBy ?? "score",
      filters?.sortOrder ?? "desc",
    ],
    queryFn: async () => {
      const currentFrom = dayISO(days - 1);
      const previousFrom = dayISO(days * 2 - 1);

      const [employeesRes, logsRes, violationsRes, prevViolationsRes] = await Promise.all([
        supabase.from("employees").select("id, name, department").eq("status", "active"),
        // Uma consulta cobre as duas janelas; a separacao e feita por data abaixo.
        supabase
          .from("productivity_logs")
          .select(
            "employee_name, recorded_date, productive_time_seconds, unproductive_time_seconds, neutral_time_seconds, apps_used"
          )
          .gte("recorded_date", previousFrom),
        supabase
          .from("security_violations")
          .select("employee_name")
          .gte("created_at", `${currentFrom}T00:00:00.000Z`),
        supabase
          .from("security_violations")
          .select("employee_name")
          .gte("created_at", `${previousFrom}T00:00:00.000Z`)
          .lt("created_at", `${currentFrom}T00:00:00.000Z`),
      ]);

      if (employeesRes.error) throw employeesRes.error;
      if (logsRes.error) throw logsRes.error;

      const current = new Map<string, Bucket>();
      const previous = new Map<string, Bucket>();
      for (const row of (logsRes.data ?? []) as ProdLogRow[]) {
        const day = row.recorded_date ?? "";
        if (!day) continue;
        accumulate(day >= currentFrom ? current : previous, row);
      }

      const countByName = (rows: Array<{ employee_name: string | null }> | null) => {
        const counts = new Map<string, number>();
        for (const v of rows ?? []) {
          if (!v.employee_name) continue;
          counts.set(v.employee_name, (counts.get(v.employee_name) ?? 0) + 1);
        }
        return counts;
      };
      const violationsNow = countByName(
        violationsRes.data as Array<{ employee_name: string | null }>
      );
      const violationsPrev = countByName(
        prevViolationsRes.data as Array<{ employee_name: string | null }>
      );

      const rows: EmployeeProductivity[] = (
        (employeesRes.data ?? []) as Array<{ id: string; name: string; department: string | null }>
      ).map((emp) => {
        const bucket = current.get(emp.name);
        const violations = violationsNow.get(emp.name) ?? 0;
        const score = scoreOf(bucket, violations);
        const prevScore = scoreOf(previous.get(emp.name), violationsPrev.get(emp.name) ?? 0);

        // Tendencia real: periodo atual contra periodo anterior de mesmo
        // tamanho. Sem periodo anterior medido, a tendencia e "unknown" — nao
        // da para inferir direcao de um unico ponto.
        let trend: EmployeeProductivity["trend"] = "unknown";
        let trendPct = 0;
        if (score !== null && prevScore !== null) {
          const delta = score - prevScore;
          trendPct =
            prevScore > 0 ? Number(((delta / prevScore) * 100).toFixed(1)) : delta > 0 ? 100 : 0;
          trend = Math.abs(delta) < STABLE_BAND ? "stable" : delta > 0 ? "up" : "down";
        }

        return {
          id: emp.id,
          full_name: emp.name,
          department: emp.department ?? undefined,
          productivity_score: score === null ? 0 : Math.round(score),
          active_time_hours: Math.round(((bucket?.productive ?? 0) / 3600) * 10) / 10,
          idle_time_hours: Math.round(((bucket?.unproductive ?? 0) / 3600) * 10) / 10,
          neutral_time_hours: Math.round(((bucket?.neutral ?? 0) / 3600) * 10) / 10,
          applications_used: bucket?.apps.size ?? 0,
          violations_count: violations,
          trend,
          trend_percentage: trendPct,
        };
      });

      const filtered = filters?.department
        ? rows.filter((e) => e.department === filters.department)
        : rows;

      const sortBy = filters?.sortBy ?? "score";
      const sortOrder = filters?.sortOrder ?? "desc";
      const sorted = [...filtered].sort((a, b) => {
        let comparison = 0;
        if (sortBy === "score") comparison = a.productivity_score - b.productivity_score;
        if (sortBy === "active_time") comparison = a.active_time_hours - b.active_time_hours;
        if (sortBy === "name") comparison = a.full_name.localeCompare(b.full_name, "pt-BR");
        return sortOrder === "desc" ? -comparison : comparison;
      });

      return sorted;
    },
  });
}

export function useProductivityStats(filters?: ProductivityFilters) {
  const { data: employees } = useProductivityData(filters);

  return useQuery<ProductivityStats>({
    queryKey: [
      "productivity-stats",
      filters?.days ?? DEFAULT_DAYS,
      filters?.department ?? null,
      employees?.length ?? 0,
    ],
    queryFn: () => {
      const rows = employees ?? [];
      // So quem tem registro no periodo entra na media: incluir colaborador sem
      // coleta como score 0 derrubaria a media da empresa sem nenhuma medicao.
      const measured = rows.filter(
        (e) => e.active_time_hours > 0 || e.idle_time_hours > 0 || e.neutral_time_hours > 0
      );

      if (measured.length === 0) {
        return {
          average_score: 0,
          top_performer: "-",
          lowest_performer: "-",
          total_active_hours: 0,
          total_idle_hours: 0,
          productivity_trend: 0,
          measured_employees: 0,
        };
      }

      const sorted = [...measured].sort((a, b) => b.productivity_score - a.productivity_score);
      const withTrend = measured.filter((e) => e.trend !== "unknown");

      return {
        average_score: Math.round(
          measured.reduce((sum, e) => sum + e.productivity_score, 0) / measured.length
        ),
        top_performer: sorted[0]?.full_name ?? "-",
        lowest_performer: sorted[sorted.length - 1]?.full_name ?? "-",
        total_active_hours: Math.round(measured.reduce((sum, e) => sum + e.active_time_hours, 0)),
        total_idle_hours: Math.round(measured.reduce((sum, e) => sum + e.idle_time_hours, 0)),
        productivity_trend:
          withTrend.length > 0
            ? Number(
                (
                  withTrend.reduce((sum, e) => sum + e.trend_percentage, 0) / withTrend.length
                ).toFixed(1)
              )
            : 0,
        measured_employees: measured.length,
      };
    },
    enabled: employees !== undefined,
  });
}

/**
 * Departamentos distintos dos colaboradores, para o filtro do comparativo.
 * Nome com prefixo para nao colidir com `useDepartments` de
 * `src/hooks/useDepartments.ts`, que le a tabela `departments`.
 */
export function useProductivityDepartments() {
  return useQuery<string[]>({
    queryKey: ["productivity-departments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("department")
        .not("department", "is", null);

      if (error) throw error;
      return [...new Set((data ?? []).map((e) => (e.department as string | null)?.trim()))]
        .filter((d): d is string => !!d)
        .sort((a, b) => a.localeCompare(b, "pt-BR"));
    },
  });
}
