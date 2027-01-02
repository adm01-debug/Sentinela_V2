import { useState, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface MonitoringPolicy {
  id: string;
  name: string;
  description?: string;
  screenshot_interval: number;
  activity_tracking: boolean;
  app_tracking: boolean;
  url_tracking: boolean;
  keystroke_tracking: boolean;
  location_tracking: boolean;
  idle_detection: boolean;
  idle_threshold: number;
  work_hours_only: boolean;
  applies_to: "all" | "teams" | "employees";
  team_ids?: string[];
  employee_ids?: string[];
  is_active: boolean;
  created_at: string;
}

export interface PolicyFormData {
  name: string;
  description: string;
  screenshot_interval: number;
  activity_tracking: boolean;
  app_tracking: boolean;
  url_tracking: boolean;
  keystroke_tracking: boolean;
  location_tracking: boolean;
  idle_detection: boolean;
  idle_threshold: number;
  work_hours_only: boolean;
  applies_to: "all" | "teams" | "employees";
  is_active: boolean;
}

// Chaves do sistema guardadas em `monitoring_settings` junto com as politicas.
// Nao sao politicas: editar alguma como politica trocava o valor inteiro e
// apagava as chaves reais (blur_sensitive, enabled, interval_minutes).
export const SYSTEM_SETTING_KEYS = [
  "screen_capture",
  "keystroke_monitoring",
  "mfa_required",
  "ip_whitelist_enabled",
  "session_timeout_hours",
] as const;

export function isSystemSettingKey(name: string): boolean {
  return (SYSTEM_SETTING_KEYS as readonly string[]).includes(name);
}

const initialFormData: PolicyFormData = {
  name: "",
  description: "",
  screenshot_interval: 300,
  activity_tracking: true,
  app_tracking: true,
  url_tracking: true,
  keystroke_tracking: false,
  location_tracking: false,
  idle_detection: true,
  idle_threshold: 300,
  work_hours_only: true,
  applies_to: "all",
  is_active: true,
};

export function useMonitoringPoliciesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Busca vive no endereco
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("q") ?? "";
  const setSearchTerm = useCallback(
    (value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) next.delete("q");
          else next.set("q", value);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<MonitoringPolicy | null>(null);
  const [deletingPolicy, setDeletingPolicy] = useState<MonitoringPolicy | null>(null);
  const [formData, setFormData] = useState<PolicyFormData>(initialFormData);

  const {
    data: policies = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["monitoring-policies"],
    queryFn: async () => {
      // E014: so as duas chaves que o agente recebe (validate-agent-key).
      const { data, error } = await supabase
        .from("monitoring_settings")
        .select("*")
        .in("setting_key", ["screen_capture", "keystroke_monitoring"])
        .order("setting_key");
      if (error) throw error;

      // Map monitoring_settings to policy format
      interface SettingValue {
        screenshot_interval?: number;
        activity_tracking?: boolean;
        app_tracking?: boolean;
        url_tracking?: boolean;
        keystroke_tracking?: boolean;
        location_tracking?: boolean;
        idle_detection?: boolean;
        idle_threshold?: number;
        work_hours_only?: boolean;
        applies_to?: string;
        is_active?: boolean;
      }
      return (data || [])
        .filter(
          (setting: Record<string, unknown>) => !isSystemSettingKey(String(setting.setting_key))
        )
        .map((setting: Record<string, unknown>) => {
          const val = (setting.setting_value || {}) as SettingValue;
          return {
            id: setting.id,
            name: setting.setting_key,
            description: setting.description,
            screenshot_interval: val.screenshot_interval || 300,
            activity_tracking: val.activity_tracking ?? true,
            app_tracking: val.app_tracking ?? true,
            url_tracking: val.url_tracking ?? true,
            keystroke_tracking: val.keystroke_tracking ?? false,
            location_tracking: val.location_tracking ?? false,
            idle_detection: val.idle_detection ?? true,
            idle_threshold: val.idle_threshold || 300,
            work_hours_only: val.work_hours_only ?? true,
            applies_to: (val.applies_to || "all") as MonitoringPolicy["applies_to"],
            is_active: val.is_active ?? true,
            created_at: setting.created_at,
          };
        }) as MonitoringPolicy[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: PolicyFormData) => {
      if (isSystemSettingKey(data.name.trim())) {
        throw new Error("Nome reservado: esta chave e do sistema e nao pode virar politica.");
      }
      const settingData = {
        setting_key: data.name,
        description: data.description,
        setting_value: {
          screenshot_interval: data.screenshot_interval,
          activity_tracking: data.activity_tracking,
          app_tracking: data.app_tracking,
          url_tracking: data.url_tracking,
          keystroke_tracking: data.keystroke_tracking,
          location_tracking: data.location_tracking,
          idle_detection: data.idle_detection,
          idle_threshold: data.idle_threshold,
          work_hours_only: data.work_hours_only,
          applies_to: data.applies_to,
          is_active: data.is_active,
        },
      };
      const { error } = await supabase.from("monitoring_settings").insert(settingData);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitoring-policies"] });
      toast({ title: "Política criada!" });
      handleCloseDialog();
    },
    onError: (error: Error) => {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PolicyFormData }) => {
      if (isSystemSettingKey(data.name.trim())) {
        throw new Error("Nome reservado: esta chave e do sistema e nao pode virar politica.");
      }
      // Le o valor atual e mescla: as chaves que a tela nao conhece
      // (blur_sensitive, enabled, interval_minutes...) precisam sobreviver.
      const { data: current, error: readError } = await supabase
        .from("monitoring_settings")
        .select("setting_value")
        .eq("id", id)
        .maybeSingle();
      if (readError) throw readError;
      const existing = (current?.setting_value || {}) as Record<string, unknown>;
      const settingData = {
        setting_key: data.name,
        description: data.description,
        setting_value: {
          ...existing,
          screenshot_interval: data.screenshot_interval,
          activity_tracking: data.activity_tracking,
          app_tracking: data.app_tracking,
          url_tracking: data.url_tracking,
          keystroke_tracking: data.keystroke_tracking,
          location_tracking: data.location_tracking,
          idle_detection: data.idle_detection,
          idle_threshold: data.idle_threshold,
          work_hours_only: data.work_hours_only,
          applies_to: data.applies_to,
          is_active: data.is_active,
        },
      };
      const { error } = await supabase.from("monitoring_settings").update(settingData).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitoring-policies"] });
      toast({ title: "Política atualizada!" });
      handleCloseDialog();
    },
    onError: (error: Error) => {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    },
  });

  // `monitoring_settings` nao tem policy de DELETE (so SELECT/INSERT/UPDATE
  // admin em 20251217225419 e 20260315143739). Desativar preserva a config e
  // nao exige migration. O update faz merge das chaves existentes para nao
  // apagar os outros campos de `setting_value`.
  const deleteMutation = useMutation({
    mutationFn: async ({ policy, ativo }: { policy: MonitoringPolicy; ativo: boolean }) => {
      const { data: current, error: readError } = await supabase
        .from("monitoring_settings")
        .select("setting_value")
        .eq("id", policy.id)
        .maybeSingle();
      if (readError) throw readError;
      const existing = (current?.setting_value || {}) as Record<string, unknown>;
      const { error } = await supabase
        .from("monitoring_settings")
        .update({ setting_value: { ...existing, enabled: ativo } })
        .eq("id", policy.id);
      if (error) throw error;
    },
    onSuccess: (_data, variaveis) => {
      queryClient.invalidateQueries({ queryKey: ["monitoring-policies"] });
      toast({ title: variaveis.ativo ? "Política reativada" : "Política desativada" });
      setIsDeleteDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    },
  });

  const filteredPolicies = useMemo(() => {
    return policies.filter(
      (p) => !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [policies, searchTerm]);

  const stats = useMemo(
    () => ({
      total: policies.length,
      active: policies.filter((p) => p.is_active).length,
      withScreenshots: policies.filter((p) => p.screenshot_interval > 0).length,
      withLocation: policies.filter((p) => p.location_tracking).length,
    }),
    [policies]
  );

  const handleOpenCreate = useCallback(() => {
    setEditingPolicy(null);
    setFormData(initialFormData);
    setIsDialogOpen(true);
  }, []);

  const handleOpenEdit = useCallback((policy: MonitoringPolicy) => {
    setEditingPolicy(policy);
    setFormData({
      name: policy.name,
      description: policy.description || "",
      screenshot_interval: policy.screenshot_interval,
      activity_tracking: policy.activity_tracking,
      app_tracking: policy.app_tracking,
      url_tracking: policy.url_tracking,
      keystroke_tracking: policy.keystroke_tracking,
      location_tracking: policy.location_tracking,
      idle_detection: policy.idle_detection,
      idle_threshold: policy.idle_threshold,
      work_hours_only: policy.work_hours_only,
      applies_to: policy.applies_to,
      is_active: policy.is_active,
    });
    setIsDialogOpen(true);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setIsDialogOpen(false);
    setEditingPolicy(null);
    setFormData(initialFormData);
  }, []);

  const handleSubmit = useCallback(() => {
    if (editingPolicy) {
      updateMutation.mutate({ id: editingPolicy.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  }, [editingPolicy, formData, createMutation, updateMutation]);

  const handleDelete = useCallback(
    (ativo = false) => {
      if (deletingPolicy) {
        deleteMutation.mutate({ policy: deletingPolicy, ativo });
      }
    },
    [deletingPolicy, deleteMutation]
  );

  return {
    searchTerm,
    setSearchTerm,
    isDialogOpen,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    editingPolicy,
    deletingPolicy,
    setDeletingPolicy,
    formData,
    setFormData,
    policies: filteredPolicies,
    stats,
    isLoading,
    isError,
    refetch,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseDialog,
    handleSubmit,
    handleDelete,
  };
}
