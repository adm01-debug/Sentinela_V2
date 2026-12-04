import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface IncidenteCaminho {
  violation_id: string;
  caminho: string;
  etapas: number;
  completa: boolean;
  com_quebra_ordem: boolean;
  horas_ate_notificar: number | null;
  horas_ate_reconhecer: number | null;
  horas_ate_resolver: number | null;
  horas_total: number | null;
}

export interface EtapaFunil {
  etapa: string;
  ordem: number;
  incidentes: number;
  pct_do_anterior: number;
  media_horas_etapa: number | null;
  p95_horas_etapa: number | null;
}

export interface RoiProcesso {
  incidentes: number;
  incidentes_resolvidos: number;
  horas_economizadas: number;
  valor_economizado: number;
  custo_hora: number;
  sla_horas: number;
  dentro_do_sla: number;
  pct_dentro_do_sla: number | null;
  horas_por_incidente: number;
}

export interface RiscoProcesso {
  codigo: string;
  descricao: string;
  afetados: number;
  ordem: number;
}

export interface ProcessSettings {
  custo_hora: number;
  sla_horas: number;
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

export function useProcessSettings(companyId: string | null) {
  return useQuery<ProcessSettings>({
    queryKey: ["process-settings", companyId],
    enabled: !!companyId,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("process_mining_settings_for", {
        _company_id: companyId as string,
      });
      if (error) throw error;
      const linha = Array.isArray(data) ? data[0] : data;
      return {
        custo_hora: Number(linha?.custo_hora ?? 80),
        sla_horas: Number(linha?.sla_horas ?? 48),
      };
    },
  });
}

export function useProcessPaths(companyId: string | null, de: string, ate: string) {
  return useQuery<IncidenteCaminho[]>({
    queryKey: ["process-paths", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("process_incident_paths", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return (data ?? []) as IncidenteCaminho[];
    },
  });
}

export function useProcessFunnel(companyId: string | null, de: string, ate: string) {
  return useQuery<EtapaFunil[]>({
    queryKey: ["process-funnel", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("process_funnel", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return (data ?? []) as EtapaFunil[];
    },
  });
}

export function useProcessRoi(companyId: string | null, de: string, ate: string) {
  return useQuery<RoiProcesso>({
    queryKey: ["process-roi", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("process_roi", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      const linha = Array.isArray(data) ? data[0] : data;
      return {
        incidentes: Number(linha?.incidentes ?? 0),
        incidentes_resolvidos: Number(linha?.incidentes_resolvidos ?? 0),
        horas_economizadas: Number(linha?.horas_economizadas ?? 0),
        valor_economizado: Number(linha?.valor_economizado ?? 0),
        custo_hora: Number(linha?.custo_hora ?? 0),
        sla_horas: Number(linha?.sla_horas ?? 0),
        dentro_do_sla: Number(linha?.dentro_do_sla ?? 0),
        pct_dentro_do_sla:
          linha?.pct_dentro_do_sla === null || linha?.pct_dentro_do_sla === undefined
            ? null
            : Number(linha.pct_dentro_do_sla),
        horas_por_incidente: Number(linha?.horas_por_incidente ?? 0),
      };
    },
  });
}

export function useProcessRisks(companyId: string | null, de: string, ate: string) {
  return useQuery<RiscoProcesso[]>({
    queryKey: ["process-risks", companyId, de, ate],
    enabled: !!companyId && !!de && !!ate,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("process_risk_alerts", {
        p_company_id: companyId as string,
        p_de: de,
        p_ate: ate,
      });
      if (error) throw error;
      return (data ?? []) as RiscoProcesso[];
    },
  });
}

export function useSalvarProcessSettings() {
  return async (companyId: string, custo_hora: number, sla_horas: number) => {
    const { error } = await supabase
      .from("process_mining_settings")
      .upsert(
        { company_id: companyId, custo_hora, sla_horas, updated_at: new Date().toISOString() },
        { onConflict: "company_id" }
      );
    if (error) throw error;
  };
}

export function formatarHoras(h: number | null): string {
  if (h === null || Number.isNaN(h)) return "—";
  const absoluto = Math.abs(h);
  if (absoluto < 1) return `${Math.round(absoluto * 60)}min`;
  if (absoluto < 48) return `${absoluto.toFixed(1).replace(".0", "")}h`;
  return `${(absoluto / 24).toFixed(1).replace(".0", "")}d`;
}

export function formatarMoeda(v: number): string {
  return Number(v ?? 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}
