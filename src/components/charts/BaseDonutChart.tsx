import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useChartColors } from '@/hooks/useChartColors';
import { ChartTooltipContent } from './ChartTooltip';
import { ChartEmptyState } from './ChartEmptyState';
import { PieChart as PieIcon } from 'lucide-react';

interface DonutDataItem {
  name: string;
  value: number;
}

interface BaseDonutChartProps {
  data: DonutDataItem[];
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  showLabel?: boolean;
  colors?: string[];
  valueFormatter?: (value: number | string) => string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function BaseDonutChart({
  data,
  height = 250,
  innerRadius = 60,
  outerRadius = 90,
  showLabel = true,
  colors: colorsProp,
  valueFormatter,
  emptyTitle,
  emptyDescription,
}: BaseDonutChartProps) {
  const chartColors = useChartColors();
  const colors = colorsProp ?? chartColors.series;

  if (!data.length) {
    return <ChartEmptyState icon={PieIcon} title={emptyTitle} description={emptyDescription} height={height} />;
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          paddingAngle={2}
          dataKey="value"
          label={
            showLabel
              ? ({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
              : false
          }
          labelLine={false}
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip content={<ChartTooltipContent valueFormatter={valueFormatter} />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
