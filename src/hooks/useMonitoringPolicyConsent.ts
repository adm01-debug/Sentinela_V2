import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/providers/AuthProvider";

/** Lista do que o agente instalado coleta, na mesma ordem publicada (E112). */
export const COLLECTED_ITEMS = [
  "Capturas de tela periodicas do aparelho corporativo",
  "Aplicativos e sites abertos durante a jornada",
  "Atividade e tempo de inatividade do aparelho",
  "Indicador de digitacao (se houve teclado ativo no periodo, sem guardar o conteudo)",
  "Transferencias de arquivo e acoes de prevencao a vazamento (DLP)",
  "Visualizacao ao vivo da tela quando solicitada pelo administrador",
  "Localizacao somente quando a empresa habilita e o funcionario autoriza",
] as const;

export interface MonitoringPolicyRow {
  id: string;
  company_id: string;
  version: string;
  collected_items: string[];
  published: boolean;
  published_at: string | null;
}

export interface MonitoringConsentRow {
  id: string;
  policy_id: string;
  policy_version: string;
  employee_name: string;
  signer_name: string;
  accepted_at: string;
  revoked_at: string | null;
  revoked_by: string | null;
}

const POLICY_KEY = ["monitoring-policy", "published"];
const CONSENTS_KEY = ["monitoring-policy", "consents"];

export function useMonitoringPolicyConsent() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id;
  // A empresa do usuario vem do servidor (a mesma funcao que as policies usam).
  const companyQuery = useQuery({
    queryKey: ["user-company", userId],
    enabled: Boolean(userId),
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<string | null> => {
      const { data, error } = await supabase.rpc("get_user_company_id", {
        _user_id: userId as string,
      });
      if (error) throw error;
      return (data as string | null) ?? null;
    },
  });
  const companyId = companyQuery.data ?? undefined;
  const enabled = Boolean(companyId);

  const policyQuery = useQuery({
    queryKey: POLICY_KEY,
    enabled,
    queryFn: async (): Promise<MonitoringPolicyRow | null> => {
      const { data, error } = await supabase
        .from("monitoring_policies")
        .select("id, company_id, version, collected_items, published, published_at")
        .eq("company_id", companyId as string)
        .eq("published", true)
        .order("published_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data as MonitoringPolicyRow | null) ?? null;
    },
  });

  const consentsQuery = useQuery({
    queryKey: CONSENTS_KEY,
    enabled,
    queryFn: async (): Promise<MonitoringConsentRow[]> => {
      const { data, error } = await supabase
        .from("monitoring_policy_consents")
        .select(
          "id, policy_id, policy_version, employee_name, signer_name, accepted_at, revoked_at, revoked_by"
        )
        .eq("company_id", companyId as string)
        .order("accepted_at", { ascending: false });
      if (error) throw error;
      return (data as MonitoringConsentRow[] | null) ?? [];
    },
  });

  const invalidar = () => {
    void queryClient.invalidateQueries({ queryKey: POLICY_KEY });
    void queryClient.invalidateQueries({ queryKey: CONSENTS_KEY });
  };

  const publishMutation = useMutation({
    mutationFn: async (input: { version: string; collectedItems: string[] }) => {
      const versao = input.version.trim();
      if (!versao) throw new Error("informe a versao da politica");
      const itens = input.collectedItems.map((i) => i.trim()).filter(Boolean);
      if (itens.length === 0) throw new Error("informe o que e coletado");
      // A versao anterior fica no historico (published=false), sem apagar.
      const { error: unpublishError } = await supabase
        .from("monitoring_policies")
        .update({ published: false })
        .eq("company_id", companyId as string)
        .eq("published", true);
      if (unpublishError) throw unpublishError;
      const { error } = await supabase.from("monitoring_policies").insert({
        company_id: companyId as string,
        version: versao,
        collected_items: itens,
        published: true,
        published_at: new Date().toISOString(),
        published_by: userId ?? null,
      });
      if (error) {
        // Volta a anterior a publicada se a nova nao entrou (ex.: versao repetida).
        await supabase
          .from("monitoring_policies")
          .update({ published: true })
          .eq("company_id", companyId as string)
          .eq("version", (policyQuery.data as MonitoringPolicyRow | null)?.version ?? "")
          .eq("published", false);
        throw error;
      }
    },
    onSuccess: invalidar,
  });

  const acceptMutation = useMutation({
    mutationFn: async (input: {
      policy: MonitoringPolicyRow;
      employeeName: string;
      signerName: string;
    }) => {
      const nome = input.employeeName.trim();
      const assinante = input.signerName.trim();
      if (!nome || !assinante) throw new Error("informe quem aceitou");
      // Um unico aceite vigente por empresa e versao: o repetido cai no
      // ON CONFLICT DO NOTHING e o historico anterior permanece.
      const { error } = await supabase.from("monitoring_policy_consents").upsert(
        {
          company_id: companyId as string,
          policy_id: input.policy.id,
          policy_version: input.policy.version,
          employee_name: nome,
          signer_name: assinante,
          actor_user_id: userId ?? null,
        },
        { onConflict: "company_id,policy_version", ignoreDuplicates: true }
      );
      if (error) throw error;
    },
    onSuccess: invalidar,
  });

  const revokeMutation = useMutation({
    mutationFn: async (consentId: string) => {
      // Funcao nova (migration 20270101030000): ainda fora dos tipos gerados do
      // Supabase; o cliente nao tem o nome ate o regenerate pos-deploy.
      const rpc = supabase.rpc as unknown as (
        fn: string,
        args: Record<string, unknown>
      ) => Promise<{ error: { message: string } | null }>;
      const { error } = await rpc("revogar_aceite_captura", { p_consent_id: consentId });
      if (error) throw error;
    },
    onSuccess: invalidar,
  });

  return {
    policy: policyQuery.data ?? null,
    consents: consentsQuery.data ?? [],
    companyId: companyId ?? null,
    isLoading: companyQuery.isLoading || policyQuery.isLoading || consentsQuery.isLoading,
    isError: companyQuery.isError || policyQuery.isError || consentsQuery.isError,
    isSaving: publishMutation.isPending || acceptMutation.isPending || revokeMutation.isPending,
    publishPolicy: publishMutation.mutateAsync,
    acceptPolicy: acceptMutation.mutateAsync,
    revokeConsent: revokeMutation.mutateAsync,
    refetch: () => {
      void policyQuery.refetch();
      void consentsQuery.refetch();
    },
  };
}
