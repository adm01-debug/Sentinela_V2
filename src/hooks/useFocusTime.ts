import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface FocusBlock {
  block_start: string;
  block_end: string;
  duration_seconds: number;
  active_seconds: number;
  apps: string[] | null;
}

export interface FocusSummary {
  employee_name: string;
  company_id: string;
  focus_seconds: number;
  active_seconds: number;
  blocks: number;
  longest_block_seconds: number;
  interruptions: number;
  focus_ratio: number;
}

export interface FocusSettings {
  company_id: string;
  focus_min_block_seconds: number;
  focus_min_break_seconds: number;
}

/** `YYYY-MM-DD` local — `toISOString` corta em UTC e adianta/atrasa o dia. */
export function diaLocal(d: Date = new Date()): string {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 10);
}

/**
 * Focus time derivado de `keystroke_logs`.
 *
 * Nao ha coleta nova: a funcao no banco transforma as amostras ja gravadas em
 * blocos de foco. Todo o calculo (limiares, isolamento por empresa) fica na
 * RPC — a tela so desenha o que o banco devolveu.
 */
export function useFocusTime(companyId: string | null, day: string) {
  const queryClient = useQueryClient();

  const companiesQuery = useQuery({
    queryKey: ["focus", "companies"],
    queryFn: async (): Promise<Array<{ id: string; name: string }>> => {
      const { data, error } = await supabase.from("companies").select("id, name").order("name");
      if (error) throw error;
      return (data ?? []) as Array<{ id: string; name: string }>;
    },
  });

  // `companyId` chega nulo na primeira renderizacao; sem o fallback a consulta
  // nunca dispararia para quem ainda nao escolheu empresa.
  const empresa = companyId ?? companiesQuery.data?.[0]?.id ?? null;

  const summaryQuery = useQuery({
    queryKey: ["focus-daily-summary", empresa, day],
    queryFn: async (): Promise<FocusSummary[]> => {
      const { data, error } = await supabase.rpc("focus_daily_summary", {
        p_day: day,
        p_company: empresa ?? undefined,
      });
      if (error) throw error;
      return (data ?? []) as FocusSummary[];
    },
    enabled: Boolean(empresa),
  });

  const settingsQuery = useQuery({
    queryKey: ["focus-settings", empresa],
    queryFn: async (): Promise<FocusSettings | null> => {
      const { data, error } = await supabase
        .from("focus_settings")
        .select("*")
        .eq("company_id", empresa as string)
        .maybeSingle();
      if (error) throw error;
      return (data as FocusSettings | null) ?? null;
    },
    enabled: Boolean(empresa),
  });

  const saveSettings = useMutation({
    meta: { silent: true },
    mutationFn: async (input: { minBlock: number; minBreak: number }) => {
      const { error } = await supabase.from("focus_settings").upsert(
        {
          company_id: empresa as string,
          focus_min_block_seconds: input.minBlock,
          focus_min_break_seconds: input.minBreak,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "company_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["focus-settings"] });
      void queryClient.invalidateQueries({ queryKey: ["focus-daily-summary"] });
    },
  });

  const companies = companiesQuery.data ?? [];

  return {
    companies,
    empresa,
    summary: summaryQuery.data ?? [],
    isLoading: summaryQuery.isLoading,
    error: summaryQuery.error,
    settings: settingsQuery.data ?? null,
    saveSettings,
  };
}

export function useFocusBlocks(employee: string | null, companyId: string | null, day: string) {
  return useQuery({
    queryKey: ["focus-blocks", employee, companyId, day],
    queryFn: async (): Promise<FocusBlock[]> => {
      const { data, error } = await supabase.rpc("focus_blocks_for_day", {
        p_employee: employee as string,
        p_day: day,
        p_company: companyId ?? undefined,
      });
      if (error) throw error;
      return (data ?? []) as FocusBlock[];
    },
    enabled: Boolean(employee && companyId),
  });
}
