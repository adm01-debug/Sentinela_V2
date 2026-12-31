import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { ReactNode, useEffect, useId, useRef, useState } from "react";
import { Sparkline, type SparklinePoint } from "@/components/charts/Sparkline";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils/number";

// ============================================================
// COUNT-UP HOOK
// ============================================================
/** Sem animação quando o sistema pede menos movimento ou o alvo é zero. */
function semAnimacaoDoNumerador(target: number): boolean {
  if (target === 0) return true;
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

function useCountUp(target: number, duration = 1200): number {
  const [current, setCurrent] = useState(0);
  const frameRef = useRef<number>(0);
  const estatico = semAnimacaoDoNumerador(target);

  useEffect(() => {
    // Sem animação o valor sai do render (ver abaixo); escrever aqui dentro
    // disparava renderização em cascata para mostrar o mesmo número.
    if (estatico) return;
    const start = performance.now();
    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(eased * target));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration, estatico]);

  return estatico ? target : current;
}

// ============================================================
// ACCENT COLOR MAP
// ============================================================
type AccentColor = "primary" | "success" | "warning" | "destructive" | "info" | "accent";

const accentBorderMap: Record<AccentColor, string> = {
  primary: "border-l-primary",
  success: "border-l-success",
  warning: "border-l-warning",
  destructive: "border-l-destructive",
  info: "border-l-info",
  accent: "border-l-accent",
};

// ============================================================
// STAT CARD
// ============================================================
interface StatCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  iconColor?: string;
  trend?: { value: number; label?: string; isPositive?: boolean };
  description?: string;
  variant?: "default" | "gradient";
  valueClassName?: string;
  isLoading?: boolean;
  accentColor?: AccentColor;
  pulse?: boolean;
  /** Serie que vira o mini grafico de tendencia ao lado do numero. */
  sparklineData?: SparklinePoint[];
  sparklineColor?: string;
  /** Faixa baixa (rotulo e numero na mesma linha, ate 56 px) para telas densas. */
  compact?: boolean;
  /** Etiqueta curta no canto do rotulo (ex.: prazo do pedido). */
  badge?: ReactNode;
  /** So vira clicavel quando existe de fato um destino. */
  onClick?: () => void;
  /** Consulta falhou e nao ha numero na tela: avisa em vez de mostrar 0. */
  isError?: boolean;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  iconColor = "text-muted-foreground",
  trend,
  description,
  variant = "default",
  valueClassName,
  isLoading = false,
  accentColor,
  pulse = false,
  sparklineData,
  sparklineColor,
  compact = false,
  badge,
  onClick,
  isError = false,
}: StatCardProps) {
  // Parse numeric value for count-up
  const numericValue =
    typeof value === "number" ? value : parseFloat(String(value).replace(/[^0-9.]/g, ""));
  const suffix = typeof value === "string" ? String(value).replace(/[0-9.,]/g, "") : "";
  const isNumeric = !isNaN(numericValue) && isFinite(numericValue);
  const animatedValue = useCountUp(isNumeric ? numericValue : 0);
  const displayValue = isNumeric ? `${formatNumber(animatedValue)}${suffix}` : value;
  const sparklineId = useId().replace(/:/g, "");

  if (isLoading) {
    return (
      <Card className={cn("h-full", compact && "py-0")}>
        {compact ? (
          <CardContent className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="ml-auto h-5 w-10" />
          </CardContent>
        ) : (
          <>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4 rounded" />
            </CardHeader>
            <CardContent>
              <Skeleton className="mb-1 h-8 w-20" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </>
        )}
      </Card>
    );
  }

  const isPositive =
    trend?.isPositive ?? (trend?.value !== undefined ? trend.value >= 0 : undefined);

  const numero = (
    <div
      className={cn(
        "text-card-foreground text-2xl font-bold tracking-tight tabular-nums",
        compact && "leading-6",
        valueClassName
      )}
      aria-live="polite"
    >
      {displayValue}
    </div>
  );

  if (compact) {
    return (
      <Card
        className={cn("h-full py-0", accentColor && `border-l-4 ${accentBorderMap[accentColor]}`)}
        onClick={onClick}
        title={description}
        aria-label={`${title}: ${typeof value === "number" ? formatNumber(value) : value}`}
      >
        <CardContent className="flex items-center gap-3 px-4 py-3">
          {Icon && <Icon className={cn("h-4 w-4 flex-shrink-0", iconColor)} aria-hidden="true" />}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-muted-foreground truncate text-xs font-medium">{title}</p>
              {badge}
            </div>
            {numero}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      // "interactive" so quando ha clique; cartao parado nao finge ser botao.
      variant={onClick ? "interactive" : variant === "gradient" ? "default" : "interactive"}
      onClick={onClick}
      className={cn("h-full", accentColor && `border-l-4 ${accentBorderMap[accentColor]}`)}
      aria-label={`${title}: ${typeof value === "number" ? formatNumber(value) : value}`}
    >
      <CardContent className="relative p-4">
        {" "}
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {pulse && (
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="bg-success absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" />
                <span className="bg-success relative inline-flex h-2.5 w-2.5 rounded-full" />
              </span>
            )}
            <p className="text-muted-foreground text-sm font-medium">{title}</p>
            {badge}
          </div>
          {Icon && (
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg",
                iconColor.includes("bg-") ? iconColor : `bg-muted ${iconColor}`
              )}
              aria-hidden="true"
            >
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>
        <div className="flex items-end justify-between gap-2">
          {numero}
          {sparklineData && sparklineData.length > 1 && (
            <Sparkline data={sparklineData} color={sparklineColor} id={sparklineId} />
          )}
        </div>
        {trend && (
          <div
            className={cn(
              "mt-1 flex items-center text-xs font-medium",
              isPositive ? "text-success" : "text-destructive"
            )}
          >
            {isPositive ? (
              <TrendingUp className="mr-1 h-3 w-3" aria-hidden="true" />
            ) : (
              <TrendingDown className="mr-1 h-3 w-3" aria-hidden="true" />
            )}
            <span className="sr-only">{isPositive ? "Aumento de" : "Redução de"}</span>
            <span>{Math.abs(trend.value)}%</span>
            <span className="text-muted-foreground ml-1 font-normal">
              {trend.label || "desde o último período"}
            </span>
          </div>
        )}
        {description && <p className="text-muted-foreground mt-1 text-xs">{description}</p>}
        {isError && <p className="text-destructive mt-1 text-xs">Não foi possível carregar</p>}
      </CardContent>
    </Card>
  );
}

interface StatCardsGridProps {
  columns?: 2 | 3 | 4;
  children: ReactNode;
}

export function StatCardsGrid({ columns = 4, children }: StatCardsGridProps) {
  const gridClass = {
    2: "grid gap-4 md:grid-cols-2",
    3: "grid gap-4 md:grid-cols-2 lg:grid-cols-3",
    4: "grid gap-4 md:grid-cols-2 lg:grid-cols-4",
  }[columns];

  return <div className={gridClass}>{children}</div>;
}
