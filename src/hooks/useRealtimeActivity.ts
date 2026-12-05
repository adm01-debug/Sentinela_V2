import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { queryKeys, queryPresets, REFETCH_INTERVALS } from "@/lib/queryClient";

// `activity_logs` e trilha obsoleta - a migration 20261127090000 registra que a
// oficial e `settings_audit_log`/`audit_logs`. As duas consultas abaixo foram
// movidas para a trilha oficial; sem isso elas sempre voltavam vazias.

export interface RealtimeActivity {
  id: string;
  user_id: string | null;
  user_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
}

export function useRealtimeActivity(limit = 50) {
  return useQuery({
    queryKey: queryKeys.activity.realtime(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("settings_audit_log")
        .select("id, created_at, action, entity_type, entity_id, user_id, user_email")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data as unknown as RealtimeActivity[];
    },
    ...queryPresets.realtime,
    refetchInterval: REFETCH_INTERVALS.REALTIME,
  });
}

export function useEmployeeActivity(entityId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.activity.employee(entityId || ""),
    queryFn: async () => {
      if (!entityId) return [];

      const { data, error } = await supabase
        .from("settings_audit_log")
        .select("id, created_at, action, entity_type, entity_id, user_id, user_email")
        .eq("entity_id", entityId)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      return data as unknown as RealtimeActivity[];
    },
    enabled: !!entityId,
    ...queryPresets.list,
  });
}
