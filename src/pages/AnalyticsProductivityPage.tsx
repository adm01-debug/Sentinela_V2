import { useState, useMemo } from "react";
import { TrendingUp, TrendingDown, Minus, Loader2, X, FileDown } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { useProductivityAnalytics } from "@/hooks/useAnalytics";
import { useCompanyAppUsage } from "@/hooks/useCompanyAppUsage";
import { useEmployees, type EmployeeWithDetails } from "@/hooks/useEmployees";
import { AppCategoryManager } from "@/components/productivity/AppCategoryManager";
import { ProductivityCategoryDonut } from "@/components/productivity/ProductivityCategoryDonut";
import { ProductivityScoreCard } from "@/components/productivity/ProductivityScoreCard";
import { WeeklyRankingCard } from "@/components/productivity/WeeklyRankingCard";
import { WeeklyTrendCard } from "@/components/productivity/WeeklyTrendCard";
import { WeeklyInsightsCard } from "@/components/productivity/WeeklyInsightsCard";
import { useWeeklyProductivityRanking } from "@/hooks/useWeeklyProductivityRanking";
import { ProductivityComparison } from "@/components/analytics/ProductivityComparison";
import { generateAnalyticsPdf } from "@/utils/analyticsPdf";
import { SavedFiltersBar } from "@/components/SavedFiltersBar";

const QUICK_PRESETS: Array<{ label: string; days: string }> = [
  { label: "Hoje", days: "1" },
  { label: "Semana", days: "7" },
  { label: "Mês", days: "30" },
  { label: "Trimestre", days: "90" },
];

interface PerformerItem {
  id: string;
  name: string;
  score: number;
  avatar?: string;
  productivity?: number;
}

interface DepartmentItem {
  label: string;
  value: number;
  name?: string;
  employeeCount?: number;
  trend?: number;
  productivity?: number;
}

interface MetricItem {
  label: string;
  value: number | string;
}

