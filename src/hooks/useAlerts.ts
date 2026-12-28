import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { violationTypeLabel } from "@/lib/violation-labels";

export const useAlerts = (filters?: { severity?: string; acknowledged?: boolean }) => {
  return useQuery({
    queryKey: ["alerts", filters],
    queryFn: async () => {
      let query = supabase
        .from("security_violations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (filters?.severity) query = query.eq("severity", filters.severity);
      const { data, error } = await query;
      if (error) throw error;
      const mapped = (data || []).map((row: Record<string, unknown>) => ({
        id: row.id,
        title: row.policy_name ?? violationTypeLabel(row.violation_type as string),
        message: row.description ?? "",
        severity: row.severity,
        acknowledged: !!row.read,
        createdAt: row.created_at,
        ...row,
        // security_violations guarda o nome do funcionario na propria linha.
        employeeName: (row.employee_name as string | null) ?? undefined,
      }));
      return { data: mapped, total: mapped.length };
    },
  });
};

export const useAlert = (id: string) => {
  return useQuery({
    queryKey: ["alert", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("security_violations")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return {
        id: data.id,
        title: data.policy_name ?? violationTypeLabel(data.violation_type as string),
        message: data.description ?? "",
        severity: data.severity,
        acknowledged: !!data.read,
        createdAt: data.created_at,
        ...data,
        employeeName: data.employee_name ?? undefined,
      };
    },
    enabled: !!id,
  });
};

export const useAcknowledgeAlert = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("security_violations")
        .update({ read: true })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      // O alerta aberto na tela de detalhe tambem precisa refletir o reconhecimento.
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      queryClient.invalidateQueries({ queryKey: ["alert"] });
      toast.success("Alerta reconhecido");
    },
    onError: (error: Error) =>
      toast.error(`Nao foi possivel reconhecer o alerta: ${error.message}`),
  });
};

export const useAcknowledgeAllAlerts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("security_violations")
        .update({ read: true })
        .eq("read", false);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      queryClient.invalidateQueries({ queryKey: ["alert"] });
      toast.success("Todos os alertas pendentes foram reconhecidos");
    },
    onError: (error: Error) => toast.error(`Nao foi possivel reconhecer todos: ${error.message}`),
  });
};

export const useAlertRules = () => {
  return useQuery({
    queryKey: ["alert-rules"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("violation_rules")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });
};
