import { PageTransition } from '@/components/PageTransition';
import { PageHeader } from '@/components/layout/PageHeader';
import { useState } from 'react';
import { Bar, BarChart3, Clock, LineChart, TrendingUp, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BaseAreaChart, BaseBarChart, BaseLineChart } from '@/components/charts';
import { ChartWrapper } from '@/components/dashboard/chart/ChartWrapper';
import type { ChartType } from '@/components/dashboard/chart/ChartTypeSwitcher';
import { ChartControls } from '@/components/dashboard/chart/ChartControls';
import { useAnalytics } from '@/hooks/useAnalytics';
import { getErrorMessage } from '@/utils/error';

const PERIOD_LABEL: Record<string, string> = {
  '7d': 'Últimos 7 dias',
  '30d': 'Últimos 30 dias',
  '90d': 'Últimos 90 dias',
};

const CHART_SERIES_LABEL = 'Produtividade';

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('7d');
  const [chartType, setChartType] = useState<ChartType>('area');
  const [hiddenSeries, setHiddenSeries] = useState<string[]>([]);
  const { data, isLoading, isError, error, refetch } = useAnalytics({ period });
  const chartData = data?.chartData || [];
  const seriesLabel = PERIOD_LABEL[period] ?? period;

  return (<PageTransition>
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        showBackButton={false}
        actions={
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[150px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Últimos 7 dias</SelectItem>
              <SelectItem value="30d">Últimos 30 dias</SelectItem>
              <SelectItem value="90d">Últimos 90 dias</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardContent className="pt-6"><div className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-success" /><span className="text-sm text-muted-foreground">Produtividade</span></div><p className="text-2xl font-bold mt-2">{data?.productivity || 0}%</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-2"><Clock className="h-4 w-4 text-info" /><span className="text-sm text-muted-foreground">Horas Ativas</span></div><p className="text-2xl font-bold mt-2">{data?.activeHours || 0}h</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-2"><Users className="h-4 w-4 text-accent-foreground" /><span className="text-sm text-muted-foreground">Usuários Ativos</span></div><p className="text-2xl font-bold mt-2">{data?.activeUsers || 0}</p></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-warning" /><span className="text-sm text-muted-foreground">Apps Usados</span></div><p className="text-2xl font-bold mt-2">{data?.appsUsed || 0}</p></CardContent></Card>
      </div>
      <ChartWrapper
        title="Produtividade ao longo do tempo"
        subtitle={seriesLabel}
        loading={isLoading}
        error={isError ? getErrorMessage(error) : undefined}
        onRetry={() => refetch()}
        chartType={chartType}
        availableChartTypes={['area', 'bar', 'line']}
        onChartTypeChange={setChartType}
        controls={<ChartControls onExport={() => exportCsv(chartData)} />}
        legend={[{ id: 'productivity', label: CHART_SERIES_LABEL }]}
      >
        <div className="h-80">
          {chartType === 'area' && (
            <BaseAreaChart
              data={chartData}
              series={[{ dataKey: 'productivity', label: CHART_SERIES_LABEL }]}
              xAxisKey="date"
              height={320}
            />
          )}
          {chartType === 'bar' && (
            <BaseBarChart
              data={chartData}
              series={[{ dataKey: 'productivity', label: CHART_SERIES_LABEL }]}
              xAxisKey="date"
              height={320}
            />
          )}
          {chartType === 'line' && (
            <BaseLineChart
              data={chartData}
              series={[{ dataKey: 'productivity', label: CHART_SERIES_LABEL }]}
              xAxisKey="date"
              height={320}
            />
          )}
        </div>
      </ChartWrapper>
    </div>
  </PageTransition>);
}
