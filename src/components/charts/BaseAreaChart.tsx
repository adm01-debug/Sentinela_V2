import {
  AreaChart,
  Area,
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

export interface AreaSeriesConfig {
  dataKey: string;
  label: string;
  color?: string;
  fillOpacity?: number;
  strokeWidth?: number;
  dashed?: boolean;
}

interface BaseAreaChartProps {
  data: unknown[];
  series: AreaSeriesConfig[];
  xAxisKey?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  valueFormatter?: (value: number | string) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  stacked?: boolean;
}

export function BaseAreaChart({
  data,
  series,
  xAxisKey = "date",
  height = 300,
  showGrid = true,
  showLegend = false,
  valueFormatter,
  emptyTitle,
  emptyDescription,
  stacked = false,
}: BaseAreaChartProps) {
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
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <defs>
          {series.map((s, i) => {
            const color = s.color || chartColors.series[i % chartColors.series.length];
            return (
              <linearGradient
                key={`gradient-${s.dataKey}`}
                id={`color-${s.dataKey}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            );
          })}
        </defs>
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
          <Area
            key={s.dataKey}
            type="monotone"
            dataKey={s.dataKey}
            name={s.label}
            stroke={s.color || chartColors.series[i % chartColors.series.length]}
            fill={`url(#color-${s.dataKey})`}
            strokeWidth={s.strokeWidth ?? 2}
            strokeDasharray={s.dashed ? "5 5" : undefined}
            stackId={stacked ? "1" : undefined}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
