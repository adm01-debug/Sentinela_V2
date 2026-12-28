import { memo } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { Alert } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SEVERITY_BADGE_VARIANT, normalizeSeverity, severityLabel } from "@/lib/severity";
import { generateRoute } from "@/constants/routes";

interface Props {
  alerts: Alert[];
  isLoading?: boolean;
  onAcknowledge: (id: string) => void;
  acknowledgingId?: string | null;
  /** Verdadeiro quando ha filtro ativo — muda o texto do vazio. */
  filtered?: boolean;
  onClearFilters?: () => void;
}

const variantOf = (s?: string) => {
  const n = normalizeSeverity(s);
  return n ? SEVERITY_BADGE_VARIANT[n] : "outline";
};

const AlertListBase = ({
  alerts,
  isLoading,
  onAcknowledge,
  acknowledgingId,
  filtered,
  onClearFilters,
}: Props) => {
  if (isLoading) {
    return (
      <Card className="divide-y">
        {[1, 2, 3].map((i) => (
          <div key={i} className="px-4 py-2">
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </Card>
    );
  }

  if (alerts.length === 0) {
    return (
      <Card>
        {filtered ? (
          <EmptyState
            icon={<ShieldCheck className="h-10 w-10" />}
            title="Nenhum alerta com este filtro"
            description="Os filtros esconderam todos os alertas desta lista."
            action={
              onClearFilters && (
                <Button variant="outline" size="sm" onClick={onClearFilters}>
                  Limpar filtros
                </Button>
              )
            }
          />
        ) : (
          <EmptyState
            icon={<ShieldCheck className="h-10 w-10" />}
            title="Nenhum alerta"
            description="Nada pendente por aqui — o ambiente esta sem alertas de seguranca."
          />
        )}
      </Card>
    );
  }

  return (
    <Card className="divide-y">
      {alerts.map((alert) => (
        <div key={alert.id} className="flex items-center justify-between gap-3 px-4 py-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Link
                to={generateRoute.alert(alert.id)}
                className="hover:text-primary truncate font-medium underline-offset-4 hover:underline"
              >
                {alert.title}
              </Link>
              {alert.employeeName && (
                <span className="text-muted-foreground truncate text-sm">{alert.employeeName}</span>
              )}
              <Badge variant={variantOf(alert.severity)}>{severityLabel(alert.severity)}</Badge>
              {alert.acknowledged && <Badge variant="secondary">Acknowledged</Badge>}
              <span className="text-muted-foreground ml-auto flex-shrink-0 text-xs tabular-nums">
                {format(new Date(alert.createdAt), "MMM dd, yyyy HH:mm")}
              </span>
            </div>
            <p className="text-muted-foreground truncate text-sm" title={alert.message}>
              {alert.message}
            </p>
          </div>
          {!alert.acknowledged && (
            <Button
              size="sm"
              variant="outline"
              className="h-8 flex-shrink-0 gap-2"
              onClick={() => onAcknowledge(alert.id)}
              disabled={acknowledgingId === alert.id}
            >
              {acknowledgingId === alert.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              Acknowledge
            </Button>
          )}
        </div>
      ))}
    </Card>
  );
};
export const AlertList = memo(AlertListBase);
