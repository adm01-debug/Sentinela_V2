import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface BenchmarkSetor {
  setor: string;
  headcount: number;
  dias_com_registro: number;
  produtivo_seg: number;
  improdutivo_seg: number;
  neutro_seg: number;
  produtivo_pct: number;
  jornada_ativa_diaria_seg: number;
  indice: number | null;
}

export interface BenchmarkPonto {
  dia: string;
  setor: string;
  produtivo_pct: number;
  colaboradores: number;
}

export interface BenchmarkSettings {
  janela_dias: number;
  minimo_registros: number;
}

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

export function useBenchmarkSettings(companyId: string | null) {
  return useQuery<BenchmarkSettings>({
    queryKey: ["benchmark-settings", companyId],
    enabled: !!companyId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("benchmark_settings_for", {
        _company_id: companyId as string,
      });
      if (error) throw error;
      const linha = Array.isArray(data) ? data[0] : data;
      return {
        janela_dias: Number(linha?.janela_dias ?? 30),
        minimo_registros: Number(linha?.minimo_registros ?? 3),
      };
    },
  });
}

export function useBenchmarkSectors(companyId: string | null, de: string, ate: string) {
  return useQuery<BenchmarkSetor[]>({
    queryKey: ["benchmark-sectors", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("benchmark_sectors", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return (data ?? []) as BenchmarkSetor[];
    },
  });
}

export function useBenchmarkSeries(companyId: string | null, de: string, ate: string) {
  return useQuery<BenchmarkPonto[]>({
    queryKey: ["benchmark-series", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("benchmark_sector_series", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return (data ?? []) as BenchmarkPonto[];
    },
  });
}

export function useSalvarBenchmarkSettings() {
  return async (companyId: string, janela_dias: number, minimo_registros: number) => {
    const { error } = await supabase.from("benchmark_settings").upsert(
      {
        company_id: companyId,
        janela_dias,
        minimo_registros,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "company_id" }
    );
    if (error) throw error;
  };
}

export function formatarMinutos(seg: number): string {
  const m = Math.round(Number(seg ?? 0) / 60);
  const h = Math.floor(m / 60);
  const resto = m % 60;
  if (h === 0) return `${resto}min`;
  return `${h}h${String(resto).padStart(2, "0")}`;
}

export function corDoIndice(indice: number | null): "success" | "muted" | "warning" {
  if (indice === null || Number.isNaN(indice)) return "muted";
  if (indice >= 1.1) return "success";
  if (indice >= 0.9) return "muted";
  return "warning";
}
