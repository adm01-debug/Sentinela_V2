import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type FeedbackCategory = "geral" | "bug" | "sugestao" | "elogio";

export interface FeedbackInput {
  rating: number;
  message?: string;
  category?: FeedbackCategory;
}

/**
 * Resolve a empresa do usuario logado.
 *
 * Mesmo caminho de `DLPPoliciesPage.tsx`: `user_companies` primeiro, depois
 * `auth.users.user_metadata.company_id`. Sem empresa nao ha como gravar —
 * a policy de INSERT exige `user_in_company`.
 */
async function resolveCompanyId(userId: string): Promise<string | null> {
  const { data } = await supabase
    .from("user_companies")
    .select("company_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (data?.company_id) return data.company_id;

  const { data: authUser } = await supabase.auth.getUser();
  return (authUser.user?.user_metadata?.company_id as string | undefined) ?? null;
}

/**
 * Envia o feedback do usuario para `product_feedback`.
 */
export function useSendFeedback() {
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: FeedbackInput) => {
      if (!user?.id) {
        throw new Error("Sessao expirada. Entre novamente para enviar o feedback.");
      }
      if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
        throw new Error("Escolha uma nota de 1 a 5 estrelas.");
      }
      const companyId = await resolveCompanyId(user.id);
      if (!companyId) {
        throw new Error("Nao foi possivel identificar sua empresa.");
      }

      const { error } = await supabase.from("product_feedback").insert({
        company_id: companyId,
        user_id: user.id,
        rating: input.rating,
        category: input.category ?? "geral",
        message: input.message?.trim() || null,
        page_path: typeof window !== "undefined" ? window.location.pathname : null,
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 500) : null,
      });
      if (error) throw error;
      return true;
    },
    // O painel de feedback mostra o erro no proprio formulario.
    meta: { silent: true },
  });
}
