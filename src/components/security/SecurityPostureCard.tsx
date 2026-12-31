import { CheckCircle2, RefreshCw, ShieldAlert, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useSecurityScore } from "@/hooks/useSecurityScore";

const LEVEL_LABEL: Record<string, string> = {
  excellent: "Excelente",
  good: "Bom",
  fair: "Regular",
  critical: "Crítico",
};

const LEVEL_CLASS: Record<string, string> = {
  excellent: "text-success-text",
  good: "text-primary",
  fair: "text-warning-text",
  critical: "text-destructive",
};

/**
 * Nota da CONFIGURACAO GLOBAL de seguranca (user_roles, blocked_ips,
 * geo_blocking_settings, webauthn_credentials, security_policies,
 * settings_audit_log). Diferente da nota por usuario do
 * UnifiedSecurityPanel, que mede MFA/sessoes/dispositivos do proprio gestor.
 */
export function SecurityPostureCard() {
  const { score, level, checks, failedChecks, isLoading, error, refetch } = useSecurityScore();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          Postura de segurança da operação
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto"
            onClick={() => refetch()}
            aria-label="Recalcular postura de segurança"
            title="Recalcular postura de segurança"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardTitle>
        <CardDescription>
          Os controles abaixo protegem todos os dados da operação. Cada item pendente reduz a nota.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-2 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : error ? (
          <p className="text-muted-foreground text-sm">
            Não foi possível calcular a postura de segurança agora. Tente novamente.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-end gap-2">
              <span className={`text-4xl font-semibold ${LEVEL_CLASS[level] ?? ""}`}>{score}</span>
              <span className="text-muted-foreground mb-1 text-sm">/ 100</span>
              <Badge
                variant={level === "critical" ? "destructive" : "secondary"}
                className="mb-1 ml-2"
              >
                {LEVEL_LABEL[level] ?? level}
              </Badge>
            </div>
            <Progress value={score} aria-label={`Postura de segurança: ${score} de 100`} />
            <ul className="space-y-2">
              {checks.map((check) => (
                <li key={check.id} className="flex items-start gap-2 text-sm">
                  {check.passed ? (
                    <CheckCircle2
                      className="text-success-text mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="text-destructive mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex-1">
                    <span className="font-medium">{check.name}</span>
                    <span className="text-muted-foreground"> — {check.description}</span>
                  </span>
                  <Badge variant={check.passed ? "outline" : "secondary"}>{check.weight} pts</Badge>
                </li>
              ))}
            </ul>
            {failedChecks.length > 0 ? (
              <p className="text-muted-foreground flex items-center gap-2 text-xs">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                {failedChecks.length} item(ns) pendente(s) para a nota máxima.
              </p>
            ) : (
              <p className="text-success-text text-xs">
                Todos os controles verificados estão ativos.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default SecurityPostureCard;
