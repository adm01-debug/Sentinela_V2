import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Policy {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: string;
  created_at: string;
}

export function usePolicies() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["security-policies"],
    queryFn: async (): Promise<Policy[]> => {
      const { data, error } = await supabase
        .from("security_policies")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      return (data ?? []).map((row: Record<string, unknown>): Policy => ({
        id: String(row.id ?? ""),
        name: String(row.name ?? ""),
        description: String(row.description ?? ""),
        enabled: (row.enabled as boolean | null) ?? true,
        category: String(row.category ?? ""),
        created_at: String(row.created_at ?? ""),
      }));
    },
    staleTime: 60_000,
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: string) => {
      const policy = (query.data ?? []).find((p) => p.id === id);
      if (!policy) throw new Error("Policy not found");
      const { error } = await supabase
        .from("security_policies")
        .update({ enabled: !policy.enabled })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["security-policies"] }),
  });

  const toggle = useCallback((id: string) => toggleMutation.mutate(id), [toggleMutation]);

  const remove = useCallback(
    async (id: string) => {
      const { error } = await supabase.from("security_policies").delete().eq("id", id);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["security-policies"] });
    },
    [queryClient]
  );

  const add = useCallback(
    async (name: string, description: string, _rules: string[] = []) => {
      const { data, error } = await supabase
        .from("security_policies")
        .insert({
          name,
          description,
          category: "general",
          enabled: true,
        })
        .select()
        .maybeSingle();
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ["security-policies"] });
      return data;
    },
    [queryClient]
  );

  return {
    policies: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    add,
    toggle,
    remove,
    refetch: query.refetch,
  };
}

// usePolicyAcknowledgments.ts e a implementacao completa (criar/editar/apagar
// politica, aceites, pendencias, estatisticas e pedido de aceite via push).
// Reexportar daqui evita duas fontes de verdade para security_policies e deixa
// quem ja importa usePolicies achar o resto pelo mesmo modulo.
export {
  useCreatePolicy,
  useDeletePolicy,
  usePendingAcknowledgments,
  usePolicyAcknowledgments,
  usePolicyStats,
  useRequestAcknowledgment,
  useUpdatePolicy,
} from "./usePolicyAcknowledgments";
export type {
  Policy as PolicyRecord,
  PolicyAcknowledgment,
  PolicyStats,
} from "./usePolicyAcknowledgments";
