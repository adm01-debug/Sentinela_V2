import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { queryKeys } from "@/lib/queryClient";

export interface RateLimitLog {
  id: string;
  identifier: string;
  identifier_type: string;
  endpoint: string;
  request_count: number | null;
  window_start: string;
  created_at: string;
}

export interface RateLimitSettings {
  id: string;
  company_id: string | null;
  endpoint: string;
  max_requests: number;
  window_seconds: number;
  block_duration_seconds: number;
  is_active: boolean;
}

export interface RateLimitStats {
  totalRequests: number;
  uniqueIdentifiers: number;
  topEndpoints: [string, number][];
  topIdentifiers: [string, number][];
}

interface LogsPayload {
  logs: RateLimitLog[];
  stats: RateLimitStats;
}

interface FilterState {
  endpoint: string;
  identifierType: string;
  search: string;
  dateRange: { from: Date | null; to: Date | null };
}

const EMPTY_STATS: RateLimitStats = {
  totalRequests: 0,
  uniqueIdentifiers: 0,
  topEndpoints: [],
  topIdentifiers: [],
};

export interface RateLimitCompany {
  id: string;
  name: string;
}

// Nivel mais alto da resolucao do teto (resolve_rate_limit): vale acima do
// limite da empresa e do limite global, sem importar o plano.
export interface RateLimitOverride {
  company_id: string;
  endpoint: string;
  max_requests: number;
  window_seconds: number | null;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface RateLimitOverrideInput {
  company_id: string;
  endpoint: string;
  max_requests: number;
  window_seconds: number | null;
  note: string | null;
}

// A chave e composta (company_id, endpoint), entao a edicao identifica a linha
// pela chave original e nao por um id.
export interface RateLimitOverrideKey {
  company_id: string;
  endpoint: string;
}

export function useRateLimitDashboardPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState<FilterState>({
    endpoint: "all",
    identifierType: "all",
    search: "",
    dateRange: { from: null, to: null },
  });

  // rate_limit_logs e somente service_role por RLS, entao a leitura passa pela
  // edge rate-limit-logs, que exige usuario admin (ou a propria service_role).
  const logsQuery = useQuery({
    queryKey: [...queryKeys.rateLimiting.logs(), filters],
    queryFn: async (): Promise<LogsPayload> => {
      const { data, error } = await supabase.functions.invoke<LogsPayload>("rate-limit-logs", {
        body: {
          endpoint: filters.endpoint,
          identifierType: filters.identifierType,
          search: filters.search,
          from: filters.dateRange.from?.toISOString(),
          to: filters.dateRange.to?.toISOString(),
        },
      });
      if (error) throw error;
      if (!data) throw new Error("Resposta vazia do rate-limit-logs");
      return { logs: data.logs ?? [], stats: data.stats ?? EMPTY_STATS };
    },
  });

  const settingsQuery = useQuery({
    queryKey: queryKeys.rateLimiting.settings(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rate_limit_settings")
        .select("*")
        .order("endpoint");
      if (error) throw error;
      return (data ?? []) as RateLimitSettings[];
    },
  });

  // O teto efetivo tem tres niveis configuraveis: override da empresa, limite da
  // empresa e limite global. Sem a lista de empresas o formulario so conseguia
  // criar o global, e os outros dois niveis ficavam inalcancaveis pela tela.
  const companiesQuery = useQuery({
    queryKey: [...queryKeys.rateLimiting.settings(), "companies"],
    queryFn: async (): Promise<RateLimitCompany[]> => {
      const { data, error } = await supabase.from("companies").select("id, name").order("name");
      if (error) throw error;
      return (data ?? []) as RateLimitCompany[];
    },
  });

  const overridesQuery = useQuery({
    queryKey: [...queryKeys.rateLimiting.settings(), "overrides"],
    queryFn: async (): Promise<RateLimitOverride[]> => {
      const { data, error } = await supabase
        .from("company_rate_limit_overrides")
        .select("*")
        .order("company_id")
        .order("endpoint");
      if (error) throw error;
      return (data ?? []) as RateLimitOverride[];
    },
  });

  const stats = useMemo(() => logsQuery.data?.stats ?? EMPTY_STATS, [logsQuery.data]);

