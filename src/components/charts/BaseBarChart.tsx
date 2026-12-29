import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { ChartTooltipContent } from "./ChartTooltip";
import { ChartEmptyState } from "./ChartEmptyState";
import { useChartColors } from "@/hooks/useChartColors";

export interface BarSeriesConfig {
  dataKey: string;
  label: string;
  color?: string;
  radius?: [number, number, number, number];
  stack?: string;
}

interface BaseBarChartProps {
  data: unknown[];
  series: BarSeriesConfig[];
  xAxisKey?: string;
  height?: number;
  layout?: "horizontal" | "vertical";
  showGrid?: boolean;
  showLegend?: boolean;
  colorByIndex?: boolean;
  colors?: string[];
  valueFormatter?: (value: number | string) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function BaseBarChart({
  data,
  series,
  xAxisKey = "name",
  height = 250,
  layout = "horizontal",
  showGrid = true,
  showLegend = false,
  colorByIndex = false,
  colors,
  valueFormatter,
  emptyTitle,
  emptyDescription,
}: BaseBarChartProps) {
  const chartColors = useChartColors();

  if (!data.length) {
    return (
      <ChartEmptyState
        icon={BarChart3}
        title={emptyTitle}
        description={emptyDescription}
        height={height}
      />
    );
  }

  const isVertical = layout === "vertical";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={isVertical ? "vertical" : "horizontal"}
        margin={{ top: 5, right: 30, left: isVertical ? 100 : -20, bottom: 5 }}
      >
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke={chartColors.border} />}
        {isVertical ? (
          <>
            <XAxis type="number" stroke={chartColors.muted} />
            <YAxis
              type="category"
              dataKey={xAxisKey}
              stroke={chartColors.muted}
              tick={{ fill: chartColors.muted, fontSize: 12 }}
              width={95}
            />
          </>
        ) : (
          <>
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
          </>
        )}
        <Tooltip content={<ChartTooltipContent valueFormatter={valueFormatter} />} />
        {showLegend && <Legend wrapperStyle={{ paddingTop: 16 }} />}
        {series.map((s, si) => (
          <Bar
            key={s.dataKey}
            dataKey={s.dataKey}
            name={s.label}
            fill={
              s.color || (colors ?? chartColors.series)[si % (colors ?? chartColors.series).length]
            }
            radius={s.radius ?? (isVertical ? [0, 4, 4, 0] : [4, 4, 0, 0])}
            stackId={s.stack}
          >
            {colorByIndex &&
              data.map((_, idx) => (
                <Cell
                  key={`cell-${idx}`}
                  fill={(colors ?? chartColors.series)[idx % (colors ?? chartColors.series).length]}
                />
              ))}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
