import { memo, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// Heatmap Cell
interface HeatmapCellProps {
  value: number;
  maxValue: number;
  rowLabel: string;
  colLabel: string;
  colorScale?: HeatmapColorScale;
  onClick?: () => void;
}

export type HeatmapColorScale = "info" | "success" | "warning";

// Escadas do tema: a primeira faixa e a ausencia de dado, as demais sao tons do
// mesmo token semantico. Nenhuma cor literal, para funcionar nos dois temas.
const colorScales: Record<HeatmapColorScale, string[]> = {
  info: [
    "bg-muted",
    "bg-info/20",
    "bg-info/35",
    "bg-info/50",
    "bg-info/65",
    "bg-info/80",
    "bg-info",
  ],
  success: [
    "bg-muted",
    "bg-success/20",
    "bg-success/35",
    "bg-success/50",
    "bg-success/65",
    "bg-success/80",
    "bg-success",
  ],
  warning: [
    "bg-muted",
    "bg-warning/20",
    "bg-warning/35",
    "bg-warning/50",
    "bg-warning/65",
    "bg-warning/80",
    "bg-warning",
  ],
};

const HeatmapCell = memo(function HeatmapCell({
  value,
  maxValue,
  rowLabel,
  colLabel,
  colorScale = "info",
  onClick,
}: HeatmapCellProps) {
  const intensity = maxValue > 0 ? Math.min(Math.floor((value / maxValue) * 6), 6) : 0;
  const colors = colorScales[colorScale];
  const cellClass = cn("w-full aspect-square rounded-sm transition-colors", colors[intensity]);
  const label = `${rowLabel}, ${colLabel}: ${value.toLocaleString("pt-BR")}`;

  if (!onClick) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div aria-hidden="true" className={cellClass} />
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-center">
            <p className="font-medium">{value.toLocaleString("pt-BR")}</p>
            <p className="text-muted-foreground text-xs">
              {rowLabel} - {colLabel}
            </p>
          </div>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className={cn(
            cellClass,
            "hover:ring-primary cursor-pointer hover:ring-2 hover:ring-offset-2"
          )}
        />
      </TooltipTrigger>
      <TooltipContent>
        <div className="text-center">
          <p className="font-medium">{value.toLocaleString("pt-BR")}</p>
          <p className="text-muted-foreground text-xs">
            {rowLabel} - {colLabel}
          </p>
        </div>
      </TooltipContent>
    </Tooltip>
  );
});

// Activity Heatmap
export interface ActivityHeatmapData {
  day: number; // 0-6 (Sunday-Saturday)
  hour: number; // 0-23
  value: number;
}

export interface ActivityHeatmapProps {
  data: ActivityHeatmapData[];
  title?: string;
  colorScale?: HeatmapColorScale;
  onCellClick?: (day: number, hour: number, value: number) => void;
  className?: string;
}

const dayLabels = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const hourLabels = ["00h", "03h", "06h", "09h", "12h", "15h", "18h", "21h"];

