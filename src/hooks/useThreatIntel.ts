import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ThreatIntelSettings {
  company_id: string;
  collection_id: string;
  collection_alias: string;
  collection_descricao: string;
  dias_padrao: number;
  compartilhamento_ativo: boolean;
  atualizado_em: string;
  atualizado_por: string | null;
}

export interface ThreatIntelResumo {
  violacoes: number;
  com_ip: number;
  com_host: number;
  sem_observavel: number;
}

/**
 * A collection e funcao determinista da empresa (mesma regra da edge em
 * `taxiiRules.ts`). Duplicado aqui porque a edge roda no Deno e nao pode
 * importar de `src/`; o teste de fiacao confere que as duas batem.
 */
export function collectionDaEmpresa(companyId: string): string {
  const limpo = companyId.replace(/[^0-9a-fA-F]/g, "").toLowerCase();
  return limpo.length >= 32 ? limpo.slice(0, 32) : limpo.padEnd(32, "0");
}

function numeroOuZero(valor: unknown): number {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/** O SQL devolve uma linha; o cliente as vezes entrega array. Normalizamos. */
export function normalizarResumo(bruto: unknown): ThreatIntelResumo {
  const linha = Array.isArray(bruto) ? bruto[0] : bruto;
  const r = (linha ?? {}) as Record<string, unknown>;
  return {
    violacoes: numeroOuZero(r.violacoes),
    com_ip: numeroOuZero(r.com_ip),
    com_host: numeroOuZero(r.com_host),
    sem_observavel: numeroOuZero(r.sem_observavel),
  };
}

/**
 * Quantas violacoes viram indicador de fato.
 *
 * Nao e `violacoes - sem_observavel`: uma linha pode ter IP invalido e host
 * valido ao mesmo tempo, e nesse caso ela gera indicador. Contar por
 * subtracao subestimava a entrega.
 */
export function comIndicador(r: ThreatIntelResumo): number {
  return Math.max(0, r.violacoes - r.sem_observavel);
}

export function urlDaCollection(companyId: string, base?: string): string {
  const raiz = (base ?? import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/$/, "");
  return `${raiz}/functions/v1/stix-taxii/collections/${collectionDaEmpresa(companyId)}`;
}

async function empresaDoUsuario(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user?.id ?? null;
  if (!userId) return null;
  const { data: companyId } = await supabase.rpc("get_user_company_id", { _user_id: userId });
  return typeof companyId === "string" && companyId ? companyId : null;
}

function inicioJanela(dias: number): string {
  return new Date(Date.now() - dias * 86_400_000).toISOString();
}

export function useThreatIntel() {
  const queryClient = useQueryClient();

  const config = useQuery({
    queryKey: ["threat-intel-settings"],
    queryFn: async (): Promise<{
      companyId: string | null;
      settings: ThreatIntelSettings | null;
    }> => {
      const companyId = await empresaDoUsuario();
      if (!companyId) return { companyId: null, settings: null };
      const { data, error } = await supabase
        .from("threat_intel_settings")
        .select("*")
        .eq("company_id", companyId)
        .maybeSingle();
      if (error) throw error;
      return { companyId, settings: (data as ThreatIntelSettings | null) ?? null };
    },
  });

  const companyId = config.data?.companyId ?? null;
  const settings = config.data?.settings ?? null;

  const resumo = useQuery({
    queryKey: ["threat-intel-resumo", companyId, settings?.dias_padrao],
    enabled: Boolean(companyId),
    queryFn: async (): Promise<ThreatIntelResumo> => {
      const agora = new Date().toISOString();
      const { data, error } = await supabase.rpc("threat_intel_resumo", {
        p_company_id: companyId!,
        p_de: inicioJanela(settings?.dias_padrao ?? 30),
        p_ate: agora,
      });
      if (error) throw error;
      return normalizarResumo(data);
    },
  });

  const salvar = useMutation({
    mutationFn: async (mudanca: {
      compartilhamento_ativo?: boolean;
      dias_padrao?: number;
      collection_alias?: string;
      collection_descricao?: string;
    }) => {
      if (!companyId) throw new Error("Usuário sem empresa vinculada");
      // O upsert so existe para criar a linha na primeira vez; o admin da
      // empresa pode ligar/desligar sem depender de suporte.
      const { error } = await supabase.from("threat_intel_settings").upsert(
        {
          company_id: companyId,
          collection_id: collectionDaEmpresa(companyId),
          atualizado_em: new Date().toISOString(),
          ...mudanca,
        },
        { onConflict: "company_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["threat-intel-settings"] });
      void queryClient.invalidateQueries({ queryKey: ["threat-intel-resumo"] });
    },
  });

  const alternar = useCallback(
    (ativo: boolean) => salvar.mutateAsync({ compartilhamento_ativo: ativo }),
    [salvar]
  );

  return {
    companyId,
    settings,
    resumo: resumo.data ?? null,
    urlCollection: companyId ? urlDaCollection(companyId) : null,
    isLoading: config.isLoading || resumo.isLoading,
    isError: config.isError || resumo.isError,
    error: (config.error ?? resumo.error) as Error | null,
    refetch: () => {
      void config.refetch();
      void resumo.refetch();
    },
    salvar,
    alternar,
  };
}
