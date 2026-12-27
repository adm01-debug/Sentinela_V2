import { memo } from 'react';
import { Activity, Clock, Users, AlertCircle } from 'lucide-react';
import type { Period } from './dashboardData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BaseAreaChart, BaseBarChart, BaseDonutChart } from '@/components/charts';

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
const windowLabel = (period: Period) => (period === 'month' ? 'ultimos 30 dias' : 'ultimos 7 dias');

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
      <CardTitle className="text-base font-semibold flex items-center gap-2">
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
  <div className="h-full flex flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
    <AlertCircle className="h-5 w-5 text-destructive" aria-hidden="true" />
    <span>Nao foi possivel carregar os dados de produtividade.</span>
  </div>
);

export const DashboardChartsRow = memo(
  ({ colors, period, activity, productivity, isLoading, isError }: DashboardChartsRowProps) => (
    <div className="grid gap-4 grid-cols-1 lg:grid-cols-7">
      <ChartShell
        className="lg:col-span-4"
        title={`Atividade por dia (${windowLabel(period)})`}
        icon={<Activity className="h-4 w-4 text-primary" aria-hidden="true" />}
      >
        {isError ? (
          <ChartError />
        ) : isLoading ? (
          <Skeleton className="h-full w-full" />
        ) : (
          <BaseAreaChart
            data={activity}
            series={[{ dataKey: 'value', label: 'Minutos ativos', color: colors.primary }]}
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
        icon={<Clock className="h-4 w-4 text-warning" aria-hidden="true" />}
      >
        {isError ? (
          <ChartError />
        ) : isLoading ? (
          <Skeleton className="h-full w-full" />
        ) : (
          <BaseBarChart
            data={productivity}
            series={[{ dataKey: 'value', label: 'Produtividade', color: colors.accent }]}
            xAxisKey="label"
            height={280}
            valueFormatter={(v) => `${v}%`}
            emptyTitle="Sem produtividade registrada"
            emptyDescription="Nenhum registro em productivity_logs na janela selecionada."
          />
        )}
      </ChartShell>
    </div>
  ),
);

DashboardChartsRow.displayName = 'DashboardChartsRow';

interface DepartmentPieChartProps {
  departmentData: { name: string; value: number; color: string }[];
  isLoading?: boolean;
  isError?: boolean;
}

export const DepartmentPieChart = memo(({ departmentData, isLoading, isError }: DepartmentPieChartProps) => {
  const total = departmentData.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card className="lg:col-span-3 card-hover">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Users className="h-4 w-4 text-info" aria-hidden="true" />
          Por Departamento
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isError ? (
          <div className="h-[120px] sm:h-[150px] flex flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <AlertCircle className="h-5 w-5 text-destructive" aria-hidden="true" />
            <span>Nao foi possivel carregar os departamentos.</span>
          </div>
        ) : isLoading ? (
          <Skeleton className="h-[120px] sm:h-[150px] w-full" />
        ) : departmentData.length === 0 ? (
          <div className="h-[120px] sm:h-[150px] flex items-center justify-center text-center text-sm text-muted-foreground">
            Nenhum funcionario ativo cadastrado.
          </div>
        ) : (
          <>
            <div className="h-[120px] sm:h-[150px] relative">
              <BaseDonutChart
                data={departmentData}
                height={150}
                innerRadius={40}
                outerRadius={65}
                colors={departmentData.map((d) => d.color)}
                showLabel={false}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold">{total}</span>
                <span className="text-[10px] text-muted-foreground uppercase">total</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-2">
              {departmentData.map((dept) => (
                <div key={dept.name} className="flex items-center gap-1.5 text-xs">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: dept.color }} />
                  <span className="text-muted-foreground truncate">{dept.name}</span>
                  <span className="font-medium text-card-foreground ml-auto">{dept.value}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
});

DepartmentPieChart.displayName = 'DepartmentPieChart';
