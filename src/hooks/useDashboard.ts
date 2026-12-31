import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { queryKeys, queryPresets } from '@/lib/queryClient';
import { violationTypeLabel } from '@/lib/violation-labels';

interface ChartDataPoint { date: string; value: number; }
interface AppUsage { name: string; duration: number; category: string; }

interface RecentAlert {
  id: string;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  time: string;
  employee: string;
}

interface RecentActivityItem {
  id: string;
  user: string;
  action: string;
  time: string;
}

const periodDays = (period: 'day' | 'week' | 'month') =>
  period === 'day' ? 1 : period === 'week' ? 7 : 30;

/**
 * Janela dos graficos. `productivity_logs.recorded_date` e `date`, nao
 * timestamp: a granularidade mais fina do banco e DIARIA. Por isso "Dia" nao
 * gera serie por hora — cai para 7 dias, e o titulo do card informa a janela
 * real em vez de preencher o grafico com dado inventado.
 */
export const chartDays = (period: 'day' | 'week' | 'month') =>
  period === 'month' ? 30 : 7;

/**
 * Data civil LOCAL no formato YYYY-MM-DD.
 *
 * `toISOString().slice(0,10)` devolve a data em UTC: no Brasil (UTC-3), das
 * 21:00 as 23:59 ela ja e o dia SEGUINTE. Era a origem do grafico com 8 pontos
 * em janela de 7 dias, com um dia futuro zerado no penultimo lugar e o dia mais
 * antigo desenhado na extremidade direita — o recorte da consulta usava data
 * local e os baldes do eixo X usavam data UTC, entao um dia real nao casava com
 * balde nenhum e era anexado ao fim do Map. Os testes nao pegavam porque o
 * runner roda em UTC.
 */
export const localDateISO = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** Primeiro dia (local) de uma janela de `days` dias terminando hoje. */
const startDateISO = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() - (days - 1));
  d.setHours(0, 0, 0, 0);
  return localDateISO(d);
};

/** Os `days` dias (locais) da janela, do mais antigo ao mais recente. */
export const windowDates = (days: number): string[] => {
  const out: string[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    out.push(localDateISO(d));
  }
  return out;
};

export const ALL_DEPARTMENTS = 'all';
export const SEM_DEPARTAMENTO = 'Sem departamento';

/**
 * Resolve o filtro de departamento para a lista de nomes de funcionario.
 * `productivity_logs` e `security_violations` nao tem `employee_id` nem
 * `department` — so `employee_name` —, entao filtrar por departamento exige
 * resolver os nomes em `employees` antes. Retorna `null` quando o filtro e
 * "todos" (nenhuma restricao) e `[]` quando o departamento nao tem ninguem.
 */
const resolveDepartmentEmployeeNames = async (
  department?: string,
): Promise<string[] | null> => {
  if (!department || department === ALL_DEPARTMENTS) return null;

  // "Sem departamento" tem de usar a MESMA regra do donut
  // (`useDepartmentDistribution`), que agrupa por `department` com trim: antes o
  // filtro usava `.is('department', null)` e deixava de fora quem tem string
  // vazia ou so espaco, entao dois cards vizinhos da mesma tela se
  // contradiziam.
  if (department === SEM_DEPARTAMENTO) {
    const { data, error } = await supabase.from('employees').select('name, department');
    if (error) throw error;
    return (data || [])
      .filter((r) => !((r.department as string | null) || '').trim())
      .map((r) => r.name as string)
      .filter(Boolean);
  }

  const { data, error } = await supabase
    .from('employees')
    .select('name')
    .eq('department', department);
  if (error) throw error;
  return (data || []).map((r) => r.name as string).filter(Boolean);
};

const pctChange = (current: number, previous: number) => {
  if (previous > 0) return Number((((current - previous) / previous) * 100).toFixed(1));
  return current > 0 ? 100 : 0;
};

/**
 * Distribuicao real de funcionarios ativos por departamento — substitui a lista
 * literal que alimentava o donut "Por Departamento" no dashboard.
 */
