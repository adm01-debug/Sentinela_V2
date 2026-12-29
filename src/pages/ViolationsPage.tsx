import { useCallback, useMemo, useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  Search,
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Loader2,
  XCircle,
} from "lucide-react";
import { BarChart3, FileDown, RefreshCw, Users } from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ViolationTimelineDialog } from "@/components/violations/ViolationTimelineDialog";
import { ViolationsByEmployeeChart } from "@/components/ViolationsByEmployeeChart";
import { EmployeeViolationsRanking } from "@/components/EmployeeViolationsRanking";
import { EmptyState } from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { XlsxExportButton } from "@/components/exports/XlsxExportButton";
import { useViolationsPage, type ViolationStatus } from "@/hooks/useViolationsPage";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DataError } from "@/components/ui/DataState";
import { TrendIndicator } from "@/components/ui/TrendIndicators";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { StaleDataIndicator } from "@/components/ui/StaleDataIndicator";
import { DotIndicator } from "@/components/ui/StatusBadge";
import { useBulkActions } from "@/hooks/useBulkActions";
import { Checkbox } from "@/components/ui/checkbox";
import { useViolationsRealtime } from "@/hooks/useViolationsRealtime";
import { generateViolationsPdf } from "@/utils/violationsPdf";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useChartColors } from "@/hooks/useChartColors";
import { SEVERITY_CLASS, severityClass, severityLabel } from "@/lib/severity";
import { violationStatusLabel, violationTypeLabel } from "@/lib/violation-labels";

const severityColors: Record<string, string> = SEVERITY_CLASS;
const statusIcons: Record<string, React.ReactNode> = {
  open: <AlertTriangle className="text-destructive h-4 w-4" />,
  investigating: <Clock className="text-warning h-4 w-4" />,
  resolved: <CheckCircle className="text-success h-4 w-4" />,
  dismissed: <XCircle className="text-muted-foreground h-4 w-4" />,
};

