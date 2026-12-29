import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { ChartTooltipContent } from "./ChartTooltip";
import { ChartEmptyState } from "./ChartEmptyState";
import { useChartColors } from "@/hooks/useChartColors";

interface PieDataItem {
  name: string;
  value: number;
}

interface BasePieChartProps {
  data: PieDataItem[];
  height?: number;
  outerRadius?: number;
  showLabel?: boolean;
  showLegend?: boolean;
  colors?: string[];
  valueFormatter?: (value: number | string) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function BasePieChart({
  data,
  height = 250,
  outerRadius = 90,
  showLabel = true,
  showLegend = true,
  colors,
  valueFormatter,
  emptyTitle,
  emptyDescription,
}: BasePieChartProps) {
  const chartColors = useChartColors();

  if (!data.length) {
    return (
      <ChartEmptyState
        icon={PieIcon}
        title={emptyTitle}
        description={emptyDescription}
        height={height}
      />
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={outerRadius}
          dataKey="value"
          label={
            showLabel
              ? ({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
              : false
          }
          labelLine={showLabel}
        >
          {data.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={(colors ?? chartColors.series)[index % (colors ?? chartColors.series).length]}
            />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltipContent valueFormatter={valueFormatter} />} />
        {showLegend && <Legend wrapperStyle={{ paddingTop: 16 }} />}
      </PieChart>
    </ResponsiveContainer>
  );
}
