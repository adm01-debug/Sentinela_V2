import { AlertTriangle, Clock, Zap, Database } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TelemetryStatsProps {
  verySlow: number;
  slow: number;
  errors: number;
  avgDuration: string;
}

export function TelemetryStatsCards({ verySlow, slow, errors, avgDuration }: TelemetryStatsProps) {
  const cards = [
    {
      icon: AlertTriangle,
      color: "bg-destructive/10",
      iconColor: "text-destructive",
      value: verySlow,
      label: "Muito Lentas (>8s)",
    },
    {
      icon: Clock,
      color: "bg-warning/10",
      iconColor: "text-warning",
      value: slow,
      label: "Lentas (>3s)",
    },
    {
      icon: Zap,
      color: "bg-destructive/10",
      iconColor: "text-destructive",
      value: errors,
      label: "Erros",
    },
    {
      icon: Database,
      color: "bg-primary/10",
      iconColor: "text-primary",
      value: avgDuration,
      label: "Média de duração",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {cards.map((c, i) => (
        <Card key={i}>
          <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-3">
            <div className={cn("w-fit rounded-lg p-2", c.color)}>
              <c.icon className={cn("h-5 w-5", c.iconColor)} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-2xl font-bold tabular-nums" title={String(c.value)}>
                {c.value}
              </p>
              <p className="text-muted-foreground text-[11px]">{c.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface TopOffender {
  name: string;
  count: number;
  maxMs: number;
  avgMs: number;
}

interface TopOffendersCardProps {
  offenders: TopOffender[];
  formatDuration: (ms: number) => string;
}

export function TopOffendersCard({ offenders, formatDuration }: TopOffendersCardProps) {
  if (offenders.length === 0) return null;
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Database className="h-4 w-4" />
          Tabelas Mais Problemáticas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {offenders.map((o) => (
            <div key={o.name} className="border-border/50 bg-muted/30 rounded-lg border p-3">
              <p className="truncate font-mono text-sm font-medium" title={o.name}>
                {o.name}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-muted-foreground text-xs">{o.count}× alertas</span>
                <span className="text-destructive text-xs">max {formatDuration(o.maxMs)}</span>
              </div>
              <p className="text-muted-foreground mt-0.5 text-[10px]">
                média: {formatDuration(o.avgMs)}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function getSeverityBadge(severity: string) {
  switch (severity) {
    case "very_slow":
      return (
        <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-[10px]">
          🔴 Muito Lenta
        </Badge>
      );
    case "slow":
      return (
        <Badge className="bg-warning/20 text-warning border-warning/30 text-[10px]">🟡 Lenta</Badge>
      );
    case "error":
      return (
        <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-[10px]">
          ❌ Erro
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" className="text-[10px]">
          {severity}
        </Badge>
      );
  }
}
