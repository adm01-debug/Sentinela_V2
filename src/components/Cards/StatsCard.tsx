import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCountUp } from "@/hooks/useCountUp";
import { Sparkline, type SparklinePoint } from "@/components/charts/Sparkline";
import { useMemo } from "react";

interface Props {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: { value: number; label?: string };
  description?: string;
  iconColor?: string;
  sparklineData?: SparklinePoint[];
  sparklineColor?: string;
}

function parseNumericValue(value: string | number): {
  num: number;
  prefix: string;
  suffix: string;
  decimals: number;
  separator: string;
} {
  if (typeof value === "number") {
    return { num: value, prefix: "", suffix: "", decimals: 0, separator: "" };
  }

  const str = value.toString();
  // Match patterns like "128", "1,234", "87%", "$1,234"
  const match = str.match(/^([^0-9]*)([0-9][0-9.,]*)([^0-9]*)$/);
  if (!match) {
    return { num: 0, prefix: "", suffix: "", decimals: 0, separator: "" };
  }

  const prefix = match[1];
  const numStr = match[2];
  const suffix = match[3];
  const hasSeparator = numStr.includes(",");
  const hasDecimal = numStr.includes(".");
  const cleanNum = parseFloat(numStr.replace(/,/g, ""));
  const decimals = hasDecimal ? numStr.split(".")[1]?.length || 0 : 0;

  return { num: cleanNum, prefix, suffix, decimals, separator: hasSeparator ? "," : "" };
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  description,
  iconColor,
  sparklineData,
  sparklineColor,
}: Props) {
  const isPositive = trend && trend.value >= 0;

  const parsed = useMemo(() => parseNumericValue(value), [value]);
  const { ref, formatted } = useCountUp({
    end: parsed.num,
    duration: 900,
    decimals: parsed.decimals,
    prefix: parsed.prefix,
    suffix: parsed.suffix,
    separator: parsed.separator,
  });

  const resolvedSparkColor = sparklineColor || "hsl(var(--primary))";

  return (
    <Card variant="interactive" className="group relative overflow-hidden">
      {/* Subtle gradient accent */}
      <div className="from-primary/5 absolute inset-0 bg-gradient-to-br via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <CardContent className="relative p-5" ref={ref}>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-muted-foreground text-sm font-medium">{title}</p>
          {Icon && (
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                iconColor || "bg-primary/10 text-primary"
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="flex-1">
            <div className="text-card-foreground text-2xl font-bold tracking-tight">
              {parsed.num > 0 ? formatted : value}
            </div>

            {trend && (
              <div
                className={cn(
                  "mt-2 flex items-center text-xs font-medium",
                  isPositive ? "text-success" : "text-destructive"
                )}
              >
                {isPositive ? (
                  <TrendingUp className="mr-1 h-3 w-3" />
                ) : (
                  <TrendingDown className="mr-1 h-3 w-3" />
                )}
                <span>{Math.abs(trend.value)}%</span>
                {trend.label && (
                  <span className="text-muted-foreground ml-1 font-normal">{trend.label}</span>
                )}
              </div>
            )}
            {description && <p className="text-muted-foreground mt-2 text-xs">{description}</p>}
          </div>

          <Sparkline
            data={sparklineData ?? []}
            color={resolvedSparkColor}
            id={title.replace(/\s/g, "")}
          />
        </div>
      </CardContent>
    </Card>
  );
}