export default function AnalyticsProductivityPage() {
  const { data } = useProductivityAnalytics();
  const [days, setDays] = useState<string>("7");
  const [employeeName, setEmployeeName] = useState<string>("all");
  const [device, setDevice] = useState<string>("");

  const { data: employeesData } = useEmployees();
  // `employeesData ?? []` cria um array novo a cada render e invalidava o
  // useMemo abaixo sempre (aviso react-hooks/exhaustive-deps): a dependencia
  // passa a ser o dado da query, nao a expressao.
  const employeeOptions = useMemo(
    () =>
      ((employeesData ?? []) as EmployeeWithDetails[])
        .map((e) => e.full_name ?? e.name)
        .filter((n): n is string => !!n)
        .sort((a, b) => a.localeCompare(b, "pt-BR")),
    [employeesData]
  );

  const { data: appUsage, isLoading: isLoadingUsage } = useCompanyAppUsage(Number(days), {
    employeeName: employeeName === "all" ? undefined : employeeName,
    device: device.trim() || undefined,
  });
  const { data: ranking } = useWeeklyProductivityRanking(Math.max(1, Number(days) || 7));

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="text-success h-4 w-4" />;
    if (trend < 0) return <TrendingDown className="text-destructive h-4 w-4" />;
    return <Minus className="text-muted-foreground h-4 w-4" />;
  };

  const topPerformers = (data?.topPerformers || []) as PerformerItem[];
  const byDepartment = (data?.byDepartment || []) as DepartmentItem[];
  const metrics = (data?.metrics || []) as MetricItem[];

  const usage = appUsage?.usage ?? [];
  const idleSeconds = appUsage?.idleSeconds ?? 0;

  const hasFilters = employeeName !== "all" || device.trim() !== "" || days !== "7";
  const clearFilters = () => {
    setEmployeeName("all");
    setDevice("");
    setDays("7");
  };

  const currentFilters = useMemo(
    () => ({ days, employeeName, device }),
    [days, employeeName, device]
  );

  const handleApplySavedFilter = (f: Record<string, unknown>) => {
    if (typeof f.days === "string") setDays(f.days);
    if (typeof f.employeeName === "string") setEmployeeName(f.employeeName);
    if (typeof f.device === "string") setDevice(f.device);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Análise de Produtividade" showBackButton={false} />

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Visão geral</TabsTrigger>
          <TabsTrigger value="categories">Categorização</TabsTrigger>
          <TabsTrigger value="comparison">Comparativo</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="bg-card flex flex-wrap items-center gap-2 rounded-lg border p-3">
            <span className="text-muted-foreground text-xs font-medium">Períodos rápidos:</span>
            {QUICK_PRESETS.map((p) => (
              <Button
                key={p.days}
                size="sm"
                className="h-9"
                variant={days === p.days ? "default" : "outline"}
                onClick={() => setDays(p.days)}
              >
                {p.label}
              </Button>
            ))}
            <div className="bg-border mx-1 h-6 w-px" />
            <Label htmlFor="prod-employee" className="sr-only">
              Funcionário
            </Label>
            <Select value={employeeName} onValueChange={setEmployeeName}>
              <SelectTrigger id="prod-employee" className="h-9 w-48" aria-label="Funcionário">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os funcionários</SelectItem>
                {employeeOptions.map((n) => (
                  <SelectItem key={n} value={n}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Label htmlFor="prod-device" className="sr-only">
              Dispositivo
            </Label>
            <Input
              id="prod-device"
              placeholder="Dispositivo"
              aria-label="Dispositivo"
              value={device}
              onChange={(e) => setDevice(e.target.value)}
              className="h-9 w-40"
            />
            <SavedFiltersBar
              module="analytics-productivity"
              currentFilters={currentFilters}
              onApplyFilter={handleApplySavedFilter}
            />
            {hasFilters && (
              <Button variant="ghost" size="sm" className="h-9" onClick={clearFilters}>
                <X className="mr-1 h-3.5 w-3.5" /> Limpar
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              className="ml-auto h-9"
              onClick={() => {
                const produtivo = usage
                  .filter((u) => (u.app ?? "").toLowerCase().length > 0)
                  .reduce((acc, u) => acc + (u.duration ?? 0), 0);
                generateAnalyticsPdf({
                  periodLabel:
                    QUICK_PRESETS.find((o) => o.days === days)?.label ?? `Últimos ${days} dias`,
                  filters: {
                    employee: employeeName === "all" ? undefined : employeeName,
                    device: device.trim() || undefined,
                  },
                  score: {
                    productiveSeconds: produtivo,
                    neutralSeconds: idleSeconds,
                    unproductiveSeconds: 0,
                    idleSeconds,
                  },
                  topApps: usage.slice(0, 15).map((u) => ({ name: u.app, seconds: u.duration })),
                  ranking: ranking?.entries ?? [],
                  teamAverageScore: ranking?.teamAverageScore ?? 0,
                });
                toast.success("Relatório PDF gerado com sucesso");
              }}
              disabled={isLoadingUsage}
            >
              <FileDown className="mr-2 h-4 w-4" /> Exportar PDF
            </Button>
          </div>

          {isLoadingUsage ? (
            <div className="flex justify-center py-8">
              <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <WeeklyTrendCard days={Math.max(1, Number(days) || 7)} />
              <ProductivityScoreCard usage={usage} idleSeconds={idleSeconds} />
            </div>
          )}

          {!isLoadingUsage && (
            <ProductivityCategoryDonut usage={usage} height={usage.length ? 280 : 120} />
          )}

          <WeeklyRankingCard days={Math.max(1, Number(days) || 7)} />

          <WeeklyInsightsCard days={Math.max(1, Number(days) || 7)} />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Top Produtivos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {topPerformers.map((user, i) => (
                  <div key={user.id || i} className="flex items-center gap-4">
                    <span className="text-muted-foreground w-6 text-lg font-bold tabular-nums">
                      #{i + 1}
                    </span>
                    <Avatar>
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{user.name}</p>
                      <Progress value={user.productivity || user.score} className="mt-1 h-2" />
                    </div>
                    <span className="font-bold tabular-nums">
                      {user.productivity || user.score}%
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Por Departamento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {byDepartment.map((dept, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <p className="font-medium">{dept.name || dept.label}</p>
                      <p className="text-muted-foreground text-sm">
                        {dept.employeeCount || 0} funcionários
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(dept.trend || 0)}
                      <span className="text-lg font-bold tabular-nums">
                        {dept.productivity || dept.value}%
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Métricas de Produtividade</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {metrics.map((m, i) => (
                <div key={i} className="rounded-lg border p-4 text-center">
                  <p className="text-2xl font-semibold tabular-nums">{m.value}</p>
                  <p className="text-muted-foreground">{m.label}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison">
          <ProductivityComparison days={Math.max(1, Number(days) || 7)} />
        </TabsContent>

        <TabsContent value="categories">
          <AppCategoryManager />
        </TabsContent>
      </Tabs>
    </div>
  );
}
