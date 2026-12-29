import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { Target } from "lucide-react";
import { ChartTooltipContent } from "./ChartTooltip";
import { ChartEmptyState } from "./ChartEmptyState";
import { useChartColors } from "@/hooks/useChartColors";

export interface ScatterSeriesConfig {
  dataKey: string;
  name: string;
  color?: string;
}

interface BaseScatterChartProps {
  data: Array<Record<string, unknown>>;
  series: ScatterSeriesConfig[];
  xAxisKey?: string;
  yAxisKey?: string;
  zAxisKey?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  valueFormatter?: (value: number | string) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function BaseScatterChart({
  data,
  series,
  xAxisKey = "x",
  yAxisKey = "y",
  zAxisKey,
  height = 300,
  showGrid = true,
  showLegend = true,
  valueFormatter,
  emptyTitle,
  emptyDescription,
}: BaseScatterChartProps) {
  const chartColors = useChartColors();

  if (!data.length) {
    return (
      <ChartEmptyState
        icon={Target}
        title={emptyTitle}
        description={emptyDescription}
        height={height}
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={chartColors.border} />}
        <XAxis
          type="number"
          dataKey={xAxisKey}
          name={xAxisKey}
          stroke={chartColors.muted}
          tick={{ fill: chartColors.muted, fontSize: 12 }}
        />
        <YAxis
          type="number"
          dataKey={yAxisKey}
          name={yAxisKey}
          stroke={chartColors.muted}
          tick={{ fill: chartColors.muted, fontSize: 12 }}
        />
        {zAxisKey && <ZAxis type="number" dataKey={zAxisKey} range={[60, 400]} name={zAxisKey} />}
        <Tooltip content={<ChartTooltipContent valueFormatter={valueFormatter} />} />
        {showLegend && <Legend wrapperStyle={{ paddingTop: 16 }} />}
        {series.map((s, i) => (
          <Scatter
            key={s.dataKey}
            name={s.name}
            data={data.filter((item) => item.category === s.dataKey || !item.category)}
            fill={s.color || chartColors.series[i % chartColors.series.length]}
          />
        ))}
      </ScatterChart>
    </ResponsiveContainer>
  );
}
