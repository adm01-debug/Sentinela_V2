import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Infracoes de seguranca registradas para um colaborador.
 *
 * `security_violations` nao guarda o id do colaborador: o vinculo e feito pelo
 * nome (`employee_name`). O hook devolve a lista para a aba de infracoes do
 * detalhe do colaborador; o detalhe de cada uma continua no
 * `ViolationDetailDialog` (mesma tela usada na jornada do dia).
 */
export interface EmployeeViolation {
  id: string;
  employee_name: string;
  policy_name: string;
  violation_type: string;
  severity: string;
  description: string | null;
  status: string;
  created_at: string;
}

export const SEVERIDADES_VIOLACAO = ["critical", "high", "medium", "low"] as const;
export type SeverityKey = (typeof SEVERIDADES_VIOLACAO)[number];

export function countBySeverity(violations: EmployeeViolation[]): Record<SeverityKey, number> {
  const totais: Record<SeverityKey, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const v of violations) {
    if ((SEVERIDADES_VIOLACAO as readonly string[]).includes(v.severity)) {
      totais[v.severity as SeverityKey] += 1;
    }
  }
  return totais;
}

export function useEmployeeViolations(employeeName?: string, limit = 20) {
  return useQuery({
    queryKey: ["employee-violations", employeeName, limit],
    queryFn: async (): Promise<EmployeeViolation[]> => {
      if (!employeeName) return [];
      const { data, error } = await supabase
        .from("security_violations")
        .select(
          "id, employee_name, policy_name, violation_type, severity, description, status, created_at",
        )
        .eq("employee_name", employeeName)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as EmployeeViolation[];
    },
    enabled: !!employeeName,
  });
}
