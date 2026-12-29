import { TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChartTooltipContent } from "@/components/charts/ChartTooltip";
import { Badge } from "@/components/ui/badge";
import { useTrendsAnalytics } from "@/hooks/useAnalytics";
import { useChartColors } from "@/hooks/useChartColors";
import { PageHeader } from "@/components/layout/PageHeader";

interface TrendInsight {
  id: string;
  title: string;
  value: number;
  trend?: "up" | "down";
  description?: string;
}

interface TrendPrediction {
  metric: string;
  current: number;
  predicted: number;
  change: number;
}

interface MonthlyTrendData {
  label: string;
  productivity: number;
  activeHours: number;
}

export default function AnalyticsTrendsPage() {
  const { data } = useTrendsAnalytics();
  const colors = useChartColors();

  return (
    <div className="space-y-6">
      <PageHeader title="Tendências" showBackButton={false} />

      <div className="grid gap-4 md:grid-cols-3">
        {data?.insights?.map((insight: TrendInsight) => (
          <Card key={insight.id}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                {insight.trend === "up" ? (
                  <TrendingUp className="text-success h-5 w-5" />
                ) : (
                  <TrendingDown className="text-destructive h-5 w-5" />
                )}
                <span className="font-medium">{insight.title}</span>
              </div>
              <p className="mt-2 text-2xl font-bold">{insight.value}</p>
              <p className="text-muted-foreground text-sm">{insight.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Evolução Mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer>
              <LineChart
                data={data?.monthlyData as MonthlyTrendData[] | undefined}
                margin={{ right: 32 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  stroke={colors.muted}
                  tick={{ fill: colors.muted, fontSize: 12 }}
                />
                <YAxis
                  stroke={colors.muted}
                  tick={{ fill: colors.muted, fontSize: 12 }}
                  width={56}
                />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="productivity"
                  stroke="hsl(var(--primary))"
                  name="Produtividade"
                />
                <Line
                  type="monotone"
                  dataKey="activeHours"
                  stroke="hsl(var(--accent))"
                  name="Horas Ativas"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Previsões</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {data?.predictions?.map((pred: TrendPrediction) => (
            <div
              key={pred.metric}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div>
                <p className="font-medium">{pred.metric}</p>
                <p className="text-muted-foreground text-sm">Baseado nos últimos 30 dias</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">{pred.current}</span>
                <ArrowRight className="h-4 w-4" />
                <span className="text-lg font-bold">{pred.predicted}</span>
                <Badge variant={pred.change > 0 ? "default" : "secondary"}>
                  {pred.change > 0 ? "+" : ""}
                  {pred.change}%
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