export default function ViolationsPage() {
  const [chartsOpen, setChartsOpen] = useState(false);
  const {
    searchTerm,
    setSearchTerm,
    severityFilter,
    setSeverityFilter,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    isDetailsOpen,
    setIsDetailsOpen,
    isResolveOpen,
    setIsResolveOpen,
    selectedViolation,
    resolutionNotes,
    setResolutionNotes,
    violations,
    allViolations,
    stats,
    isLoading,
    isError,
    error,
    isFetching,
    isStale,
    lastUpdated,
    isResolving,
    isBulkResolving,
    handleBulkResolve,
    handleViewDetails,
    handleOpenResolve,
    handleResolve,
    VIOLATION_TYPES,
  } = useViolationsPage();

  const queryClient = useQueryClient();
  const atualizarLista = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["violations"] });
  }, [queryClient]);

  const {
    selectedIds: selectedViolationIds,
    selectedCount: selectedViolationsCount,
    hasSelection: hasViolationSelection,
    toggleSelection: toggleViolationSelection,
    toggleSelectAll: toggleSelectAllViolations,
    clearSelection: clearViolationSelection,
    isSelected: isViolationSelected,
    selectAll: areAllViolationsSelected,
  } = useBulkActions<{ id: string }>({ table: "security_violations" });

  const [bulkStatus, setBulkStatus] = useState<ViolationStatus>("resolved");
  const [isBulkResolveOpen, setIsBulkResolveOpen] = useState(false);
  const [bulkResolveNotes, setBulkResolveNotes] = useState("");

  useViolationsRealtime();

  const [timelineId, setTimelineId] = useState<string | null>(null);

  const colors = useChartColors();

  // Severity chart data
  const severityChartData = useMemo(
    () =>
      [
        { name: "Crítica", value: stats.bySeverity.critical, color: colors.destructive },
        { name: "Alta", value: stats.bySeverity.high, color: colors.warning },
        { name: "Média", value: stats.bySeverity.medium, color: colors.info },
        { name: "Baixa", value: stats.bySeverity.low, color: colors.primary },
      ].filter((d) => d.value > 0),
    [stats, colors]
  );

  // Status distribution
  const statusChartData = useMemo(
    () =>
      [
        { name: "Abertas", value: stats.open, color: colors.destructive },
        { name: "Investigando", value: stats.investigating, color: colors.warning },
        { name: "Resolvidas", value: stats.resolved, color: colors.success },
      ].filter((d) => d.value > 0),
    [stats, colors]
  );

  // Tendência dos últimos 7 dias — usa a lista COMPLETA (não filtrada)
  // para evitar métricas enganosas quando o usuário aplica filtros.
  const dailyTrend = useMemo(() => {
    const days: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days[format(d, "dd/MM")] = 0;
    }
    allViolations.forEach((v) => {
      const key = format(new Date(v.created_at), "dd/MM");
      if (key in days) days[key]++;
    });
    return Object.entries(days).map(([date, count]) => ({ date, count }));
  }, [allViolations]);

  // Variacao percentual dos ultimos 7 dias contra os 7 anteriores.
  // null quando nao ha base de comparacao - melhor nao mostrar do que mostrar +100% de nada.
  const variacaoSemanal = useMemo(() => {
    const limite = new Date();
    limite.setDate(limite.getDate() - 7);
    const ultimos = allViolations.filter((v) => new Date(v.created_at) >= limite).length;
    const anteriores = allViolations.length - ultimos;
    if (anteriores === 0) return null;
    return Math.round(((ultimos - anteriores) / anteriores) * 100);
  }, [allViolations]);

  if (isError) {
    return (
      <div className="p-6">
        <DataError
          title="Não foi possível carregar as violações"
          error={error}
          onRetry={() => void atualizarLista()}
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="min-h-full">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground mb-1 -ml-2 h-7 px-2"
              onClick={() => void atualizarLista()}
              disabled={isLoading}
            >
              <RefreshCw className={`mr-1 h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
              Atualizar
            </Button>
            <h1 className="text-2xl font-bold">Violações de Segurança</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie incidentes e violações de políticas
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <XlsxExportButton
              filename="violações"
              sheets={[
                {
                  name: "Violações",
                  rows: violations.map((v) => ({
                    Funcionário: v.employee_name,
                    Tipo: violationTypeLabel(v.violation_type),
                    Severidade: severityLabel(v.severity),
                    Status: violationStatusLabel(v.status),
                    Descrição: v.description || "",
                    Data: format(new Date(v.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR }),
                  })),
                },
              ]}
              disabled={violations.length === 0}
            />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" disabled={violations.length === 0}>
                  <FileDown className="mr-2 h-4 w-4" /> Exportar PDF
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    const typeLabels = Object.fromEntries(
                      VIOLATION_TYPES.map((t) => [t.value, t.label])
                    );
                    void generateViolationsPdf({
                      violations,
                      periodLabel: `${violations.length} violaç${violations.length === 1 ? "ão" : "ões"} • filtros ativos`,
                      filters: {
                        search: searchTerm,
                        severity: severityFilter,
                        status: statusFilter,
                        type: typeFilter,
                      },
                      typeLabels,
                    });
                  }}
                >
                  <FileDown className="mr-2 h-4 w-4" /> Lista completa
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    const typeLabels = Object.fromEntries(
                      VIOLATION_TYPES.map((t) => [t.value, t.label])
                    );
                    void generateViolationsPdf({
                      violations,
                      periodLabel: `${violations.length} violaç${violations.length === 1 ? "ão" : "ões"} • agrupado por funcionário`,
                      filters: {
                        search: searchTerm,
                        severity: severityFilter,
                        status: statusFilter,
                        type: typeFilter,
                      },
                      typeLabels,
                      groupByEmployee: true,
                    });
                  }}
                >
                  <Users className="mr-2 h-4 w-4" /> Agrupado por funcionário
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="px-3 py-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="text-destructive h-5 w-5" />
                <span className="text-muted-foreground text-sm">Total</span>
              </div>
              <p className="text-2xl leading-7 font-semibold tabular-nums">{stats.total}</p>
              <StaleDataIndicator
                isStale={isStale}
                isFetching={isFetching}
                lastUpdated={lastUpdated}
                className="mt-2"
              />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="px-3 py-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="text-warning h-5 w-5" />
                <span className="text-muted-foreground text-sm">Abertas</span>
              </div>
              <p className="text-2xl leading-7 font-semibold tabular-nums">{stats.open}</p>
              {variacaoSemanal !== null && (
                <TrendIndicator value={variacaoSemanal} invertColors size="sm" className="mt-2" />
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="px-3 py-2">
              <div className="flex items-center gap-2">
                <Clock className="text-info h-5 w-5" />
                <span className="text-muted-foreground text-sm">Investigando</span>
              </div>
              <p className="text-2xl leading-7 font-semibold tabular-nums">{stats.investigating}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="px-3 py-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="text-success h-5 w-5" />
                <span className="text-muted-foreground text-sm">Resolvidas</span>
              </div>
              <p className="text-2xl leading-7 font-semibold tabular-nums">{stats.resolved}</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <Collapsible open={chartsOpen} onOpenChange={setChartsOpen}>
          <div className="flex justify-end">
            <CollapsibleTrigger asChild>
              <Button variant="outline" size="sm" className="h-9">
                <BarChart3 className="mr-2 h-4 w-4" /> Gráficos
              </Button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent className="mt-3">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Tendência (7 dias)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={dailyTrend}
                        margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="violationGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={colors.destructive} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={colors.destructive} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                        <XAxis
                          dataKey="date"
                          tick={{ fill: colors.muted, fontSize: 11 }}
                          stroke={colors.border}
                        />
                        <YAxis
                          tick={{ fill: colors.muted, fontSize: 11 }}
                          stroke={colors.border}
                          allowDecimals={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="count"
                          name="Violações"
                          stroke={colors.destructive}
                          fill="url(#violationGrad)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Por Severidade</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={severityChartData}
                        margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: colors.muted, fontSize: 11 }}
                          stroke={colors.border}
                        />
                        <YAxis
                          tick={{ fill: colors.muted, fontSize: 11 }}
                          stroke={colors.border}
                          allowDecimals={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Bar dataKey="value" name="Violações" radius={[4, 4, 0, 0]}>
                          {severityChartData.map((d, i) => (
                            <Cell key={i} fill={d.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Por Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[150px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={35}
                          outerRadius={55}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {statusChartData.map((d, i) => (
                            <Cell key={i} fill={d.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
                    {statusChartData.map((d) => (
                      <div
                        key={d.name}
                        className="flex items-center gap-1.5 text-xs whitespace-nowrap"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: d.color }}
                        />
                        <span className="text-muted-foreground">{d.name}</span>
                        <span className="font-medium">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Por Funcionário</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[180px]">
                    <ViolationsByEmployeeChart violations={allViolations} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              placeholder="Buscar por funcionário ou descrição..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[150px]" aria-label="Filtrar por severidade">
              <SelectValue placeholder="Severidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="critical">Crítica</SelectItem>
              <SelectItem value="high">Alta</SelectItem>
              <SelectItem value="medium">Média</SelectItem>
              <SelectItem value="low">Baixa</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]" aria-label="Filtrar por situação">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="open">Aberta</SelectItem>
              <SelectItem value="investigating">Investigando</SelectItem>
              <SelectItem value="resolved">Resolvida</SelectItem>
              <SelectItem value="dismissed">Descartada</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]" aria-label="Filtrar por tipo">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {VIOLATION_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Violations List */}
        {violations.length === 0 ? (
          <Card>
            <CardContent className="py-0">
              <EmptyState
                icon={ShieldAlert}
                title="Nenhuma violação encontrada"
                description="Nenhuma violação de segurança registrada no período selecionado. Tudo sob controle!"
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-t-lg border-b px-4 py-2">
              <div className="flex items-center gap-3">
                <Checkbox
                  id="select-all-violations"
                  checked={areAllViolationsSelected}
                  onCheckedChange={() => toggleSelectAllViolations(violations.map((v) => v.id))}
                  aria-label="Selecionar todas as violações da lista"
                />
                <label htmlFor="select-all-violations" className="cursor-pointer text-sm">
                  {hasViolationSelection
                    ? `${selectedViolationsCount} selecionada(s)`
                    : "Selecionar todas"}
                </label>
              </div>
              {hasViolationSelection && (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={clearViolationSelection}>
                    Limpar
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setIsBulkResolveOpen(true)}
                    disabled={isBulkResolving}
                  >
                    {isBulkResolving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Resolver em lote
                  </Button>
                </div>
              )}
            </div>
            <div className="divide-y">
              {violations.map((violation) => (
                <div
                  key={violation.id}
                  className="hover:bg-muted/40 flex flex-col gap-3 px-4 py-2 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <Checkbox
                      checked={isViolationSelected(violation.id)}
                      onCheckedChange={() => toggleViolationSelection(violation.id)}
                      aria-label={`Selecionar violação de ${violation.employee_name}`}
                    />
                    {statusIcons[violation.status]}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/violations/${violation.id}`}
                          className="hover:text-primary font-medium underline-offset-4 hover:underline"
                        >
                          {violation.employee_name}
                        </Link>
                        {violation.status === "open" && (
                          <DotIndicator status="error" pulse size="sm" aria-hidden="true" />
                        )}
                        <Badge variant="outline" className={severityColors[violation.severity]}>
                          {severityLabel(violation.severity)}
                        </Badge>
                        <Badge variant="secondary">
                          {violationTypeLabel(violation.violation_type)}
                        </Badge>
                        <span className="text-muted-foreground ml-auto text-xs whitespace-nowrap">
                          {format(new Date(violation.created_at), "dd/MM/yyyy 'às' HH:mm", {
                            locale: ptBR,
                          })}
                        </span>
                      </div>
                      <p
                        className="text-muted-foreground mt-1 truncate text-sm"
                        title={violation.description || "Sem descrição"}
                      >
                        {violation.description || "Sem descrição"}
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {format(new Date(violation.created_at), "dd/MM/yyyy 'às' HH:mm", {
                          locale: ptBR,
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 justify-end gap-2 sm:ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Ver resumo da violação de ${violation.employee_name}`}
                      title="Ver resumo"
                      onClick={() => handleViewDetails(violation)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    {violation.status === "open" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenResolve(violation)}
                      >
                        Resolver
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Details Dialog */}
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Detalhes da Violação</DialogTitle>
            </DialogHeader>
            {selectedViolation && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-muted-foreground text-sm">Funcionário</dt>
                    <p className="font-medium">{selectedViolation.employee_name}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground text-sm">Severidade</span>
                    <Badge className={severityClass(selectedViolation.severity)}>
                      {severityLabel(selectedViolation.severity)}
                    </Badge>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-sm">Tipo</dt>
                    <p>
                      {
                        VIOLATION_TYPES.find((t) => t.value === selectedViolation.violation_type)
                          ?.label
                      }
                    </p>
                  </div>
                  <div>
                    <dt className="text-muted-foreground text-sm">Status</dt>
                    <div className="flex items-center gap-1">
                      {statusIcons[selectedViolation.status]}{" "}
                      <span>{violationStatusLabel(selectedViolation.status)}</span>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-muted-foreground text-sm">Data</dt>
                    <p>
                      {format(new Date(selectedViolation.created_at), "dd/MM/yyyy 'às' HH:mm:ss", {
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-muted-foreground text-sm">Descrição</dt>
                    <p>{selectedViolation.description || "Sem descrição"}</p>
                  </div>
                  {selectedViolation.resolution_notes && (
                    <div className="col-span-2 border-t pt-3">
                      <dt className="text-muted-foreground text-sm">Notas de resolução</dt>
                      <p className="text-sm">{selectedViolation.resolution_notes}</p>
                      {selectedViolation.resolved_at && (
                        <p className="text-muted-foreground mt-1 text-xs">
                          Resolvida em{" "}
                          {format(
                            new Date(selectedViolation.resolved_at),
                            "dd/MM/yyyy 'às' HH:mm",
                            {
                              locale: ptBR,
                            }
                          )}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setTimelineId(selectedViolation.id)}
                  >
                    Ver timeline detalhada
                  </Button>
                  {selectedViolation.status === "open" && (
                    <Button
                      className="flex-1"
                      onClick={() => {
                        setIsDetailsOpen(false);
                        handleOpenResolve(selectedViolation);
                      }}
                    >
                      Resolver Violação
                    </Button>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Resolve Dialog */}
        <Dialog open={isResolveOpen} onOpenChange={setIsResolveOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Resolver Violação</DialogTitle>
              {selectedViolation && (
                <DialogDescription>
                  {selectedViolation.employee_name} ·{" "}
                  {VIOLATION_TYPES.find((t) => t.value === selectedViolation.violation_type)
                    ?.label || selectedViolation.violation_type}{" "}
                  ·{" "}
                  {format(new Date(selectedViolation.created_at), "dd/MM/yyyy HH:mm", {
                    locale: ptBR,
                  })}
                </DialogDescription>
              )}
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium" htmlFor="resolution-notes">
                  Notas de Resolução
                </label>
                <RichTextEditor
                  id="resolution-notes"
                  placeholder="Descreva as ações tomadas..."
                  value={resolutionNotes}
                  onChange={setResolutionNotes}
                  minHeight={120}
                  maxHeight={280}
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button
                variant="ghost"
                onClick={() => setIsResolveOpen(false)}
                disabled={isResolving}
              >
                Cancelar
              </Button>
              <Button
                variant="outline"
                onClick={() => handleResolve("dismissed" as ViolationStatus)}
                disabled={isResolving}
              >
                Descartar
              </Button>
              <Button
                onClick={() => handleResolve("resolved" as ViolationStatus)}
                disabled={isResolving}
              >
                {isResolving ? "Salvando..." : "Marcar como Resolvida"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isBulkResolveOpen} onOpenChange={setIsBulkResolveOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Resolver {selectedViolationsCount} violação(ões) de uma vez</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium" htmlFor="bulk-resolve-status">
                  Resultado
                </label>
                <Select
                  value={bulkStatus}
                  onValueChange={(value) => setBulkStatus(value as ViolationStatus)}
                >
                  <SelectTrigger id="bulk-resolve-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="resolved">Resolvida</SelectItem>
                    <SelectItem value="dismissed">Descartada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium" htmlFor="bulk-resolve-notes">
                  Notas de Resolução
                </label>
                <Textarea
                  id="bulk-resolve-notes"
                  placeholder="Justificativa aplicada a todas as violações selecionadas..."
                  value={bulkResolveNotes}
                  onChange={(e) => setBulkResolveNotes(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setIsBulkResolveOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  handleBulkResolve(selectedViolationIds, bulkStatus, bulkResolveNotes);
                  clearViolationSelection();
                  setIsBulkResolveOpen(false);
                  setBulkResolveNotes("");
                }}
                disabled={isBulkResolving}
              >
                {isBulkResolving ? "Salvando..." : "Aplicar a todas"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <ViolationTimelineDialog
          violationId={timelineId}
          open={!!timelineId}
          onOpenChange={(o) => !o && setTimelineId(null)}
        />

        <EmployeeViolationsRanking />
      </div>
    </div>
  );
}

export { ViolationsPage };
