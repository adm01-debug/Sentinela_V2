// ============================================================
// SAVED FILTERS HOOK
// Gerenciamento de filtros salvos por usuário e entidade
// ============================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";

// ============================================================
// TYPES
// ============================================================

export interface SavedFilter {
  id: string;
  name: string;
  filters: unknown;
  is_default: boolean;
  created_at: string;
  entity_type: string;
}

interface UseSavedFiltersOptions {
  entityType: string;
  onApply?: (filters: Record<string, unknown>) => void;
}

// ============================================================
// HOOK PRINCIPAL
// ============================================================

export function useSavedFilters({ entityType, onApply }: UseSavedFiltersOptions) {
  const queryClient = useQueryClient();
  const queryKey = ["saved-filters", entityType];

  // ============================================================
  // QUERY - Listar filtros salvos
  // ============================================================
  const {
    data: filters = [],
    isLoading,
    error,
  } = useQuery({
    queryKey,
    queryFn: async (): Promise<SavedFilter[]> => {
      // Ready to fetch

      const { data, error } = await supabase
        .from("saved_filters")
        .select("*")
        .eq("entity_type", entityType)
        .order("created_at", { ascending: false });

      if (error) {
        // Se a tabela não existe, retorna array vazio
        if (error.code === "42P01") {
          logger.warn("[SavedFilters] Tabela não existe ainda");
          return [];
        }
        throw error;
      }

      return (data ?? []) as SavedFilter[];
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // ============================================================
  // MUTATION - Salvar novo filtro
  // ============================================================
  const saveFilterMutation = useMutation({
    mutationFn: async (filter: { name: string; filters: unknown; is_default?: boolean }) => {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      const comoPadrao = filter.is_default ?? false;

      // Salvar ja marcando como padrao nao limpava o padrao anterior: o usuario
      // ficava com dois filtros `is_default = true` no mesmo `entity_type` e a
      // tela aplicava um deles por ordem de criacao. O banco nao garante isso —
      // `ensure_single_default_filter` existe mas nenhum trigger a usa, e ela
      // ainda filtra por uma coluna `module` que `saved_filters` nao tem.
      if (comoPadrao && userId) {
        const { error: erroLimpeza } = await supabase
          .from("saved_filters")
          .update({ is_default: false })
          .eq("entity_type", entityType)
          .eq("user_id", userId)
          .eq("is_default", true);
        if (erroLimpeza) throw erroLimpeza;
      }

      const { data, error } = await supabase
        .from("saved_filters")
        .insert({
          user_id: userId,
          entity_type: entityType,
          name: filter.name,
          filters: filter.filters,
          is_default: comoPadrao,
        })
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success("Filtro salvo com sucesso!");
    },
    onError: (error: Error) => {
      logger.error("[SavedFilters] Erro ao salvar:", error);
      toast.error("Erro ao salvar filtro");
    },
  });

  // ============================================================
  // MUTATION - Deletar filtro
  // ============================================================
  const deleteFilterMutation = useMutation({
    mutationFn: async (id: string) => {
      // Proceed to delete

      const { error } = await supabase.from("saved_filters").delete().eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success("Filtro removido");
    },
    onError: (error: Error) => {
      logger.error("[SavedFilters] Erro ao deletar:", error);
      toast.error("Erro ao remover filtro");
    },
  });

  // ============================================================
  // MUTATION - Definir filtro padrão
  // ============================================================
  const setDefaultMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;

      // Remove o padrao anterior. O `user_id` e explicito: a RLS
      // (`auth.uid() = user_id`) ja confina a escrita, mas quem le o codigo nao
      // ve a RLS, e um UPDATE sem dono parece global.
      let limpeza = supabase
        .from("saved_filters")
        .update({ is_default: false })
        .eq("entity_type", entityType)
        .eq("is_default", true);
      if (userId) limpeza = limpeza.eq("user_id", userId);
      const { error: erroLimpeza } = await limpeza;
      if (erroLimpeza) throw erroLimpeza;

      // Define novo default
      const { error } = await supabase
        .from("saved_filters")
        .update({ is_default: true })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success("Filtro padrão definido");
    },
    onError: (error: Error) => {
      logger.error("[SavedFilters] Erro ao definir padrão:", error);
      toast.error("Erro ao definir filtro padrão");
    },
  });

  // ============================================================
  // HELPERS
  // ============================================================

  const applyFilter = (filter: SavedFilter) => {
    if (onApply) {
      onApply(filter.filters as Record<string, unknown>);
      toast.info(`Filtro "${filter.name}" aplicado`);
    }
  };

  const getDefaultFilter = (): SavedFilter | undefined => {
    return filters.find((f) => f.is_default);
  };

  // ============================================================
  // RETURN
  // ============================================================

  return {
    // Data
    filters,
    defaultFilter: getDefaultFilter(),
    isLoading,
    error,

    // Actions
    saveFilter: saveFilterMutation.mutate,
    deleteFilter: deleteFilterMutation.mutate,
    setDefault: setDefaultMutation.mutate,
    applyFilter,

    // Loading states
    isSaving: saveFilterMutation.isPending,
    isDeleting: deleteFilterMutation.isPending,
    isSettingDefault: setDefaultMutation.isPending,
  };
}

// ============================================================
// HOOK SIMPLIFICADO (para uso rápido)
// ============================================================

export function useEntityFilters(entityType: string) {
  return useSavedFilters({ entityType });
}

export default useSavedFilters;
