import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Historico de alteracoes de um colaborador, lido de `settings_audit_log`
 * (a trilha oficial, alimentada por trigger em employees/teams/user_roles etc.).
 *
 * A versao anterior devolvia `[]` fixo com o comentario "table may not exist":
 * a aba Timeline do detalhe do colaborador ficava sempre vazia. A tabela que o
 * nome sugeria (`activity_logs`) e trilha obsoleta - ver o COMMENT registrado na
 * migration 20261127090000 e usar `audit_logs`/`settings_audit_log`.
 *
 * `date` e opcional: sem data devolve o historico recente do colaborador;
 * com data, filtra aquele dia (fuso de Sao Paulo, como o resto do app).
 */
export interface TimelineEntry {
  id: string;
  created_at: string;
  action: string;
  entity_type: string;
  user_email: string;
}

export function useActivityTimeline(employeeId: string, date?: string) {
  return useQuery({
    queryKey: ["activity-timeline", employeeId, date ?? "recente"],
    queryFn: async (): Promise<TimelineEntry[]> => {
      let query = supabase
        .from("settings_audit_log")
        .select("id, created_at, action, entity_type, user_email")
        .eq("entity_type", "employees")
        .eq("entity_id", employeeId)
        .order("created_at", { ascending: false })
        .limit(100);

      if (date) {
        const inicio = new Date(`${date}T00:00:00-03:00`).toISOString();
        const fim = new Date(`${date}T23:59:59.999-03:00`).toISOString();
        query = query.gte("created_at", inicio).lte("created_at", fim);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!employeeId,
  });
}
