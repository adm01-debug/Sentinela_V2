import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type CollaborationProvider = "slack" | "teams" | "jira" | "salesforce" | "o365";

/** Linha da rede: uma aresta entre duas pessoas. */
export interface ColaboracaoPar {
  pessoa_a: string;
  pessoa_b: string;
  eventos: number;
  canais: number;
  provedores: string[];
  minutos: number;
  ultima_interacao: string;
}

/** Linha do perfil: quantas pessoas e canais um funcionário toca no periodo. */
export interface ColaboracaoPessoa {
  pessoa: string;
  eventos: number;
  pares: number;
  provedores: string[];
  minutos: number;
  minutos_fora_expediente: number;
  pct_fora_expediente: number | null;
  primeira: string;
  ultima: string;
}

export interface CollaborationSettings {
  retention_days: number;
  fora_do_expediente: boolean;
  min_eventos_por_par: number;
}

export interface CollaborationConnector {
  id: string;
  company_id: string;
  provider: CollaborationProvider;
  label: string | null;
  secret_ref: string | null;
  enabled: boolean;
  last_sync_at: string | null;
}

export const PROVIDER_LABEL: Record<CollaborationProvider, string> = {
  slack: "Slack",
  teams: "Microsoft Teams",
  jira: "Jira",
  salesforce: "Salesforce",
  o365: "Microsoft 365",
};

export const PROVIDERS: CollaborationProvider[] = ["slack", "teams", "jira", "salesforce", "o365"];

/** Data local no formato ISO (yyyy-mm-dd), sem o deslocamento de UTC. */
export function diaLocal(d: Date): string {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function janelaPadrao(dias: number): { de: string; ate: string } {
  const ate = new Date();
  const de = new Date();
  de.setDate(de.getDate() - Math.max(0, dias - 1));
  return { de: diaLocal(de), ate: diaLocal(ate) };
}

/**
 * Rede de colaboracao do periodo: quem falou com quem, por quantos canais e
 * quanto tempo. O calculo e do banco (`collaboration_network`) — a tela nao
 * agrega nada por conta propria.
 */
export function useCollaborationNetwork(companyId: string | null, de: string, ate: string) {
  return useQuery<ColaboracaoPar[]>({
    queryKey: ["collaboration-network", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("collaboration_network", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return ((data ?? []) as ColaboracaoPar[]).map((linha) => ({
        ...linha,
        eventos: Number(linha.eventos ?? 0),
        canais: Number(linha.canais ?? 0),
        minutos: Number(linha.minutos ?? 0),
        provedores: linha.provedores ?? [],
      }));
    },
  });
}

export function useCollaborationPeople(companyId: string | null, de: string, ate: string) {
  return useQuery<ColaboracaoPessoa[]>({
    queryKey: ["collaboration-people", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("collaboration_people", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return ((data ?? []) as ColaboracaoPessoa[]).map((linha) => ({
        ...linha,
        eventos: Number(linha.eventos ?? 0),
        pares: Number(linha.pares ?? 0),
        minutos: Number(linha.minutos ?? 0),
        minutos_fora_expediente: Number(linha.minutos_fora_expediente ?? 0),
        pct_fora_expediente:
          linha.pct_fora_expediente === null || linha.pct_fora_expediente === undefined
            ? null
            : Number(linha.pct_fora_expediente),
        provedores: linha.provedores ?? [],
      }));
    },
  });
}

export function useCollaborationSettings(companyId: string | null) {
  return useQuery<CollaborationSettings>({
    queryKey: ["collaboration-settings", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("collaboration_settings_for", {
        _company_id: companyId as string,
      });
      if (error) throw error;
      const linha = Array.isArray(data) ? data[0] : data;
      return {
        retention_days: Number(linha?.retention_days ?? 180),
        fora_do_expediente: Boolean(linha?.fora_do_expediente ?? true),
        min_eventos_por_par: Number(linha?.min_eventos_por_par ?? 3),
      };
    },
  });
}

export function useSaveCollaborationSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CollaborationSettings & { company_id: string }) => {
      const { error } = await supabase.from("collaboration_settings").upsert(
        {
          company_id: input.company_id,
          retention_days: input.retention_days,
          fora_do_expediente: input.fora_do_expediente,
          min_eventos_por_par: input.min_eventos_por_par,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "company_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["collaboration-settings"] });
    },
  });
}

export function useCollaborationConnectors(companyId: string | null) {
  return useQuery<CollaborationConnector[]>({
    queryKey: ["collaboration-connectors", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("collaboration_connectors")
        .select("id, company_id, provider, label, secret_ref, enabled, last_sync_at")
        .eq("company_id", companyId as string)
        .order("provider");
      if (error) throw error;
      return (data ?? []) as CollaborationConnector[];
    },
  });
}

/**
 * Liga/desliga um conector. O token da ferramenta nunca vem para a tela: aqui
 * so se registra o NOME do secret que a edge usa.
 *
 * O upsert e por (company_id, provider) porque `label` e anulavel: `ON CONFLICT`
 * em coluna NULL nunca conflita, e cada gravacao criaria uma linha nova.
 */
export function useSaveConnector() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      company_id: string;
      provider: CollaborationProvider;
      secret_ref: string;
      enabled: boolean;
      label?: string | null;
    }) => {
      const secretRef = input.secret_ref.trim() || null;
      const { data: atual, error: erroLeitura } = await supabase
        .from("collaboration_connectors")
        .select("id")
        .eq("company_id", input.company_id)
        .eq("provider", input.provider)
        .limit(1)
        .maybeSingle();
      if (erroLeitura) throw erroLeitura;

      if (atual?.id) {
        const { error } = await supabase
          .from("collaboration_connectors")
          .update({ secret_ref: secretRef, enabled: input.enabled })
          .eq("id", atual.id);
        if (error) throw error;
        return;
      }

      const { error } = await supabase.from("collaboration_connectors").insert({
        company_id: input.company_id,
        provider: input.provider,
        label: input.label ?? null,
        secret_ref: secretRef,
        enabled: input.enabled,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["collaboration-connectors"] });
    },
  });
}

/** Empresa do usuario logado (user_companies, com fallback no metadata). */
export function useEmpresaDoUsuario() {
  const { user } = useAuth();
  return useQuery<string | null>({
    queryKey: ["collaboration-empresa", user?.id],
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

/**
 * Grau de colaboracao de uma pessoa: quantos pares distintos ela tem. Serve
 * para achar quem esta isolado — sinal de risco ao lado do risco de saida.
 */
export function grauDeColaboracao(p: ColaboracaoPessoa): number {
  return Number(p.pares ?? 0);
}

export function formatarMinutos(min: number | null): string {
  if (min === null || Number.isNaN(min)) return "—";
  const abs = Math.abs(min);
  if (abs < 60) return `${Math.round(abs)}min`;
  const h = abs / 60;
  if (h < 48) return `${h.toFixed(1).replace(".0", "")}h`;
  return `${(h / 24).toFixed(1).replace(".0", "")}d`;
}
