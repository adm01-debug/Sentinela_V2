import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Skeleton } from "@/components/Skeleton";
import {
  useWeeklyProductivityInsights,
  type InsightSeverity,
  type ProductivityInsight,
} from "@/hooks/useWeeklyProductivityInsights";

interface Props {
  days?: number;
}

const SEVERITY_META: Record<
  InsightSeverity,
  {
    icon: typeof Info;
    iconClass: string;
    badgeVariant: "default" | "secondary" | "destructive" | "outline";
    label: string;
  }
> = {
  positive: {
    icon: CheckCircle2,
    iconClass: "text-success",
    badgeVariant: "default",
    label: "Positivo",
  },
  warning: {
    icon: TrendingDown,
    iconClass: "text-warning",
    badgeVariant: "secondary",
    label: "Atenção",
  },
  critical: {
    icon: AlertTriangle,
    iconClass: "text-destructive",
    badgeVariant: "destructive",
    label: "Crítico",
  },
  info: { icon: Info, iconClass: "text-muted-foreground", badgeVariant: "outline", label: "Info" },
};

function InsightRow({ insight }: { insight: ProductivityInsight }) {
  const meta = SEVERITY_META[insight.severity];
  const Icon = meta.icon;
  return (
    <div className="border-border bg-card/50 hover:bg-accent/40 flex gap-3 rounded-lg border p-4 transition-colors">
      <div className={`mt-0.5 shrink-0 ${meta.iconClass}`}>
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-foreground text-sm font-semibold">{insight.title}</h4>
          <Badge variant={meta.badgeVariant} className="text-[10px] tracking-wide uppercase">
            {meta.label}
          </Badge>
          {insight.metric && (
            <span className="text-muted-foreground text-xs font-medium">{insight.metric}</span>
          )}
        </div>
        <p className="text-muted-foreground text-sm">{insight.description}</p>
        <p className="text-foreground/90 text-xs">
          <span className="text-primary font-medium">Recomendação: </span>
          {insight.recommendation}
        </p>
      </div>
    </div>
  );
}

/**
 * Insights automáticos e recomendações baseadas no ranking semanal de produtividade
 * e nas variações Week-over-Week (WoW).
 */
export function WeeklyInsightsCard({ days = 7 }: Props) {
  const { data, isLoading, isError, error, refetch } = useWeeklyProductivityInsights(days);

  const TrendIcon =
    !data || data.teamDiffPoints === 0
      ? Sparkles
      : data.teamDiffPoints > 0
        ? TrendingUp
        : TrendingDown;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="text-primary h-4 w-4" /> Insights automáticos
            </CardTitle>
            {data && <p className="text-muted-foreground mt-1 text-xs">{data.summary}</p>}
          </div>
          {data && (
            <div
              className={`border-border flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${
                data.teamDiffPoints > 0
                  ? "text-success"
                  : data.teamDiffPoints < 0
                    ? "text-destructive"
                    : "text-muted-foreground"
              }`}
            >
              <TrendIcon className="h-3.5 w-3.5" />
              {data.teamDiffPoints >= 0 ? "+" : ""}
              {data.teamDiffPoints} pts WoW
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : isError ? (
          <ErrorEmptyState
            title="Não foi possível carregar os insights da semana"
            errorMessage={error instanceof Error ? error.message : undefined}
            onRetry={() => refetch()}
          />
        ) : !data || data.insights.length === 0 ? (
          <div className="text-muted-foreground py-8 text-center text-sm">
            Nenhum insight relevante identificado no período.
          </div>
        ) : (
          <div className="space-y-3">
            {data.insights.map((i) => (
              <InsightRow key={i.id} insight={i} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
