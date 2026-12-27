import { memo } from "react";
import { Activity, Clock, Users, AlertCircle } from "lucide-react";
import type { Period } from "./dashboardData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BaseAreaChart, BaseBarChart, BaseDonutChart } from "@/components/charts";

interface ChartColors {
  primary: string;
  accent: string;
  success: string;
  info: string;
  warning: string;
  destructive: string;
  muted: string;
  border: string;
}

export interface ChartPoint {
  label: string;
  value: number;
}

interface DashboardChartsRowProps {
  colors: ChartColors;
  period: Period;
  activity: ChartPoint[];
  productivity: ChartPoint[];
  isLoading?: boolean;
  isError?: boolean;
}

/**
 * Janela real dos graficos. `productivity_logs.recorded_date` e `date`, nao
 * timestamp: a granularidade mais fina do banco e diaria, entao "Dia" mostra os
 * ultimos 7 dias e o titulo diz isso — nenhum ponto inventado.
 */
const windowLabel = (period: Period) => (period === "month" ? "ultimos 30 dias" : "ultimos 7 dias");

const ChartShell = ({
  title,
  icon,
  children,
  className,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className: string;
}) => (
  <Card className={`${className} card-hover`}>
    <CardHeader className="pb-2">
      <CardTitle className="flex items-center gap-2 text-base font-semibold">
        {icon}
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="h-[200px] sm:h-[240px] lg:h-[280px]">{children}</div>
    </CardContent>
  </Card>
);

const ChartError = () => (
  <div className="text-muted-foreground flex h-full flex-col items-center justify-center gap-2 text-center text-sm">
    <AlertCircle className="text-destructive h-5 w-5" aria-hidden="true" />
    <span>Nao foi possivel carregar os dados de produtividade.</span>
  </div>
);

export const DashboardChartsRow = memo(
  ({ colors, period, activity, productivity, isLoading, isError }: DashboardChartsRowProps) => (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-7">
      <ChartShell
        className="lg:col-span-4"
        title={`Atividade por dia (${windowLabel(period)})`}
        icon={<Activity className="text-primary h-4 w-4" aria-hidden="true" />}
      >
        {isError ? (
          <ChartError />
        ) : isLoading ? (
          <Skeleton className="h-full w-full" />
        ) : (
          <BaseAreaChart
            data={activity}
            series={[{ dataKey: "value", label: "Minutos ativos", color: colors.primary }]}
            xAxisKey="label"
            height={280}
            valueFormatter={(v) => `${v} min`}
            emptyTitle="Sem atividade registrada"
            emptyDescription="Nenhum registro em productivity_logs na janela selecionada."
          />
        )}
      </ChartShell>

      <ChartShell
        className="lg:col-span-3"
        title={`Produtividade por dia (${windowLabel(period)})`}
        icon={<Clock className="text-warning h-4 w-4" aria-hidden="true" />}
      >
        {isError ? (
          <ChartError />
        ) : isLoading ? (
          <Skeleton className="h-full w-full" />
        ) : (
          <BaseBarChart
            data={productivity}
            series={[{ dataKey: "value", label: "Produtividade", color: colors.accent }]}
            xAxisKey="label"
            height={280}
            valueFormatter={(v) => `${v}%`}
            emptyTitle="Sem produtividade registrada"
            emptyDescription="Nenhum registro em productivity_logs na janela selecionada."
          />
        )}
      </ChartShell>
    </div>
  )
);

DashboardChartsRow.displayName = "DashboardChartsRow";

interface DepartmentPieChartProps {
  departmentData: { name: string; value: number; color: string }[];
  isLoading?: boolean;
  isError?: boolean;
}

export const DepartmentPieChart = memo(
  ({ departmentData, isLoading, isError }: DepartmentPieChartProps) => {
    const total = departmentData.reduce((sum, d) => sum + d.value, 0);

    return (
      <Card className="card-hover lg:col-span-3">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Users className="text-info h-4 w-4" aria-hidden="true" />
            Por Departamento
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isError ? (
            <div className="text-muted-foreground flex h-[120px] flex-col items-center justify-center gap-2 text-center text-sm sm:h-[150px]">
              <AlertCircle className="text-destructive h-5 w-5" aria-hidden="true" />
              <span>Nao foi possivel carregar os departamentos.</span>
            </div>
          ) : isLoading ? (
            <Skeleton className="h-[120px] w-full sm:h-[150px]" />
          ) : departmentData.length === 0 ? (
            <div className="text-muted-foreground flex h-[120px] items-center justify-center text-center text-sm sm:h-[150px]">
              Nenhum funcionario ativo cadastrado.
            </div>
          ) : (
            <>
              <div className="relative h-[120px] sm:h-[150px]">
                <BaseDonutChart
                  data={departmentData}
                  height={150}
                  innerRadius={40}
                  outerRadius={65}
                  colors={departmentData.map((d) => d.color)}
                  showLabel={false}
                />
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold">{total}</span>
                  <span className="text-muted-foreground text-[10px] uppercase">total</span>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {departmentData.map((dept) => (
                  <div key={dept.name} className="flex items-center gap-1.5 text-xs">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: dept.color }}
                    />
                    <span className="text-muted-foreground truncate">{dept.name}</span>
                    <span className="text-card-foreground ml-auto font-medium">{dept.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  }
);

DepartmentPieChart.displayName = "DepartmentPieChart";
