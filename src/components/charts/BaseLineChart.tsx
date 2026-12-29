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
import { TrendingUp } from "lucide-react";
import { ChartTooltipContent } from "./ChartTooltip";
import { ChartEmptyState } from "./ChartEmptyState";
import { useChartColors } from "@/hooks/useChartColors";

export interface LineSeriesConfig {
  dataKey: string;
  label: string;
  color?: string;
  strokeWidth?: number;
  dot?: boolean;
  dashed?: boolean;
}

interface BaseLineChartProps {
  data: unknown[];
  series: LineSeriesConfig[];
  xAxisKey?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  valueFormatter?: (value: number | string) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function BaseLineChart({
  data,
  series,
  xAxisKey = "date",
  height = 300,
  showGrid = true,
  showLegend = false,
  valueFormatter,
  emptyTitle,
  emptyDescription,
}: BaseLineChartProps) {
  const chartColors = useChartColors();

  if (!data.length) {
    return (
      <ChartEmptyState
        icon={TrendingUp}
        title={emptyTitle}
        description={emptyDescription}
        height={height}
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={chartColors.border} />}
        <XAxis
          dataKey={xAxisKey}
          stroke={chartColors.muted}
          tick={{ fill: chartColors.muted, fontSize: 12 }}
        />
        <YAxis
          stroke={chartColors.muted}
          tick={{ fill: chartColors.muted, fontSize: 12 }}
          allowDecimals={false}
        />
        <Tooltip content={<ChartTooltipContent valueFormatter={valueFormatter} />} />
        {showLegend && <Legend wrapperStyle={{ paddingTop: 16 }} />}
        {series.map((s, i) => (
          <Line
            key={s.dataKey}
            type="monotone"
            dataKey={s.dataKey}
            name={s.label}
            stroke={s.color || chartColors.series[i % chartColors.series.length]}
            strokeWidth={s.strokeWidth ?? 2}
            dot={s.dot ?? false}
            strokeDasharray={s.dashed ? "5 5" : undefined}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
