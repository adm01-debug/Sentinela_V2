import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { queryKeys, queryPresets } from "@/lib/queryClient";

export interface OvertimeRequest {
  id: string;
  employee_id: string;
  requested_date: string;
  start_time: string;
  end_time: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  approved_by?: string;
  created_at: string;
  employee?: { name: string } | null;
}

// Contador de solicitacoes de hora extra pendentes. A aprovacao/rejeicao
// fica em `useReviewOvertimeRequest` (useOvertimeRequests.ts), que tambem
// invalida esta chave.
export function useOvertimeNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications.overtime(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("overtime_requests")
        .select("*, employee:employees(name)")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as OvertimeRequest[];
    },
    ...queryPresets.list,
  });
}