  const updateSettingsMutation = useMutation({
    mutationFn: async ({ id, ...settings }: Partial<RateLimitSettings> & { id: string }) => {
      const { error } = await supabase.from("rate_limit_settings").update(settings).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rateLimiting.settings() });
      toast({ title: "Limite atualizado" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar limite",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createSettingsMutation = useMutation({
    mutationFn: async (settings: {
      endpoint: string;
      max_requests: number;
      window_seconds: number;
      block_duration_seconds: number;
      is_active: boolean;
      company_id: string | null;
    }) => {
      // company_id nulo = limite global, igual ao default da tabela.
      const { error } = await supabase.from("rate_limit_settings").insert(settings);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rateLimiting.settings() });
      toast({ title: "Limite criado" });
    },
    onError: (error: Error) => {
      toast({ title: "Erro ao criar limite", description: error.message, variant: "destructive" });
    },
  });

  const deleteSettingsMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("rate_limit_settings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rateLimiting.settings() });
      toast({ title: "Limite removido" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao remover limite",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const invalidateOverrides = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.rateLimiting.settings() });
  };

  const saveOverrideMutation = useMutation({
    mutationFn: async ({
      key,
      ...values
    }: RateLimitOverrideInput & { key?: RateLimitOverrideKey }) => {
      const { error } = await supabase
        .from("company_rate_limit_overrides")
        .upsert(values, { onConflict: "company_id,endpoint" });
      if (error) throw error;
      // Endpoint renomeado: a chave antiga precisa sair, senao o override
      // antigo continua valendo em paralelo.
      if (key && (key.company_id !== values.company_id || key.endpoint !== values.endpoint)) {
        const { error: deleteError } = await supabase
          .from("company_rate_limit_overrides")
          .delete()
          .eq("company_id", key.company_id)
          .eq("endpoint", key.endpoint);
        if (deleteError) throw deleteError;
      }
    },
    onSuccess: () => {
      invalidateOverrides();
      toast({ title: "Override da empresa salvo" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao salvar override",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteOverrideMutation = useMutation({
    mutationFn: async (key: RateLimitOverrideKey) => {
      const { error } = await supabase
        .from("company_rate_limit_overrides")
        .delete()
        .eq("company_id", key.company_id)
        .eq("endpoint", key.endpoint);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateOverrides();
      toast({ title: "Override removido" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao remover override",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveOverride = useCallback(
    (values: RateLimitOverrideInput, key?: RateLimitOverrideKey) => {
      saveOverrideMutation.mutate({ ...values, key });
    },
    [saveOverrideMutation]
  );

  const handleDeleteOverride = useCallback(
    (key: RateLimitOverrideKey) => {
      deleteOverrideMutation.mutate(key);
    },
    [deleteOverrideMutation]
  );

  const handleFilterChange = useCallback(
    (key: keyof FilterState, value: FilterState[keyof FilterState]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleUpdateSettings = useCallback(
    (settings: Partial<RateLimitSettings> & { id: string }) => {
      updateSettingsMutation.mutate(settings);
    },
    [updateSettingsMutation]
  );

  const handleCreateSettings = useCallback(
    (settings: {
      endpoint: string;
      max_requests: number;
      window_seconds: number;
      block_duration_seconds: number;
      is_active: boolean;
      company_id: string | null;
    }) => {
      createSettingsMutation.mutate(settings);
    },
    [createSettingsMutation]
  );

  const handleDeleteSettings = useCallback(
    (id: string) => {
      deleteSettingsMutation.mutate(id);
    },
    [deleteSettingsMutation]
  );

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.rateLimiting.logs() });
    queryClient.invalidateQueries({ queryKey: queryKeys.rateLimiting.settings() });
  }, [queryClient]);

  return {
    logs: logsQuery.data?.logs ?? [],
    settings: settingsQuery.data ?? [],
    companies: companiesQuery.data ?? [],
    overrides: overridesQuery.data ?? [],
    stats,
    filters,

    isLoading:
      logsQuery.isLoading ||
      settingsQuery.isLoading ||
      companiesQuery.isLoading ||
      overridesQuery.isLoading,
    isError: logsQuery.isError || settingsQuery.isError || companiesQuery.isError,
    error:
      (logsQuery.error as Error | null) ??
      (settingsQuery.error as Error | null) ??
      (companiesQuery.error as Error | null),
    // O erro das excecoes por empresa era ignorado: a tela dizia "nenhum
    // limite configurado" quando a consulta tinha falhado.
    overridesQuery,
    isRefreshing: logsQuery.isFetching,

    handleFilterChange,
    handleUpdateSettings,
    handleCreateSettings,
    handleDeleteSettings,
    handleSaveOverride,
    handleDeleteOverride,
    handleRefresh,

    isUpdating: updateSettingsMutation.isPending,
    isCreating: createSettingsMutation.isPending,
    isDeleting: deleteSettingsMutation.isPending,
    isSavingOverride: saveOverrideMutation.isPending,
    isDeletingOverride: deleteOverrideMutation.isPending,
  };
}
