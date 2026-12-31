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
interface AlvoDaContagem {
  numero: number;
  decimais: number;
  sufixo: string;
}

/**
 * Número que pode ser animado, ou null quando o valor deve aparecer como veio.
 * Texto só entra se for um único número no formato brasileiro com sufixo
 * ("87%", "7,4h", "1.234 h"). Qualquer outra forma ("12 / 30", "2h 15min",
 * "87.5%") fica de fora: juntar os dígitos dela inventa um número.
 */
function alvoDaContagem(value: string | number): AlvoDaContagem | null {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    return { numero: value, decimais: Number.isInteger(value) ? 0 : 1, sufixo: "" };
  }
  const partes = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?([^\d.,]*)$/.exec(value);
  if (!partes) return null;
  const [, inteiro, fracao = "", sufixo] = partes;
  return {
    numero: Number(`${inteiro.replace(/\./g, "")}.${fracao || "0"}`),
    decimais: fracao.length,
    sufixo,
  };
}

/** Sem animação quando não há número, o alvo é zero ou o sistema pede menos movimento. */
function semAnimacaoDoNumerador(alvo: number | null): boolean {
  if (alvo === null || alvo === 0) return true;
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
}

/** Valor do cartão durante a contagem; no fim, sempre o valor exato recebido. */
function useCountUp(value: string | number, duration = 1200): string {
  const [progresso, setProgresso] = useState(0);
  const frameRef = useRef<number>(0);
  const alvo = alvoDaContagem(value);
  const numero = alvo?.numero ?? null;
  const estatico = semAnimacaoDoNumerador(numero);

  useEffect(() => {
    // Sem animação o valor sai do render (ver abaixo); escrever aqui dentro
    // disparava renderização em cascata para mostrar o mesmo número.
    if (estatico) return;
    const start = performance.now();
    const animate = (now: number) => {
      const decorrido = Math.min((now - start) / duration, 1);
      setProgresso(1 - Math.pow(1 - decorrido, 3));
      if (decorrido < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };
    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [numero, duration, estatico]);

  if (alvo === null || estatico || progresso >= 1) {
    return typeof value === "number" ? formatNumber(value) : value;
  }
  const parcial = formatNumber(alvo.numero * progresso, {
    minimumFractionDigits: alvo.decimais,
    maximumFractionDigits: alvo.decimais,
  });
  return `${parcial}${alvo.sufixo}`;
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
  variant?: "default" | "gradient" | "elevated" | "outline";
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
  const displayValue = useCountUp(value);
  // Leitor de tela recebe o valor final, nunca o parcial da contagem.
  const rotulo = `${title}: ${typeof value === "number" ? formatNumber(value) : value}`;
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
              <Skeleton className="h-4 w-4 rounded-sm" />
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
        aria-label={rotulo}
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
      variant={onClick ? "interactive" : variant}
      onClick={onClick}
      className={cn("h-full", accentColor && `border-l-4 ${accentBorderMap[accentColor]}`)}
      aria-label={rotulo}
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
            <span>{formatNumber(Math.abs(trend.value))}%</span>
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
