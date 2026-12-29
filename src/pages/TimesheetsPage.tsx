import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, Search, Calendar, Loader2 } from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subWeeks } from "date-fns";
import { ptBR } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/skeletons";
import { useToast } from "@/hooks/use-toast";
import { formatHours } from "@/lib/utils/number";

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  pending: { label: "Pendente", variant: "outline" },
  approved: { label: "Aprovado", variant: "default" },
  rejected: { label: "Rejeitado", variant: "destructive" },
};

function TimesheetsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [periodFilter, setPeriodFilter] = useState<string>("all");

  const {
    data: timesheets = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["timesheets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("timesheets")
        .select("*, employees(name, department)")
        .order("period_start", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  // Generate timesheets from time_entries
  const generateTimesheets = useMutation({
    mutationFn: async (periodType: "weekly" | "monthly") => {
      const now = new Date();
      let periodStart: Date, periodEnd: Date;
      if (periodType === "weekly") {
        periodStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
        periodEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 });
      } else {
        periodStart = startOfMonth(now);
        periodEnd = endOfMonth(now);
      }

      // Get all time entries for this period
      const { data: entries, error: entriesErr } = await supabase
        .from("time_entries")
        .select("employee_id, duration_minutes, break_minutes")
        .gte("clock_in", periodStart.toISOString())
        .lte("clock_in", periodEnd.toISOString())
        .eq("status", "completed");
      if (entriesErr) throw entriesErr;

      // Group by employee
      const byEmployee: Record<string, { total: number; breaks: number }> = {};
      (entries || []).forEach((e) => {
        if (!byEmployee[e.employee_id]) byEmployee[e.employee_id] = { total: 0, breaks: 0 };
        byEmployee[e.employee_id].total += e.duration_minutes || 0;
        byEmployee[e.employee_id].breaks += e.break_minutes || 0;
      });

      // Create timesheets
      const inserts = Object.entries(byEmployee).map(([empId, data]) => {
        const totalHours = data.total / 60;
        const regularHours = Math.min(totalHours, periodType === "weekly" ? 44 : 176);
        const overtimeHours = Math.max(0, totalHours - regularHours);
        return {
          employee_id: empId,
          period_type: periodType,
          period_start: format(periodStart, "yyyy-MM-dd"),
          period_end: format(periodEnd, "yyyy-MM-dd"),
          total_hours: Math.round(totalHours * 100) / 100,
          regular_hours: Math.round(regularHours * 100) / 100,
          overtime_hours: Math.round(overtimeHours * 100) / 100,
          break_hours: Math.round((data.breaks / 60) * 100) / 100,
          status: "pending",
        };
      });

      if (inserts.length === 0) throw new Error("Nenhum registro de ponto encontrado no período");

      const { error } = await supabase.from("timesheets").upsert(inserts, {
        onConflict: "employee_id,period_start,period_end",
      });
      if (error) throw error;
      return inserts.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ["timesheets"] });
      toast({ title: `${count} folhas de ponto geradas!` });
    },
    onError: (err: Error) =>
      toast({
        title: "Não foi possível gerar as folhas de ponto",
        description: err.message,
        variant: "destructive",
      }),
  });

  const approveTimesheet = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("timesheets")
        .update({
          status: "approved",
          approved_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timesheets"] });
      toast({ title: "Folha de ponto aprovada!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Não foi possível aprovar a folha",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filtered = timesheets.filter((ts) => {
    const matchSearch = ts.employees?.name?.toLowerCase().includes(search.toLowerCase());
    const matchPeriod = periodFilter === "all" || ts.period_type === periodFilter;
    return matchSearch && matchPeriod;
  });

  const stats = {
    total: timesheets.length,
    pending: timesheets.filter((t) => t.status === "pending").length,
    approved: timesheets.filter((t) => t.status === "approved").length,
    totalHours: timesheets.reduce(
      (sum: number, t: Record<string, unknown>) => sum + (Number(t.total_hours) || 0),
      0
    ),
  };

  return (
    <div className="space-y-6">
<<<<<<< HEAD
      <PageHeader
        title="Folhas de Ponto"
        description="Timesheets gerados automaticamente dos registros de ponto"
        showBackButton={false}
        className="mb-0"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => generateTimesheets.mutate("weekly")}
              disabled={generateTimesheets.isPending}
              className="h-9"
            >
              <Calendar className="mr-2 h-4 w-4" /> Gerar Semanal
            </Button>
            <Button
              onClick={() => generateTimesheets.mutate("monthly")}
              disabled={generateTimesheets.isPending}
              className="h-9"
            >
              <Calendar className="mr-2 h-4 w-4" /> Gerar Mensal
            </Button>
          </div>
        }
      />
=======
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Folhas de Ponto</h1>
          <p className="text-muted-foreground">
            Timesheets gerados automaticamente dos registros de ponto
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => generateTimesheets.mutate("weekly")}
            disabled={generateTimesheets.isPending}
          >
            <Calendar className="h-4 w-4" /> Gerar Semanal
          </Button>
          <Button
            onClick={() => generateTimesheets.mutate("monthly")}
            disabled={generateTimesheets.isPending}
          >
            <Calendar className="h-4 w-4" /> Gerar Mensal
          </Button>
        </div>
      </div>
>>>>>>> origin/main

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <Card>
          <CardContent className="p-3 md:p-4">
            <p className="text-muted-foreground text-sm">Total</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 md:p-4">
            <p className="text-muted-foreground text-sm">Pendentes</p>
            <p className="text-warning text-2xl font-bold">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 md:p-4">
            <p className="text-muted-foreground text-sm">Aprovadas</p>
            <p className="text-success text-2xl font-bold">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 md:p-4">
            <p className="text-muted-foreground text-sm">Horas Totais</p>
            <p className="text-2xl font-bold">{Math.round(stats.totalHours)}h</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative max-w-md flex-1">
          <Input
            leftIcon={<Search className="h-4 w-4" />}
            placeholder="Buscar funcionário..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            inputSize="sm"
            className="pl-9"
          />
        </div>
        <Select value={periodFilter} onValueChange={setPeriodFilter}>
          <SelectTrigger className="h-9 w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="weekly">Semanal</SelectItem>
            <SelectItem value="monthly">Mensal</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Funcionário</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Horas Normais</TableHead>
                <TableHead className="text-right">Horas Extra</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="p-0">
                    <TableSkeleton rows={5} cols={8} />
                  </TableCell>
                </TableRow>
              ) : isError && timesheets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="p-0">
                    <ErrorEmptyState
                      title="Não foi possível carregar as folhas"
                      errorMessage="As folhas de ponto não puderam ser lidas agora."
                      onRetry={() => void refetch()}
                    />
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-muted-foreground py-8 text-center">
                    Nenhuma folha de ponto encontrada
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((ts) => {
                  const stCfg = statusConfig[ts.status] || statusConfig.pending;
                  return (
                    <TableRow key={ts.id}>
                      <TableCell
                        className="max-w-[220px] truncate font-medium"
                        title={ts.employees?.name || ""}
                      >
                        {ts.employees?.name || "—"}
                      </TableCell>
                      <TableCell className="text-sm">
                        {format(new Date(ts.period_start), "dd/MM", { locale: ptBR })} -{" "}
                        {format(new Date(ts.period_end), "dd/MM/yyyy", { locale: ptBR })}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {ts.period_type === "weekly" ? "Semanal" : "Mensal"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatHours(ts.regular_hours)}
                      </TableCell>
                      <TableCell className="text-right">
                        {ts.overtime_hours > 0 ? (
                          <span className="text-warning tabular-nums">
                            {formatHours(ts.overtime_hours)}
                          </span>
                        ) : (
                          "0h"
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatHours(ts.total_hours)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={stCfg.variant}>{stCfg.label}</Badge>
                      </TableCell>
                      <TableCell className="py-1 text-right">
                        {ts.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => approveTimesheet.mutate(ts.id)}
                            disabled={
                              approveTimesheet.isPending && approveTimesheet.variables === ts.id
                            }
                            className="h-8 gap-1 px-2"
                          >
                            {approveTimesheet.isPending && approveTimesheet.variables === ts.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle className="h-4 w-4" />
                            )}
                            Aprovar
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default TimesheetsPage;
