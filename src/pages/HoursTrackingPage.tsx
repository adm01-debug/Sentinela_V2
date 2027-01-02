import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock, TrendingUp, Users, Target, BarChart3 } from "lucide-react";
import {
  format,
  subDays,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  startOfMonth,
  endOfMonth,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  Legend,
} from "recharts";
import { useChartColors } from "@/hooks/useChartColors";
import { PageHeader } from "@/components/layout/PageHeader";
import { PontoNoDp } from "@/components/ponto/PontoNoDp";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartSkeleton } from "@/components/skeletons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchInput } from "@/components/ui/SearchInput";
import { formatHours } from "@/lib/utils/number";

function HoursTrackingPage() {
  const colors = useChartColors();
  const [period, setPeriod] = useState("week");
  const [search, setSearch] = useState("");

  const getRange = () => {
    const now = new Date();
    if (period === "week")
      return {
        start: startOfWeek(now, { weekStartsOn: 1 }),
        end: endOfWeek(now, { weekStartsOn: 1 }),
      };
    if (period === "month") return { start: startOfMonth(now), end: endOfMonth(now) };
    return { start: subDays(now, 30), end: now };
  };

  const { start, end } = getRange();

  const {
    data: timeEntries = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["hours-tracking", period],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("time_entries")
        .select(
          "employee_id, clock_in, clock_out, duration_minutes, project_id, employees(name, department), projects(name, color)"
        )
        .gte("clock_in", start.toISOString())
        .lte("clock_in", end.toISOString())
        .eq("status", "completed")
        .order("clock_in", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  // Daily chart data
  const dailyData = useMemo(() => {
    const days = eachDayOfInterval({ start, end });
    return days.map((day) => {
      const dayStr = format(day, "yyyy-MM-dd");
      const dayEntries = timeEntries.filter(
        (e) => format(new Date(e.clock_in), "yyyy-MM-dd") === dayStr
      );
      const totalMinutes = dayEntries.reduce(
        (sum: number, e: Record<string, unknown>) => sum + (Number(e.duration_minutes) || 0),
        0
      );
      return {
        date: format(day, "EEE dd/MM", { locale: ptBR }),
        hours: Math.round((totalMinutes / 60) * 10) / 10,
        meta: 8,
      };
    });
  }, [timeEntries, start, end]);

  // Employee ranking
  const employeeHours = useMemo(() => {
    const byEmp: Record<string, { name: string; department: string; minutes: number }> = {};
    timeEntries.forEach((e) => {
      const id = e.employee_id;
      if (!byEmp[id])
        byEmp[id] = {
          name: e.employees?.name || "?",
          department: e.employees?.department || "",
          minutes: 0,
        };
      byEmp[id].minutes += e.duration_minutes || 0;
    });
    return Object.entries(byEmp)
      .map(([id, data]) => ({ id, ...data, hours: Math.round((data.minutes / 60) * 10) / 10 }))
      .sort((a, b) => b.hours - a.hours);
  }, [timeEntries]);

  // Project hours
  const projectHours = useMemo(() => {
    const byProject: Record<string, { name: string; color: string; minutes: number }> = {};
    timeEntries.forEach((e) => {
      if (!e.project_id) return;
      if (!byProject[e.project_id])
        byProject[e.project_id] = {
          name: e.projects?.name || "Sem projeto",
          color: e.projects?.color || colors.muted,
          minutes: 0,
        };
      byProject[e.project_id].minutes += e.duration_minutes || 0;
    });
    return Object.entries(byProject)
      .map(([id, data]) => ({ id, ...data, hours: Math.round((data.minutes / 60) * 10) / 10 }))
      .sort((a, b) => b.hours - a.hours);
  }, [timeEntries, colors.muted]);

  const totalHours = Math.round(
    timeEntries.reduce(
      (sum: number, e: Record<string, unknown>) => sum + (Number(e.duration_minutes) || 0),
      0
    ) / 60
  );
  const uniqueEmployees = new Set(timeEntries.map((e) => e.employee_id)).size;
  const avgPerEmployee = uniqueEmployees > 0 ? Math.round(totalHours / uniqueEmployees) : 0;

  const filteredEmployees = employeeHours.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tracking de Horas"
        description="Histórico de horas trabalhadas (somente leitura). O registro de ponto agora é feito no Departamento Pessoal."
        showBackButton={false}
        actions={
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-9 w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Esta Semana</SelectItem>
              <SelectItem value="month">Este Mês</SelectItem>
              <SelectItem value="30days">30 Dias</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <PontoNoDp />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <Card>
          <CardContent className="flex items-center gap-3 p-3 md:p-4">
            <Clock className="text-primary h-8 w-8" />
            <div>
              <p className="text-muted-foreground text-sm">Total de Horas</p>
              <p className="text-2xl font-bold">{isError ? "—" : `${totalHours}h`}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-3 md:p-4">
            <Users className="text-info-text h-8 w-8" />
            <div>
              <p className="text-muted-foreground text-sm">Funcionários Ativos</p>
              <p className="text-2xl font-bold">{isError ? "—" : uniqueEmployees}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-3 md:p-4">
            <TrendingUp className="text-success-text h-8 w-8" />
            <div>
              <p className="text-muted-foreground text-sm">Média por Funcionário</p>
              <p className="text-2xl font-bold">{isError ? "—" : `${avgPerEmployee}h`}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-3 md:p-4">
            <Target className="text-warning-text h-8 w-8" />
            <div>
              <p className="text-muted-foreground text-sm">Projetos Ativos</p>
              <p className="text-2xl font-bold">{isError ? "—" : projectHours.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {isError && timeEntries.length === 0 && (
        <ErrorEmptyState
          title="Não foi possível carregar as horas"
          errorMessage="Os registros de ponto do período não puderam ser lidos agora."
          onRetry={() => void refetch()}
        />
      )}

      {/* Daily Hours Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" /> Horas por Dia
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <ChartSkeleton height={300} />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" tick={colors.axisTick} stroke={colors.border} />
                <YAxis tick={colors.axisTick} stroke={colors.border} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="hours"
                  name="Horas Trabalhadas"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  type="monotone"
                  dataKey="meta"
                  name="Meta (8h)"
                  stroke="hsl(var(--destructive))"
                  strokeDasharray="5 5"
                  dot={false}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Employee Ranking */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" /> Ranking por Funcionário
            </CardTitle>
            <SearchInput
              placeholder="Buscar..."
              value={search}
              onChange={setSearch}
              className="max-w-xs"
            />
          </CardHeader>
          <CardContent>
            <div className="max-h-80 space-y-2 overflow-auto">
              {filteredEmployees.map((emp, idx) => (
                <div
                  key={emp.id}
                  className="hover:bg-muted/50 flex items-center gap-3 rounded-lg p-2"
                >
                  <span className="text-muted-foreground w-6 text-sm font-bold">#{idx + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{emp.name}</p>
                    <p className="text-muted-foreground text-xs">{emp.department || "—"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{formatHours(emp.hours)}</p>
                    <div className="bg-muted h-1.5 w-24 overflow-hidden rounded-full">
                      <div
                        className="bg-primary h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (emp.hours / (period === "week" ? 44 : 176)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {filteredEmployees.length === 0 && (
                <p className="text-muted-foreground py-4 text-center">Sem dados</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Hours by Project */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" /> Horas por Projeto
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-80 space-y-3 overflow-auto">
              {projectHours.map((proj) => (
                <div
                  key={proj.id}
                  className="hover:bg-muted/50 flex items-center gap-3 rounded-lg p-2"
                >
                  <div
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: proj.color }}
                  />
                  <p className="flex-1 text-sm font-medium">{proj.name}</p>
                  <p className="text-sm font-bold">{formatHours(proj.hours)}</p>
                </div>
              ))}
              {projectHours.length === 0 && (
                <p className="text-muted-foreground py-4 text-center">Sem dados de projeto</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default HoursTrackingPage;
