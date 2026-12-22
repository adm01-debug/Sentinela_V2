import { format } from "date-fns";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/Skeleton";
import {
  countBySeverity,
  useEmployeeViolations,
  type EmployeeViolation,
  type SeverityKey,
} from "@/hooks/useEmployeeViolations";

const SEVERIDADE_LABEL: Record<SeverityKey, string> = {
  critical: "Crítica",
  high: "Alta",
  medium: "Média",
  low: "Baixa",
};

const SEVERIDADE_TONE: Record<SeverityKey, string> = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-destructive/15 text-destructive",
  medium: "bg-warning/15 text-warning",
  low: "bg-muted text-muted-foreground",
};

const STATUS_LABEL: Record<string, string> = {
  open: "Aberta",
  pending: "Pendente",
  investigating: "Em análise",
  resolved: "Resolvida",
  dismissed: "Descartada",
};

function tone(severity: string) {
  return (SEVERIDADE_TONE as Record<string, string>)[severity] ?? SEVERIDADE_TONE.low;
}

interface Props {
  employeeName: string;
  onOpenViolation: (violationId: string) => void;
  /** Lista pronta (testes/uso embutido); quando ausente busca pelo nome. */
  violations?: EmployeeViolation[];
}

/**
 * Infrações de segurança do colaborador no detalhe dele.
 *
 * Antes só existia a visão global (`ViolationsPage`) e a lista por jornada do
 * dia; a ficha do colaborador não mostrava o histórico de violações ligado ao
 * nome dele. Os dados vêm de `security_violations.employee_name`.
 */
export function EmployeeViolationsTab({ employeeName, onOpenViolation, violations }: Props) {
  const { data, isLoading, error } = useEmployeeViolations(violations ? undefined : employeeName);
  const lista = violations ?? data ?? [];
  const carregando = violations ? false : isLoading;
  const totais = countBySeverity(lista);

  if (carregando) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={56} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-card text-destructive rounded-lg border p-4 text-sm">
        Não foi possível carregar as infrações de {employeeName}.{" "}
        {error instanceof Error ? error.message : String(error)}
      </div>
    );
  }

  if (lista.length === 0) {
    return (
      <div className="bg-card rounded-lg border p-6 text-center">
        <ShieldAlert className="text-muted-foreground mx-auto mb-2 h-8 w-8" />
        <p className="text-foreground text-sm font-medium">Nenhuma infração registrada</p>
        <p className="text-muted-foreground text-xs">
          {employeeName} não possui violações de segurança no período consultado.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {(Object.keys(SEVERIDADE_LABEL) as SeverityKey[]).map((sev) => (
          <div key={sev} className="bg-card rounded-lg border p-4">
            <div className="text-muted-foreground text-xs">{SEVERIDADE_LABEL[sev]}</div>
            <div className="text-2xl font-bold">{totais[sev]}</div>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-lg border">
        <div className="flex items-center justify-between border-b p-4">
          <span className="text-sm font-semibold">Últimas infrações</span>
          <span className="text-muted-foreground text-xs">{lista.length} registro(s)</span>
        </div>
        <ul className="divide-y">
          {lista.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => onOpenViolation(v.id)}
                className="hover:bg-muted/50 flex w-full items-start gap-3 p-4 text-left transition-colors"
              >
                <AlertTriangle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-foreground text-sm font-medium">{v.policy_name}</span>
                    <Badge className={tone(v.severity)} variant="secondary">
                      {SEVERIDADE_LABEL[v.severity as SeverityKey] ?? v.severity}
                    </Badge>
                    <Badge variant="outline">
                      {STATUS_LABEL[v.status] ?? v.status}
                    </Badge>
                  </span>
                  <span className="text-muted-foreground block text-xs">
                    {v.violation_type} ·{" "}
                    {format(new Date(v.created_at), "dd/MM/yyyy HH:mm")}
                  </span>
                  {v.description && (
                    <span className="text-muted-foreground mt-1 line-clamp-2 block text-xs">
                      {v.description}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default EmployeeViolationsTab;
