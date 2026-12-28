import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/lib/logger";

/**
 * Politica de privacidade das capturas de tela.
 *
 * `monitoring_settings.setting_key = 'screen_capture'` ja tinha
 * `blur_sensitive`, mas nenhuma tela mostrava nem gravava o campo: o admin
 * ligava/desligava e nada acontecia no agente. Este hook e o unico caminho de
 * escrita da chave para a UI, e a edge `dlp-policy-sync` e o unico leitor do
 * lado do agente.
 */

export interface ScreenCapturePrivacy {
  enabled: boolean;
  blurSensitive: boolean;
  intervalMinutes: number;
}

const DEFAULT_POLICY: ScreenCapturePrivacy = {
  enabled: true,
  blurSensitive: false,
  intervalMinutes: 5,
};

export function useScreenCapturePrivacy() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: record,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["screen-capture-privacy"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("monitoring_settings")
        .select("id, setting_value")
        .eq("setting_key", "screen_capture")
        .maybeSingle();
      if (error) throw error;
      return data as { id: string; setting_value: Record<string, unknown> | null } | null;
    },
  });

  const valor = (record?.setting_value || {}) as Record<string, unknown>;

  const policy: ScreenCapturePrivacy = {
    enabled: valor.enabled !== false,
    blurSensitive: valor.blur_sensitive === true,
    intervalMinutes:
      typeof valor.interval_minutes === "number"
        ? valor.interval_minutes
        : DEFAULT_POLICY.intervalMinutes,
  };

  const saveMutation = useMutation({
    mutationFn: async (next: ScreenCapturePrivacy) => {
      const setting_value = {
        ...valor,
        enabled: next.enabled,
        blur_sensitive: next.blurSensitive,
        interval_minutes: next.intervalMinutes,
      };

      if (record?.id) {
        const { error } = await supabase
          .from("monitoring_settings")
          .update({ setting_value })
          .eq("id", record.id);
        if (error) throw error;
        return;
      }

      const { error } = await supabase.from("monitoring_settings").insert({
        setting_key: "screen_capture",
        description: "Captura de tela: intervalo e privacidade",
        setting_value,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["screen-capture-privacy"] });
      queryClient.invalidateQueries({ queryKey: ["monitoring-policies"] });
      toast({
        title: "Politica salva",
        description: "Os agentes aplicam a mudanca na proxima sincronizacao (ate 15 min).",
      });
    },
    onError: (error: Error) => {
      logger.error("Erro ao salvar política de captura:", error);
      toast({
        title: "Erro ao salvar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    policy,
    isLoading,
    isError,
    error: error as Error | null,
    refetch,
    save: saveMutation.mutate,
    isSaving: saveMutation.isPending,
  };
}
