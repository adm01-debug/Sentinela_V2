import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChartTooltipContent } from "@/components/charts/ChartTooltip";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useApplicationAnalytics } from "@/hooks/useAnalytics";
import { useChartColors } from "@/hooks/useChartColors";
import { PageHeader } from "@/components/layout/PageHeader";

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--secondary))",
  "hsl(var(--accent))",
  "hsl(var(--muted-foreground))",
  "hsl(var(--destructive))",
];

interface PieLabelRenderProps {
  category?: string;
  percent?: number;
}

interface AppCategory {
  category: string;
  count: number;
  duration: number;
}

export default function AnalyticsApplicationsPage() {
  const { data } = useApplicationAnalytics();
  const colors = useChartColors();

  return (
    <div className="space-y-6">
      <PageHeader title="Uso de Aplicações" showBackButton={false} />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Distribuição por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={data?.byCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    dataKey="count"
                    nameKey="category"
                    label={({ category, percent }: PieLabelRenderProps) =>
                      `${category ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                  >
                    {data?.byCategory?.map((_: AppCategory, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Aplicações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data?.topApps?.map((app: AppCategory, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">{app.category}</span>
                  <Badge variant="default">{app.count}</Badge>
                </div>
                <Progress value={Math.min(Math.max(app.duration, 0), 100)} />
                <p className="text-muted-foreground text-sm">
                  {app.duration}h ({app.count})
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Uso por Hora do Dia</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={data?.byHour}>
                <XAxis
                  dataKey="label"
                  stroke={colors.muted}
                  tick={{ fill: colors.muted, fontSize: 12 }}
                />
                <YAxis stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 12 }} />
                <Tooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(l) => `Hora: ${String(l).padStart(2, "0")}h`}
                      valueFormatter={(v) => `${Math.round(v)} min`}
                    />
                  }
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" name="Uso" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
