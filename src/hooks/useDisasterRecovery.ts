import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DrObjective {
  service: string;
  rto_minutes: number;
  rpo_minutes: number;
  drill_frequency_days: number;
  last_drill_at: string | null;
  last_drill_kind: string | null;
  last_drill_passed: boolean;
  last_rto_minutes: number | null;
  last_rpo_minutes: number | null;
  days_since_drill: number | null;
  is_overdue: boolean;
  conformance: "conforme" | "sem_drill" | "vencido" | "fora_da_meta";
}

export interface DrDrill {
  id: string;
  service: string;
  kind: "drill" | "incident" | "restore";
  started_at: string;
  recovered_at: string | null;
  rto_minutes: number | null;
  rpo_minutes: number | null;
  within_rto: boolean | null;
  within_rpo: boolean | null;
  passed: boolean | null;
  notes: string | null;
}

export interface BackupHealth {
  source: string;
  last_backup_at: string;
  last_probe_at: string;
  last_restored_ok: boolean;
  age_minutes: number;
  rpo_minutes: number;
  within_rpo: boolean;
  status: "ok" | "rpo_estourado" | "restore_falhou";
}

export interface DrInput {
  service: string;
  kind: "drill" | "incident" | "restore";
  startedAt: string;
  recoveredAt: string;
  lastWriteBeforeFailure: string;
  lastWriteRestored: string;
  notes?: string;
}

export function useDrObjectives() {
  return useQuery({
    queryKey: ["dr", "status"],
    queryFn: async (): Promise<DrObjective[]> => {
      const { data, error } = await supabase.rpc("dr_drill_status");
      if (error) throw error;
      return (data ?? []) as DrObjective[];
    },
    staleTime: 60_000,
  });
}

export function useDrDrills(limit = 20) {
  return useQuery({
    queryKey: ["dr", "drills", limit],
    queryFn: async (): Promise<DrDrill[]> => {
      const { data, error } = await supabase
        .from("dr_drills")
        .select(
          "id, service, kind, started_at, recovered_at, rto_minutes, rpo_minutes, within_rto, within_rpo, passed, notes"
        )
        .order("started_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as DrDrill[];
    },
  });
}

export function useBackupHealth() {
  return useQuery({
    queryKey: ["dr", "backup-health"],
    queryFn: async (): Promise<BackupHealth[]> => {
      const { data, error } = await supabase.rpc("backup_health");
      if (error) throw error;
      return (data ?? []) as BackupHealth[];
    },
    staleTime: 60_000,
  });
}

/**
 * Registra um drill. RTO e RPO sao calculados pelo trigger do banco a partir
 * dos horarios — a tela nunca envia o resultado, so o que aconteceu.
 */
export function useRegisterDrill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: DrInput) => {
      const { data, error } = await supabase
        .from("dr_drills")
        .insert({
          service: input.service,
          kind: input.kind,
          started_at: new Date(input.startedAt).toISOString(),
          recovered_at: new Date(input.recoveredAt).toISOString(),
          last_write_before_failure: new Date(input.lastWriteBeforeFailure).toISOString(),
          last_write_restored: new Date(input.lastWriteRestored).toISOString(),
          notes: input.notes?.trim() || null,
        })
        .select("id, rto_minutes, rpo_minutes, passed")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["dr"] });
    },
  });
}

/** Mede o RPO real: registra que um backup foi restaurado e conferido. */
export function useRecordBackupProbe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { source: string; backupTakenAt: string; restoredOk: boolean }) => {
      const { error } = await supabase.rpc("record_backup_probe", {
        p_source: input.source,
        p_backup_taken_at: new Date(input.backupTakenAt).toISOString(),
        p_restored_ok: input.restoredOk,
        p_rows_checked: undefined,
        p_details: {},
      });
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["dr", "backup-health"] });
    },
  });
}