export const useDepartmentDistribution = () => {
  return useQuery<Array<{ name: string; value: number }>>({
    queryKey: [...queryKeys.dashboard.all, 'department-distribution'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('department, status')
        .eq('status', 'active');

      if (error) throw error;

      const counts = new Map<string, number>();
      for (const row of data || []) {
        const dep = ((row.department as string | null) || '').trim() || SEM_DEPARTAMENTO;
        counts.set(dep, (counts.get(dep) || 0) + 1);
      }
      return Array.from(counts.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
    },
    ...queryPresets.dashboard,
  });
};

export const useDashboardStats = (
  period: 'day' | 'week' | 'month' = 'week',
  department: string = ALL_DEPARTMENTS,
) => {
  return useQuery({
    queryKey: [...queryKeys.dashboard.stats(), period, department],
    queryFn: async () => {
      const days = periodDays(period);
      const since = startDateISO(days);
      const prevSince = startDateISO(days * 2);
      const names = await resolveDepartmentEmployeeNames(department);

      const employeesQuery = supabase
        .from('employees')
        .select('id, status, created_at', { count: 'exact' });
      const unreadQuery = supabase
        .from('security_violations')
        .select('id', { count: 'exact' })
        .eq('read', false);
      const violNowQuery = supabase
        .from('security_violations')
        .select('id', { count: 'exact' })
        .gte('created_at', `${since}T00:00:00.000Z`);
      const violPrevQuery = supabase
        .from('security_violations')
        .select('id', { count: 'exact' })
        .gte('created_at', `${prevSince}T00:00:00.000Z`)
        .lt('created_at', `${since}T00:00:00.000Z`);
      const prodQuery = supabase
        .from('productivity_logs')
        .select('productive_time_seconds, unproductive_time_seconds, neutral_time_seconds')
        .gte('recorded_date', since);
      const prodPrevQuery = supabase
        .from('productivity_logs')
        .select('productive_time_seconds, unproductive_time_seconds, neutral_time_seconds')
        .gte('recorded_date', prevSince)
        .lt('recorded_date', since);

      const [employeesRes, violationsRes, violationsNowRes, violationsPrevRes, prodRes, prodPrevRes] =
        await Promise.all([
          names === null ? employeesQuery : employeesQuery.in('name', names),
          names === null ? unreadQuery : unreadQuery.in('employee_name', names),
          names === null ? violNowQuery : violNowQuery.in('employee_name', names),
          names === null ? violPrevQuery : violPrevQuery.in('employee_name', names),
          names === null ? prodQuery : prodQuery.in('employee_name', names),
          names === null ? prodPrevQuery : prodPrevQuery.in('employee_name', names),
        ]);

      const employees = employeesRes.data || [];
      const activeEmployees = employees.filter((e) => e.status === 'active').length;

      const computeAvg = (rows: Array<{ productive_time_seconds: number | null; unproductive_time_seconds: number | null; neutral_time_seconds: number | null }> | null) => {
        if (!rows || rows.length === 0) return null;
        let prod = 0;
        let total = 0;
        for (const r of rows) {
          const p = r.productive_time_seconds ?? 0;
          const u = r.unproductive_time_seconds ?? 0;
          const n = r.neutral_time_seconds ?? 0;
          prod += p;
          total += p + u + n;
        }
        return total > 0 ? Math.round((prod / total) * 100) : null;
      };

      const currentAvg = computeAvg(prodRes.data);
      const prevAvg = computeAvg(prodPrevRes.data);
      const trend = currentAvg !== null && prevAvg !== null && prevAvg > 0
        ? Number((((currentAvg - prevAvg) / prevAvg) * 100).toFixed(1))
        : 0;

      // Admissoes no periodo vs periodo anterior: e a unica serie historica que
      // `employees` oferece (nao ha historico de status, por isso "ativos agora"
      // nao tem tendencia e o card nao exibe nenhuma).
      const hiredIn = (fromISO: string, toISO?: string) =>
        employees.filter((e) => {
          const c = (e.created_at as string | null) || '';
          if (!c) return false;
          const day = c.slice(0, 10);
          return day >= fromISO && (toISO === undefined || day < toISO);
        }).length;

      const alertsNow = violationsNowRes.count ?? 0;
      const alertsPrev = violationsPrevRes.count ?? 0;

      return {
        totalEmployees: employeesRes.count ?? 0,
        activeEmployees,
        averageProductivity: currentAvg ?? 0,
        productivityTrend: trend,
        alertsCount: violationsRes.count ?? 0,
        employeesTrend: pctChange(hiredIn(since), hiredIn(prevSince, since)),
        alertsInPeriod: alertsNow,
        alertsTrend: pctChange(alertsNow, alertsPrev),
        hasProductivityData: (prodRes.data || []).length > 0,
        // Soma dos segundos produtivos ja carregados em `prodRes`: com period
        // "day" a janela e exatamente hoje, entao serve ao card "Horas ativas
        // hoje" sem nenhuma consulta extra.
        productiveSecondsInPeriod: (prodRes.data || []).reduce(
          (acc, r) => acc + (r.productive_time_seconds ?? 0),
          0,
        ),
      };
    },
    ...queryPresets.dashboard,
  });
};

export const useRecentAlerts = (limit = 4, department: string = ALL_DEPARTMENTS) => {
  return useQuery<RecentAlert[]>({
    queryKey: [...queryKeys.dashboard.recentViolations(), limit, department],
    queryFn: async () => {
      const names = await resolveDepartmentEmployeeNames(department);
      const base = supabase
        .from('security_violations')
        .select('id, violation_type, severity, created_at, employee_name')
        .order('created_at', { ascending: false })
        .limit(limit);
      const { data, error } = await (names === null ? base : base.in('employee_name', names));

      if (error) throw error;
      if (!data || data.length === 0) return [];

      const now = Date.now();
      return data.map((v) => {
        const diff = now - new Date(v.created_at as string).getTime();
        const mins = Math.floor(diff / 60000);
        const timeLabel = mins < 1 ? 'agora' : mins < 60 ? `${mins} min atrás` : `${Math.floor(mins / 60)}h atrás`;
        return {
          id: v.id as string,
          message: violationTypeLabel(v.violation_type as string),
          severity: ((v.severity as RecentAlert['severity']) || 'medium'),
          time: timeLabel,
          employee: (v.employee_name as string) || 'Desconhecido',
        };
      });
    },
    ...queryPresets.dashboard,
  });
};

export const useRecentActivity = (limit = 5, department: string = ALL_DEPARTMENTS) => {
  return useQuery<RecentActivityItem[]>({
    queryKey: [...queryKeys.dashboard.recentActivity(), limit, department],
    queryFn: async () => {
      const names = await resolveDepartmentEmployeeNames(department);
      const base = supabase
        .from('productivity_logs')
        .select('id, employee_name, recorded_date, productive_time_seconds')
        .order('recorded_date', { ascending: false })
        .limit(limit);
      const { data, error } = await (names === null ? base : base.in('employee_name', names));

      if (error) throw error;
      if (!data || data.length === 0) return [];

      return data.map((item) => {
        const day = (item.recorded_date as string) || '';
        return {
          id: item.id as string,
          user: (item.employee_name as string) || 'Desconhecido',
          action: `registrou ${Math.round(((item.productive_time_seconds as number) || 0) / 60)} min produtivo`,
          time: day ? new Date(`${day}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '',
        };
      });
    },
    ...queryPresets.dashboard,
  });
};

/**
 * Séries diárias de atividade (soma de segundos produtivos + neutros por dia).
 * Retorna valor em MINUTOS para melhor legibilidade no eixo Y.
 */
export const useActivityChart = (
  period: 'day' | 'week' | 'month' = 'week',
  department: string = ALL_DEPARTMENTS,
) => {
  return useQuery({
    queryKey: ['activity-chart', period, department],
    queryFn: async () => {
      const days = chartDays(period);
      const since = startDateISO(days);
      const names = await resolveDepartmentEmployeeNames(department);
      const base = supabase
        .from('productivity_logs')
        .select('recorded_date, productive_time_seconds, neutral_time_seconds')
        .gte('recorded_date', since)
        .order('recorded_date', { ascending: true });
      const { data, error } = await (names === null ? base : base.in('employee_name', names));

      if (error) throw error;
      const buckets = new Map<string, number>();
      // pré-popula todos os dias (em data LOCAL, igual ao recorte da consulta)
      // para manter continuidade no gráfico
      for (const date of windowDates(days)) buckets.set(date, 0);
      for (const row of data || []) {
        const key = row.recorded_date as string;
        const secs = ((row.productive_time_seconds as number) || 0) + ((row.neutral_time_seconds as number) || 0);
        buckets.set(key, (buckets.get(key) || 0) + secs);
      }
      return {
        // Ordena por data: linha com dia fora da janela pré-populada entrava no
        // fim do Map e era desenhada na extremidade direita do eixo.
        points: Array.from(buckets.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, seconds]) => ({
            date,
            value: Math.round(seconds / 60),
          })) as ChartDataPoint[],
        hasData: (data || []).length > 0,
      };
    },
    ...queryPresets.dashboard,
  });
};

/**
 * Percentual médio de produtividade por dia no período selecionado.
 */
export const useProductivityChart = (
  period: 'day' | 'week' | 'month' = 'week',
  department: string = ALL_DEPARTMENTS,
) => {
  return useQuery({
    queryKey: ['productivity-chart', period, department],
    queryFn: async () => {
      const days = chartDays(period);
      const since = startDateISO(days);
      const names = await resolveDepartmentEmployeeNames(department);
      const base = supabase
        .from('productivity_logs')
        .select('recorded_date, productive_time_seconds, unproductive_time_seconds, neutral_time_seconds')
        .gte('recorded_date', since)
        .order('recorded_date', { ascending: true });
      const { data, error } = await (names === null ? base : base.in('employee_name', names));

      if (error) throw error;
      const buckets = new Map<string, { prod: number; total: number }>();
      for (const date of windowDates(days)) buckets.set(date, { prod: 0, total: 0 });
      for (const row of data || []) {
        const key = row.recorded_date as string;
        const p = (row.productive_time_seconds as number) || 0;
        const u = (row.unproductive_time_seconds as number) || 0;
        const n = (row.neutral_time_seconds as number) || 0;
        const b = buckets.get(key) || { prod: 0, total: 0 };
        b.prod += p;
        b.total += p + u + n;
        buckets.set(key, b);
      }
      return {
        points: Array.from(buckets.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, { prod, total }]) => ({
            date,
            value: total > 0 ? Math.round((prod / total) * 100) : 0,
          })) as ChartDataPoint[],
        hasData: (data || []).length > 0,
      };
    },
    ...queryPresets.dashboard,
  });
};

export const useTopEmployees = (limit = 5) => {
  return useQuery({
    queryKey: ['top-employees', limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('status', 'active')
        .limit(limit);

      if (error) throw error;
      return data || [];
    },
    ...queryPresets.list,
  });
};

/**
 * Top aplicativos por tempo de uso nos últimos 7 dias.
 * Agrega o jsonb `apps_used` de `productivity_logs`.
 * Formato esperado por linha: [{ name, duration, category? }, ...] ou
 * { "AppName": seconds, ... } — ambos suportados.
 */
export const useTopApplications = (limit = 10) => {
  return useQuery<AppUsage[]>({
    queryKey: ['top-applications', limit],
    queryFn: async () => {
      const since = startDateISO(7);
      const { data, error } = await supabase
        .from('productivity_logs')
        .select('apps_used')
        .gte('recorded_date', since);

      if (error) throw error;

      const totals = new Map<string, { duration: number; category: string }>();

      for (const row of data || []) {
        const apps = (row as { apps_used: unknown }).apps_used;
        if (!apps) continue;

        if (Array.isArray(apps)) {
          for (const entry of apps as Array<{ name?: string; duration?: number; category?: string }>) {
            if (!entry?.name) continue;
            const prev = totals.get(entry.name) || { duration: 0, category: entry.category || 'other' };
            prev.duration += Number(entry.duration) || 0;
            if (entry.category) prev.category = entry.category;
            totals.set(entry.name, prev);
          }
        } else if (typeof apps === 'object') {
          for (const [name, value] of Object.entries(apps as Record<string, unknown>)) {
            const secs = typeof value === 'number' ? value : Number((value as { duration?: number })?.duration) || 0;
            const prev = totals.get(name) || { duration: 0, category: 'other' };
            prev.duration += secs;
            totals.set(name, prev);
          }
        }
      }

      return Array.from(totals.entries())
        .map(([name, v]) => ({ name, duration: v.duration, category: v.category }))
        .sort((a, b) => b.duration - a.duration)
        .slice(0, limit);
    },
    ...queryPresets.list,
  });
};

