import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

/**
 * Empresa do usuario logado. Fonte unica: `user_companies` (com fallback no
 * metadata da sessao). `profiles` nao tem `company_id` ? pedir la quebra a tela.
 */
export function useEmpresaDoUsuario() {
  const { user } = useAuth();
  return useQuery<string | null>({
    queryKey: ["empresa-do-usuario", user?.id],
    enabled: !!user?.id,
    staleTime: 300_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_companies")
        .select("company_id")
        .eq("user_id", user?.id as string)
        .maybeSingle();
      if (error) throw error;
      if (data?.company_id) return data.company_id as string;
      const { data: authUser } = await supabase.auth.getUser();
      return (authUser.user?.user_metadata?.company_id as string | undefined) ?? null;
    },
  });
}

import type { ColaboracaoPessoa } from "@/hooks/useIntegrationMining";

/**
 * Grau de colaboracao de uma pessoa: quantos pares distintos ela tem. Serve
 * para achar quem esta isolado — sinal de risco ao lado do risco de saida.
 */
export function grauDeColaboracao(p: ColaboracaoPessoa): number {
  return Number(p.pares ?? 0);
}