function ActivityHeatmapComponent({
  data,
  title = "Atividade por Hora",
  colorScale = "info",
  onCellClick,
  className,
}: ActivityHeatmapProps) {
  // Create a 7x24 matrix
  const matrix: number[][] = Array(7)
    .fill(null)
    .map(() => Array(24).fill(0));

  data.forEach(({ day, hour, value }) => {
    if (day >= 0 && day < 7 && hour >= 0 && hour < 24) {
      matrix[day][hour] = value;
    }
  });

  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className={cn("bg-card rounded-xl border p-4", className)}>
      {title && <h3 className="mb-4 text-sm font-semibold">{title}</h3>}

      {/* Hour labels */}
      <div className="mb-2 flex">
        <div className="w-12" /> {/* Spacer for day labels */}
        <div className="grid flex-1 grid-cols-8 gap-1">
          {hourLabels.map((label) => (
            <span key={label} className="text-muted-foreground text-center text-[10px]">
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div
        className="space-y-1"
        role="img"
        aria-label={`Mapa de calor de ${title.toLowerCase()}: de 0 a ${maxValue.toLocaleString("pt-BR")} por dia da semana e hora.`}
      >
        {dayLabels.map((dayLabel, dayIndex) => (
          <div key={dayLabel} className="flex items-center gap-2">
            <span className="text-muted-foreground w-10 text-[10px]">{dayLabel}</span>
            <div className="grid flex-1 grid-cols-24 gap-[2px]">
              {matrix[dayIndex].map((value, hourIndex) => (
                <HeatmapCell
                  key={`${dayIndex}-${hourIndex}`}
                  value={value}
                  maxValue={maxValue}
                  rowLabel={dayLabel}
                  colLabel={`${hourIndex}h`}
                  colorScale={colorScale}
                  onClick={onCellClick ? () => onCellClick(dayIndex, hourIndex, value) : undefined}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="text-muted-foreground mt-4 flex items-center justify-end gap-2 text-[10px]">
        <span>Menos</span>
        <div className="flex gap-[2px]">
          {colorScales[colorScale].map((color, index) => (
            <div key={index} className={cn("h-4 w-4 rounded-sm", color)} />
          ))}
        </div>
        <span>Mais</span>
      </div>
    </div>
  );
}

export const ActivityHeatmap = memo(ActivityHeatmapComponent);

// Calendar Heatmap (GitHub style)
export interface CalendarHeatmapData {
  date: string; // YYYY-MM-DD
  value: number;
}

export interface CalendarHeatmapProps {
  data: CalendarHeatmapData[];
  startDate?: Date;
  endDate?: Date;
  colorScale?: HeatmapColorScale;
  onCellClick?: (date: string, value: number) => void;
  className?: string;
}

function CalendarHeatmapComponent({
  data,
  startDate,
  endDate,
  colorScale = "success",
  onCellClick,
  className,
}: CalendarHeatmapProps) {
  const today = new Date();
  const start = startDate || new Date(today.getFullYear(), today.getMonth() - 11, 1);
  const end = endDate || today;

  // Generate all dates in range
  const dates: string[] = [];
  const current = new Date(start);
  while (current <= end) {
    dates.push(current.toISOString().split("T")[0]);
    current.setDate(current.getDate() + 1);
  }

  // Create value map
  const valueMap = new Map(data.map((d) => [d.date, d.value]));
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  // Group by week
  const weeks: string[][] = [];
  let currentWeek: string[] = [];

  dates.forEach((date) => {
    const dayOfWeek = new Date(date).getDay();
    if (dayOfWeek === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(date);
  });
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  // Generate month labels
  const monthLabels: { month: string; weekIndex: number }[] = [];
  let lastMonth = "";
  weeks.forEach((week, weekIndex) => {
    const firstDateOfWeek = week[0];
    const month = new Date(firstDateOfWeek).toLocaleDateString("pt-BR", { month: "short" });
    if (month !== lastMonth) {
      monthLabels.push({ month, weekIndex });
      lastMonth = month;
    }
  });

  return (
    <div className={cn("bg-card overflow-x-auto rounded-xl border p-4", className)}>
      {/* Month labels */}
      <div className="text-muted-foreground mb-2 flex text-[10px]">
        {monthLabels.map(({ month, weekIndex }, index) => (
          <div
            key={`${month}-${index}`}
            className="capitalize"
            style={{
              marginLeft: index === 0 ? "32px" : "0",
              width: `${((monthLabels[index + 1]?.weekIndex || weeks.length) - weekIndex) * 14}px`,
            }}
          >
            {month}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="flex">
        {/* Day labels */}
        <div className="text-muted-foreground mr-2 flex flex-col gap-[2px] text-[10px]">
          <div className="h-3" />
          <div className="h-3">Seg</div>
          <div className="h-3" />
          <div className="h-3">Qua</div>
          <div className="h-3" />
          <div className="h-3">Sex</div>
          <div className="h-3" />
        </div>

        {/* Weeks */}
        <div
          className="flex gap-[2px]"
          role="img"
          aria-label={`Mapa de calor de atividade diaria: de 0 a ${maxValue.toLocaleString("pt-BR")} por dia.`}
        >
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-[2px]">
              {Array.from({ length: 7 }).map((_, dayIndex) => {
                const date = week.find((d) => new Date(d).getDay() === dayIndex);
                if (!date) {
                  return <div key={dayIndex} className="h-3 w-3" />;
                }
                const value = valueMap.get(date) || 0;
                const intensity =
                  maxValue > 0 ? Math.min(Math.floor((value / maxValue) * 6), 6) : 0;
                const cellClass = cn("w-3 h-3 rounded-sm", colorScales[colorScale][intensity]);
                const dateLabel = new Date(date).toLocaleDateString("pt-BR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                });

                return (
                  <Tooltip key={dayIndex}>
                    <TooltipTrigger asChild>
                      {onCellClick ? (
                        <button
                          type="button"
                          aria-label={`${dateLabel}: ${value.toLocaleString("pt-BR")}`}
                          onClick={() => onCellClick(date, value)}
                          className={cn(
                            cellClass,
                            "hover:ring-primary cursor-pointer hover:ring-1"
                          )}
                        />
                      ) : (
                        <div aria-hidden="true" className={cellClass} />
                      )}
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-center">
                        <p className="font-medium">{value.toLocaleString("pt-BR")}</p>
                        <p className="text-muted-foreground text-xs">{dateLabel}</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="text-muted-foreground mt-4 flex items-center justify-end gap-2 text-[10px]">
        <span>Menos</span>
        <div className="flex gap-[2px]">
          {colorScales[colorScale].map((color, index) => (
            <div key={index} className={cn("h-3 w-3 rounded-sm", color)} />
          ))}
        </div>
        <span>Mais</span>
      </div>
    </div>
  );
}

export const CalendarHeatmap = memo(CalendarHeatmapComponent);
