import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export type PlanKey = "free" | "starter" | "professional" | "enterprise";
export type PlanRequestStatus = "pending" | "contacted" | "approved" | "rejected" | "cancelled";

export interface PlanChangeRequest {
  id: string;
  user_id: string;
  company_id: string | null;
  requested_plan: PlanKey;
  current_plan: string | null;
  notes: string | null;
  status: PlanRequestStatus;
  admin_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export const PLAN_REQUEST_STATUS_LABEL: Record<PlanRequestStatus, string> = {
  pending: "Aguardando contato",
  contacted: "Em contato",
  approved: "Aprovada",
  rejected: "Recusada",
  cancelled: "Cancelada",
};

// Indice unico parcial em plan_change_requests deixa so um pedido pendente
// por usuario; 23505 = ja existe, o segundo clique reaproveita o pedido.
const PENDING_UNIQUE_VIOLATION = "23505";

export const planChangeRequestKeys = {
  all: ["plan-change-requests"] as const,
  mine: (userId?: string) => [...planChangeRequestKeys.all, "mine", userId] as const,
  admin: (status: "all" | PlanRequestStatus) =>
    [...planChangeRequestKeys.all, "admin", status] as const,
};

interface RequestPlanChangeArgs {
  plan: PlanKey;
  currentPlan: PlanKey | null;
  notes?: string;
}

interface ReviewPlanRequestArgs {
  id: string;
  status: Exclude<PlanRequestStatus, "cancelled">;
  adminNotes?: string;
  reviewerId?: string;
}

export function usePlanChangeRequests() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const requestsQuery = useQuery({
    queryKey: planChangeRequestKeys.mine(user?.id),
    enabled: Boolean(user?.id),
    queryFn: async (): Promise<PlanChangeRequest[]> => {
      const { data, error } = await supabase
        .from("plan_change_requests")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as PlanChangeRequest[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: planChangeRequestKeys.all });

  const requestMutation = useMutation({
    mutationFn: async ({ plan, currentPlan, notes }: RequestPlanChangeArgs) => {
      if (!user?.id) throw new Error("Entre na sua conta para solicitar mudanca de plano.");
      // `profiles` nao tem `company_id` (o vinculo mora em `user_companies`).
      const { data: link } = await supabase
        .from("user_companies")
        .select("company_id")
        .eq("user_id", user.id)
        .maybeSingle();
      const { data, error } = await supabase
        .from("plan_change_requests")
        .insert({
          user_id: user.id,
          company_id: (link as { company_id?: string | null } | null)?.company_id ?? null,
          requested_plan: plan,
          current_plan: currentPlan,
          notes: notes?.trim() ? notes.trim() : null,
        })
        .select("*")
        .single();
      if (error) throw error;
      return data as PlanChangeRequest;
    },
    onSuccess: () => {
      toast({
        title: "Solicitacao registrada",
        description: "Nossa equipe comercial entra em contato sobre o novo plano.",
      });
    },
    onError: (error: Error & { code?: string }) => {
      if (error.code === PENDING_UNIQUE_VIOLATION) {
        toast({
          title: "Solicitacao ja registrada",
          description: "Voce ja tem um pedido em aberto. Nossa equipe vai entrar em contato.",
        });
      } else {
        toast({
          title: "Nao foi possivel registrar a solicitacao",
          description: error.message,
          variant: "destructive",
        });
      }
    },
    onSettled: invalidate,
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      // Filtro por status = pending: pedido ja tratado nao e sobrescrito.
      const { data, error } = await supabase
        .from("plan_change_requests")
        .update({ status: "cancelled" })
        .eq("id", id)
        .eq("status", "pending")
        .select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("Este pedido nao esta mais em aberto.");
    },
    onSuccess: () => toast({ title: "Solicitacao cancelada" }),
    onError: (error: Error) =>
      toast({
        title: "Nao foi possivel cancelar",
        description: error.message,
        variant: "destructive",
      }),
    onSettled: invalidate,
  });

  const requests = requestsQuery.data ?? [];

  return {
    requests,
    pendingRequest: requests.find((r) => r.status === "pending") ?? null,
    isLoading: requestsQuery.isLoading,
    error: requestsQuery.error ? (requestsQuery.error as Error).message : null,
    isSubmitting: requestMutation.isPending || cancelMutation.isPending,
    requestPlanChange: (args: RequestPlanChangeArgs) => requestMutation.mutateAsync(args),
    cancelRequest: (id: string) => cancelMutation.mutateAsync(id),
    refresh: async () => {
      await requestsQuery.refetch();
    },
  };
}

export function useAdminPlanChangeRequests(status: "all" | PlanRequestStatus) {
  return useQuery({
    queryKey: planChangeRequestKeys.admin(status),
    queryFn: async (): Promise<PlanChangeRequest[]> => {
      let query = supabase
        .from("plan_change_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
      if (status !== "all") query = query.eq("status", status);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as PlanChangeRequest[];
    },
  });
}

export function useReviewPlanChangeRequest() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status, adminNotes, reviewerId }: ReviewPlanRequestArgs) => {
      const { error } = await supabase
        .from("plan_change_requests")
        .update({
          status,
          admin_notes: adminNotes?.trim() ? adminNotes.trim() : null,
          reviewed_by: reviewerId ?? null,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "Solicitacao atualizada" });
      queryClient.invalidateQueries({ queryKey: planChangeRequestKeys.all });
    },
    onError: (error: Error) =>
      toast({
        title: "Nao foi possivel atualizar",
        description: error.message,
        variant: "destructive",
      }),
  });
}

export default usePlanChangeRequests;
