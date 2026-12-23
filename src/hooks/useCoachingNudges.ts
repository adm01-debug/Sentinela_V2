import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type NudgeTom = "pausa" | "foco" | "conversa";

export interface CoachingNudge {
  id: string;
  company_id: string;
  employee_id: string;
  nudge_id: NudgeTom;
  tom: NudgeTom;
  titulo: string;
  mensagem: string;
  acao: string;
  prioridade: number;
  ja_enviado_at: string | null;
  resolvido_at: string | null;
  created_at: string;
  updated_at: string;
}

export const TOM_LABEL: Record<NudgeTom, string> = {
  pausa: "Pausa",
  foco: "Foco",
  conversa: "Conversa",
};

/** Empresa do usuario logado, lida do proprio perfil (multitenant por RLS). */
export function useEmpresaDoUsuario() {
  return useQuery<string | null>({
    queryKey: ["empresa-do-usuario"],
    staleTime: 300_000,
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("company_id")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data?.company_id ?? null;
    },
  });
}

export function useCoachingNudges(companyId: string | null) {
  return useQuery<CoachingNudge[]>({
    queryKey: ["coaching-nudges", companyId],
    enabled: !!companyId,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coaching_nudges")
        .select("*")
        .eq("company_id", companyId as string)
        .order("prioridade", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as CoachingNudge[];
    },
  });
}

export function useResolverNudge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, resolvido }: { id: string; resolvido: boolean }) => {
      const { error } = await supabase
        .from("coaching_nudges")
        .update({ resolvido_at: resolvido ? new Date().toISOString() : null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, v) => {
      void qc.invalidateQueries({ queryKey: ["coaching-nudges"] });
      toast.success(v.resolvido ? "Nudge marcado como tratado" : "Nudge reaberto");
    },
    onError: (e: Error) => toast.error(`Nao foi possivel atualizar: ${e.message}`),
  });
}

/** Contagem de abertos por tom — o resumo do topo da tela. */
export function resumoPorTom(nudges: CoachingNudge[]): Record<NudgeTom, number> {
  const base: Record<NudgeTom, number> = { pausa: 0, foco: 0, conversa: 0 };
  for (const n of nudges) {
    if (n.resolvido_at) continue;
    base[n.tom] += 1;
  }
  return base;
}
