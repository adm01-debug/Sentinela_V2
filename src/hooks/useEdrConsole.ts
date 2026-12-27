import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type EdrFornecedor = "crowdstrike" | "sentinelone" | "defender";
export type EdrAcao = "isolar_host" | "liberar_host" | "coletar_triagem" | "varrer_host";

export interface EdrConsole {
  id: string;
  company_id: string;
  fornecedor: EdrFornecedor;
  nome: string;
  endpoint: string;
  config: Record<string, unknown>;
  permite_isolamento: boolean;
  ativo: boolean;
  pausado_ate: string | null;
  falhas_consecutivas: number;
  ultimo_sucesso_em: string | null;
  ultimo_erro: string | null;
  ultimo_erro_em: string | null;
  dias_retroativos: number;
}

export interface EdrDeteccao {
  id: string;
  fornecedor: EdrFornecedor;
  hostname: string;
  host_id: string | null;
  severidade: string;
  severidade_caso: string;
  titulo: string;
  tecnica_mitre: string | null;
  ip_origem: string | null;
  ocorrida_em: string;
  correlacionada: boolean;
  violacao_ids: string[];
  motivo_correlacao: string | null;
}

export interface EdrAcaoRegistro {
  id: string;
  acao: EdrAcao;
  hostname: string;
  status: string;
  erro: string | null;
  motivo: string | null;
  solicitada_em: string;
}

export const FORNECEDOR_LABEL: Record<EdrFornecedor, string> = {
  crowdstrike: "CrowdStrike Falcon",
  sentinelone: "SentinelOne",
  defender: "Microsoft Defender",
};

export const ENDPOINT_PADRAO: Record<EdrFornecedor, string> = {
  crowdstrike: "https://api.crowdstrike.com",
  sentinelone: "https://usea1.sentinelone.net",
  defender: "https://graph.microsoft.com",
};

export function urlDaEdge(): string {
  const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? "";
  return base ? `${base.replace(/\/+$/, "")}/functions/v1/edr-sync` : "";
}

export function useEdrConsole(companyId: string | null) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const consolesQuery = useQuery({
    queryKey: ["edr-consoles", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("edr_consoles")
        .select(
          "id, company_id, fornecedor, nome, endpoint, config, permite_isolamento, ativo, pausado_ate, falhas_consecutivas, ultimo_sucesso_em, ultimo_erro, ultimo_erro_em, dias_retroativos"
        )
        .eq("company_id", companyId!)
        .order("nome");
      if (error) throw error;
      return (data ?? []) as unknown as EdrConsole[];
    },
  });

  const deteccoesQuery = useQuery({
    queryKey: ["edr-deteccoes", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("edr_deteccoes")
        .select(
          "id, fornecedor, hostname, host_id, severidade, severidade_caso, titulo, tecnica_mitre, ip_origem, ocorrida_em, correlacionada, violacao_ids, motivo_correlacao"
        )
        .eq("company_id", companyId!)
        .order("ocorrida_em", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as unknown as EdrDeteccao[];
    },
  });

  const acoesQuery = useQuery({
    queryKey: ["edr-acoes", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("edr_acoes")
        .select("id, acao, hostname, status, erro, motivo, solicitada_em")
        .eq("company_id", companyId!)
        .order("solicitada_em", { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []) as unknown as EdrAcaoRegistro[];
    },
  });

  async function chamarEdge(payload: Record<string, unknown>) {
    const { data, error } = await supabase.functions.invoke("edr-sync", { body: payload });
    if (error) throw new Error(error.message);
    if (data && typeof data === "object" && "error" in data && (data as { error: string }).error) {
      throw new Error((data as { error: string }).error);
    }
    return data as Record<string, unknown>;
  }

  const salvarConsole = useMutation({
    mutationFn: async (input: {
      id?: string;
      fornecedor: EdrFornecedor;
      nome: string;
      endpoint: string;
      credencial?: string;
      permite_isolamento: boolean;
      dias_retroativos: number;
    }) => {
      if (!companyId) throw new Error("sem_empresa");
      if (input.id) {
        const patch: Record<string, unknown> = {
          fornecedor: input.fornecedor,
          nome: input.nome,
          endpoint: input.endpoint,
          permite_isolamento: input.permite_isolamento,
          dias_retroativos: input.dias_retroativos,
          atualizado_em: new Date().toISOString(),
        };
        if (input.credencial && input.credencial.trim()) {
          patch.credenciais_cifradas = input.credencial.trim();
        }
        const { error } = await supabase.from("edr_consoles").update(patch).eq("id", input.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("edr_consoles").insert({
        company_id: companyId,
        fornecedor: input.fornecedor,
        nome: input.nome,
        endpoint: input.endpoint,
        credenciais_cifradas: input.credencial?.trim() || null,
        permite_isolamento: input.permite_isolamento,
        dias_retroativos: input.dias_retroativos,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["edr-consoles", companyId] });
      toast({ title: "Console salvo" });
    },
    onError: (e: Error) =>
      toast({ title: "Falha ao salvar", description: e.message, variant: "destructive" }),
  });

  const importar = useMutation({
    mutationFn: async (consoleId: string) =>
      chamarEdge({ modo: "importar", console_id: consoleId }),
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["edr-deteccoes", companyId] });
      void queryClient.invalidateQueries({ queryKey: ["edr-consoles", companyId] });
      toast({
        title: "Importacao concluida",
        description: `${Number(data.gravadas ?? 0)} deteccao(oes), ${Number(data.correlacionadas ?? 0)} correlacionada(s) com violacao.`,
      });
    },
    onError: (e: Error) =>
      toast({ title: "Falha na importacao", description: e.message, variant: "destructive" }),
  });

  const testar = useMutation({
    mutationFn: async (consoleId: string) => chamarEdge({ modo: "testar", console_id: consoleId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["edr-consoles", companyId] });
      toast({ title: "Conexao respondendo" });
    },
    onError: (e: Error) =>
      toast({ title: "Console nao respondeu", description: e.message, variant: "destructive" }),
  });

  const acionar = useMutation({
    mutationFn: async (input: {
      consoleId: string;
      acao: EdrAcao;
      hostname: string;
      hostId?: string | null;
      motivo?: string;
    }) =>
      chamarEdge({
        modo: "acionar",
        console_id: input.consoleId,
        acao: input.acao,
        hostname: input.hostname,
        host_id: input.hostId ?? null,
        motivo: input.motivo,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["edr-acoes", companyId] });
      toast({ title: "Acao enviada ao console" });
    },
    onError: (e: Error) =>
      toast({ title: "Console recusou a acao", description: e.message, variant: "destructive" }),
  });

  async function recarregar() {
    await Promise.all([consolesQuery.refetch(), deteccoesQuery.refetch(), acoesQuery.refetch()]);
  }

  return {
    consoles: consolesQuery.data ?? [],
    deteccoes: deteccoesQuery.data ?? [],
    acoes: acoesQuery.data ?? [],
    carregando: consolesQuery.isLoading || deteccoesQuery.isLoading || acoesQuery.isLoading,
    erro: consolesQuery.error ?? deteccoesQuery.error ?? acoesQuery.error,
    recarregar,
    salvarConsole,
    importar,
    testar,
    acionar,
  };
}
