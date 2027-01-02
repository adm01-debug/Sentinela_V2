import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { PontoNoDp } from "@/components/ponto/PontoNoDp";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Badge } from "@/components/ui/badge";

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
import { formatHours } from "@/lib/utils/number";

import { SearchInput } from "@/components/ui/SearchInput";
const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  pending: { label: "Pendente", variant: "outline" },
  approved: { label: "Aprovado", variant: "default" },
  rejected: { label: "Rejeitado", variant: "destructive" },
};

function TimesheetsPage() {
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
    <div className="space-y-3">
      <PageHeader
        title="Folhas de Ponto"
        description="Histórico, somente leitura. O registro de ponto agora é feito no Departamento Pessoal."
        showBackButton={false}
        className="mb-0"
      />

      <PontoNoDp />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="p-2">
            <p className="text-muted-foreground text-sm">Total</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-2">
            <p className="text-muted-foreground text-sm">Pendentes</p>
            <p className="text-warning text-2xl font-bold">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-2">
            <p className="text-muted-foreground text-sm">Aprovadas</p>
            <p className="text-success text-2xl font-bold">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-2">
            <p className="text-muted-foreground text-sm">Horas Totais</p>
            <p className="text-2xl font-bold">{Math.round(stats.totalHours)}h</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros e tabela */}
      <Card className="mt-2">
        <div className="flex gap-4 p-3">
          <SearchInput
            className="max-w-md flex-1"
            value={search}
            onChange={(v) => setSearch(v)}
            placeholder="Buscar funcionário..."
          />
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
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="p-0">
                    <TableSkeleton rows={5} cols={7} />
                  </TableCell>
                </TableRow>
              ) : isError && timesheets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="p-0">
                    <ErrorEmptyState
                      title="Não foi possível carregar as folhas"
                      errorMessage="As folhas de ponto não puderam ser lidas agora."
                      onRetry={() => void refetch()}
                    />
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-muted-foreground py-8 text-center">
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
