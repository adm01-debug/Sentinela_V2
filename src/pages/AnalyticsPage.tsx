import { useState } from "react";
import { BarChart3, Clock, TrendingUp, Users } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/Skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BaseAreaChart, BaseBarChart, BaseLineChart } from "@/components/charts";
import { ChartWrapper } from "@/components/dashboard/chart/ChartWrapper";
import type { ChartType } from "@/components/dashboard/chart/ChartTypeSwitcher";
import { ChartControls } from "@/components/dashboard/chart/ChartControls";
import { useAnalytics } from "@/hooks/useAnalytics";
import { getErrorMessage } from "@/utils/error";

const PERIOD_LABEL: Record<string, string> = {
  "7d": "Últimos 7 dias",
  "30d": "Últimos 30 dias",
  "90d": "Últimos 90 dias",
};

const CHART_SERIES_LABEL = "Produtividade";

/**
 * Exporta a serie do grafico em CSV. O `ChartControls` pede tres formatos
 * (png/svg/pdf), mas nenhum deles tem implementacao no projeto; CSV e o unico
 * que entrega o dado bruto sem dependencia nova.
 */
function exportCsv(rows: Array<{ date: string; productivity: number }>, label: string) {
  const linhas = ["Data,Produtividade (%)", ...rows.map((r) => `${r.date},${r.productivity}`)];
  const blob = new Blob([linhas.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `analytics-produtividade-${label}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("7d");
  const [chartType, setChartType] = useState<ChartType>("area");
  const { data, isLoading, isError, error, refetch } = useAnalytics({ period });
  const chartData = data?.chartData || [];
  const indicador = (valor: string | number | null | undefined, sufixo = "") =>
    isLoading ? (
      <Skeleton className="mt-2 h-8 w-20" />
    ) : isError || valor === null || valor === undefined || valor === "" ? (
      "—"
    ) : (
      `${valor}${sufixo}`
    );
  const seriesLabel = PERIOD_LABEL[period] ?? period;

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Analytics"
          showBackButton={false}
          actions={
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Últimos 7 dias</SelectItem>
                <SelectItem value="30d">Últimos 30 dias</SelectItem>
                <SelectItem value="90d">Últimos 90 dias</SelectItem>
              </SelectContent>
            </Select>
          }
        />

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <Card>
            <CardContent className="p-3 pt-4 md:p-6 md:pt-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="text-success h-4 w-4" />
                <span className="text-muted-foreground text-sm">Produtividade</span>
              </div>
              <p className="mt-2 truncate text-2xl font-bold">
                {indicador(data?.productivity, "%")}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 pt-4 md:p-6 md:pt-6">
              <div className="flex items-center gap-2">
                <Clock className="text-info h-4 w-4" />
                <span className="text-muted-foreground text-sm">Horas Ativas</span>
              </div>
              <p className="mt-2 truncate text-2xl font-bold">
                {indicador(data?.activeHours, "h")}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 pt-4 md:p-6 md:pt-6">
              <div className="flex items-center gap-2">
                <Users className="text-accent-foreground h-4 w-4" />
                <span className="text-muted-foreground text-sm">Usuários Ativos</span>
              </div>
              <p className="mt-2 truncate text-2xl font-bold">{indicador(data?.activeUsers)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 pt-4 md:p-6 md:pt-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="text-warning h-4 w-4" />
                <span className="text-muted-foreground text-sm">Apps Usados</span>
              </div>
              <p className="mt-2 truncate text-2xl font-bold">{indicador(data?.appsUsed)}</p>
            </CardContent>
          </Card>
        </div>
        <ChartWrapper
          title="Produtividade ao longo do tempo"
          subtitle={seriesLabel}
          loading={isLoading}
          error={isError ? getErrorMessage(error) : undefined}
          onRetry={() => refetch()}
          chartType={chartType}
          availableChartTypes={["area", "bar", "line"]}
          onChartTypeChange={setChartType}
          controls={<ChartControls onExport={() => exportCsv(chartData, period)} />}
          legend={[{ id: "productivity", label: CHART_SERIES_LABEL, color: "hsl(243, 75%, 59%)" }]}
        >
          <div className="h-80">
            {chartType === "area" && (
              <BaseAreaChart
                data={chartData}
                series={[{ dataKey: "productivity", label: CHART_SERIES_LABEL }]}
                xAxisKey="date"
                height={320}
              />
            )}
            {chartType === "bar" && (
              <BaseBarChart
                data={chartData}
                series={[{ dataKey: "productivity", label: CHART_SERIES_LABEL }]}
                xAxisKey="date"
                height={320}
              />
            )}
            {chartType === "line" && (
              <BaseLineChart
                data={chartData}
                series={[{ dataKey: "productivity", label: CHART_SERIES_LABEL }]}
                xAxisKey="date"
                height={320}
              />
            )}
          </div>
        </ChartWrapper>
      </div>
    </PageTransition>
  );
}
