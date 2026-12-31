import { useMemo, useState } from "react";
import { AlertCircle, ArrowDown, ArrowUp, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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
import { StatCard } from "@/components/StatCard";
import {
  useProductivityData,
  useProductivityDepartments,
  useProductivityStats,
  type EmployeeProductivity,
  type ProductivityFilters,
} from "@/hooks/useProductivityComparison";
import { formatHours } from "@/lib/utils/number";

const ALL = "all";

const SORT_OPTIONS: Array<{ value: NonNullable<ProductivityFilters["sortBy"]>; label: string }> = [
  { value: "score", label: "Pontuação" },
  { value: "active_time", label: "Horas produtivas" },
  { value: "name", label: "Nome" },
];

function TrendCell({ row }: { row: EmployeeProductivity }) {
  if (row.trend === "unknown") {
    return (
      <span className="text-muted-foreground text-xs" title="Sem registro no período anterior">
        sem base
      </span>
    );
  }
  if (row.trend === "stable") {
    return (
      <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
        <Minus className="h-3 w-3" aria-hidden="true" />
        estável
      </span>
    );
  }
  const up = row.trend === "up";
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium ${up ? "text-success" : "text-destructive"}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {Math.abs(row.trend_percentage)}%
    </span>
  );
}

function scoreTone(score: number) {
  if (score >= 70) return "bg-success/10 text-success border-success/20";
  if (score >= 50) return "bg-warning/10 text-warning border-warning/20";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

interface ProductivityComparisonProps {
  /** Janela em dias; vem do filtro de periodo da pagina. */
  days: number;
}

/**
 * Comparativo de produtividade entre funcionários. Consome
 * `useProductivityComparison`, que existia completo e sem nenhum consumidor.
 */
export function ProductivityComparison({ days }: ProductivityComparisonProps) {
  const [department, setDepartment] = useState<string>(ALL);
  const [sortBy, setSortBy] = useState<NonNullable<ProductivityFilters["sortBy"]>>("score");

  const filters = useMemo<ProductivityFilters>(
    () => ({ days, department: department === ALL ? undefined : department, sortBy }),
    [days, department, sortBy]
  );

  const { data: rows, isLoading, isError } = useProductivityData(filters);
  const { data: stats } = useProductivityStats(filters);
  const { data: departments } = useProductivityDepartments();

  if (isError) {
    return (
      <Card>
        <CardContent className="text-muted-foreground flex flex-col items-center gap-2 p-12 text-center">
          <AlertCircle className="text-destructive h-6 w-6" aria-hidden="true" />
          <span>Não foi possível carregar o comparativo de produtividade.</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Pontuação média"
          value={`${stats?.average_score ?? 0}%`}
          isLoading={isLoading}
          accentColor="primary"
          description={`${stats?.measured_employees ?? 0} funcionários com registro`}
        />
        <StatCard
          title="Maior score"
          value={stats?.top_performer ?? "-"}
          isLoading={isLoading}
          accentColor="success"
        />
        <StatCard
          title="Menor score"
          value={stats?.lowest_performer ?? "-"}
          isLoading={isLoading}
          accentColor="destructive"
        />
        <StatCard
          title="Horas produtivas"
          value={`${stats?.total_active_hours ?? 0}h`}
          isLoading={isLoading}
          accentColor="info"
          description={`${stats?.total_idle_hours ?? 0}h improdutivas`}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">
            Comparativo por funcionário · últimos {days} dia(s)
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger className="w-[190px]" aria-label="Departamento">
                <SelectValue placeholder="Departamento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Todos os departamentos</SelectItem>
                {(departments ?? []).map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={sortBy}
              onValueChange={(v) => setSortBy(v as NonNullable<ProductivityFilters["sortBy"]>)}
            >
              <SelectTrigger className="w-[170px]" aria-label="Ordenar por">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    Ordenar por {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (rows ?? []).length === 0 ? (
            <p className="text-muted-foreground py-10 text-center text-sm">
              Nenhum funcionário ativo{department === ALL ? "" : " neste departamento"}.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Funcionário</TableHead>
                  <TableHead>Departamento</TableHead>
                  <TableHead className="text-right">Pontuação</TableHead>
                  <TableHead className="text-right">Produtivas</TableHead>
                  <TableHead className="text-right">Improdutivas</TableHead>
                  <TableHead className="text-right">Apps</TableHead>
                  <TableHead className="text-right">Violações</TableHead>
                  <TableHead className="text-right">vs. período anterior</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(rows ?? []).map((row) => {
                  const semRegistro =
                    row.active_time_hours === 0 &&
                    row.idle_time_hours === 0 &&
                    row.neutral_time_hours === 0;
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.full_name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {row.department ?? "Sem departamento"}
                      </TableCell>
                      <TableCell className="text-right">
                        {semRegistro ? (
                          <span className="text-muted-foreground text-xs">sem coleta</span>
                        ) : (
                          <Badge variant="outline" className={scoreTone(row.productivity_score)}>
                            {row.productivity_score}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatHours(row.active_time_hours)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatHours(row.idle_time_hours)}
                      </TableCell>
                      <TableCell className="text-right">{row.applications_used}</TableCell>
                      <TableCell className="text-right">{row.violations_count}</TableCell>
                      <TableCell className="text-right">
                        <TrendCell row={row} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
