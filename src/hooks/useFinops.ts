import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

/**
 * Residencia de dados (multi-region) e FinOps por empresa.
 *
 * Por que existe: `docs/ROADMAP_2026.md` (Q4, Enterprise Platform P2) promete
 * `company_regions` (BR/US/EU) com data residency auditavel e um painel
 * `/admin/finops` com custo por funcionario (storage + AI + edge). Nada disso
 * existia; o custo so era conhecido pela fatura da Supabase.
 *
 * O calculo e feito no banco (`get_company_finops`): o front nao recalcula
 * preco, senao cada tela mostraria um numero diferente. As fontes de volume sao
 * `recording_chunks.size_bytes`, `ai_analysis_reports` e `edge_function_logs`.
 */

export interface DataRegion {
  code: string;
  name: string;
  storage_endpoint: string | null;
  legal_basis: string | null;
  is_active: boolean;
}

export interface CompanyRegion {
  id: string;
  company_id: string;
  region_code: string;
  bucket_id: string | null;
  is_default: boolean;
  notes: string | null;
}

export interface RegionHistoryRow {
  id: string;
  company_id: string;
  region_code: string;
  bucket_id: string | null;
  changed_at: string;
  reason: string | null;
}

export interface FinopsResult {
  company_id: string;
  period_from: string;
  period_to: string;
  storage_bytes: number;
  storage_usd: number;
  ai_analyses: number;
  ai_usd: number;
  edge_invocations: number;
  edge_usd: number;
  total_usd: number;
  headcount: number;
  cost_per_employee_usd: number;
  rates: { storage: number; ai: number; edge: number };
  top_storage_by_employee: Array<{
    employee_name: string;
    storage_bytes: number;
    cost_usd: number;
  }>;
}

export interface FinopsSnapshot {
  id: string;
  period_start: string;
  total_usd: number;
  cost_per_employee_usd: number;
  headcount: number;
}

const keys = {
  regions: ["finops", "regions"] as const,
  companyRegions: (companyId: string | null) => ["finops", "company-regions", companyId] as const,
  history: (companyId: string | null) => ["finops", "history", companyId] as const,
  cost: (companyId: string | null, from: string, to: string) =>
    ["finops", "cost", companyId, from, to] as const,
  snapshots: (companyId: string | null) => ["finops", "snapshots", companyId] as const,
};

export function useDataRegions() {
  return useQuery({
    queryKey: keys.regions,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<DataRegion[]> => {
      const { data, error } = await supabase
        .from("data_regions")
        .select("code, name, storage_endpoint, legal_basis, is_active")
        .eq("is_active", true)
        .order("code");
      if (error) throw error;
      return (data ?? []) as DataRegion[];
    },
  });
}

export function useCompanyRegions(companyId: string | null) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const regionsQuery = useDataRegions();

  const companyRegionsQuery = useQuery({
    queryKey: keys.companyRegions(companyId),
    enabled: Boolean(companyId),
    queryFn: async (): Promise<CompanyRegion[]> => {
      const { data, error } = await supabase
        .from("company_regions")
        .select("id, company_id, region_code, bucket_id, is_default, notes")
        .eq("company_id", companyId as string)
        .order("created_at");
      if (error) throw error;
      return (data ?? []) as CompanyRegion[];
    },
  });

  const historyQuery = useQuery({
    queryKey: keys.history(companyId),
    enabled: Boolean(companyId),
    queryFn: async (): Promise<RegionHistoryRow[]> => {
      const { data, error } = await supabase
        .from("company_region_history")
        .select("id, company_id, region_code, bucket_id, changed_at, reason")
        .eq("company_id", companyId as string)
        .order("changed_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as RegionHistoryRow[];
    },
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: keys.companyRegions(companyId) });
    void queryClient.invalidateQueries({ queryKey: keys.history(companyId) });
  };

  const saveRegion = useMutation({
    mutationFn: async (input: {
      regionCode: string;
      bucketId: string | null;
      isDefault: boolean;
      notes?: string;
    }) => {
      if (!companyId) throw new Error("Selecione a empresa antes de definir a região.");

      // Um bucket tem uma regiao so: upsert pela chave (company_id, bucket_id).
      if (input.isDefault) {
        await supabase
          .from("company_regions")
          .update({ is_default: false })
          .eq("company_id", companyId)
          .eq("is_default", true);
      }

      const { error } = await supabase.from("company_regions").upsert(
        {
          company_id: companyId,
          region_code: input.regionCode,
          bucket_id: input.bucketId,
          is_default: input.isDefault,
          notes: input.notes ?? null,
        },
        { onConflict: "company_id,bucket_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast({ title: "Região salva", description: "O roteamento de uploads usa a nova região." });
    },
    onError: (error: Error) => {
      toast({
        title: "Não foi possível salvar a região",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeRegion = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("company_regions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast({ title: "Região removida", description: "A empresa volta a usar a região padrão." });
    },
    onError: (error: Error) => {
      toast({
        title: "Não foi possível remover",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    regions: regionsQuery.data ?? [],
    companyRegions: companyRegionsQuery.data ?? [],
    history: historyQuery.data ?? [],
    isLoading: regionsQuery.isLoading || companyRegionsQuery.isLoading,
    isError: regionsQuery.isError || companyRegionsQuery.isError,
    error: regionsQuery.error ?? companyRegionsQuery.error,
    refetch: async () => {
      await Promise.all([regionsQuery.refetch(), companyRegionsQuery.refetch()]);
    },
    saveRegion,
    removeRegion,
  };
}

export function useCompanyFinops(companyId: string | null, from: string, to: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const costQuery = useQuery({
    queryKey: keys.cost(companyId, from, to),
    enabled: Boolean(companyId),
    queryFn: async (): Promise<FinopsResult> => {
      const { data, error } = await supabase.rpc("get_company_finops", {
        _company_id: companyId as string,
        _from: from,
        _to: to,
      });
      if (error) throw error;
      return data as unknown as FinopsResult;
    },
  });

  const snapshotsQuery = useQuery({
    queryKey: keys.snapshots(companyId),
    enabled: Boolean(companyId),
    queryFn: async (): Promise<FinopsSnapshot[]> => {
      const { data, error } = await supabase
        .from("finops_monthly_snapshots")
        .select("id, period_start, total_usd, cost_per_employee_usd, headcount")
        .eq("company_id", companyId as string)
        .order("period_start", { ascending: false })
        .limit(12);
      if (error) throw error;
      return (data ?? []) as FinopsSnapshot[];
    },
  });

  const closePeriod = useMutation({
    mutationFn: async () => {
      if (!companyId) throw new Error("Selecione a empresa antes de fechar o mes.");
      const start = `${from.slice(0, 7)}-01`;
      const { error } = await supabase.rpc("snapshot_company_finops", {
        _company_id: companyId,
        _period_start: start,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.snapshots(companyId) });
      toast({ title: "Mes fechado", description: "O valor entrou no histórico mensal." });
    },
    onError: (error: Error) => {
      toast({
        title: "Não foi possível fechar o mes",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const data = costQuery.data ?? null;

  return {
    data,
    snapshots: snapshotsQuery.data ?? [],
    isLoading: costQuery.isLoading,
    isError: costQuery.isError,
    error: costQuery.error as Error | null,
    refetch: costQuery.refetch,
    closePeriod,
  };
}
