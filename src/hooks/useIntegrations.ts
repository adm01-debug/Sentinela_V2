import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Integration {
  id: string;
  name: string;
  enabled: boolean;
  type: "webhook" | "whatsapp" | "email" | "slack" | "push";
  config?: unknown;
}

export function useIntegrations() {
  const query = useQuery({
    queryKey: ["integrations-status"],
    queryFn: async (): Promise<Integration[]> => {
      const [webhooksRes, whatsappRes, alertRes] = await Promise.all([
        supabase.from("webhooks").select("id, name, url, is_active").limit(50),
        // `whatsapp_notification_settings` nao tem gravador nenhum no repo e esta
        // com 0 linhas; a config que a edge `send-whatsapp` realmente le e
        // `whatsapp_config`. Nenhuma coluna de token entra na consulta: o valor
        // nao precisa chegar ao navegador para a tela dizer se esta ativo.
        supabase
          .from("whatsapp_config")
          .select("id, provider, phone_number_id, evolution_instance_name, is_active")
          .limit(10),
        // `company_id` descendente com NULL no fim: a RLS deixa visiveis a
        // linha da empresa e a global (20261202090000), e a lista deve mostrar
        // um canal por tipo, nao o mesmo tipo duas vezes.
        supabase
          .from("alert_notification_settings")
          .select("id, setting_type, enabled, company_id")
          .order("company_id", { ascending: false, nullsFirst: false })
          .limit(10),
      ]);

      const integrations: Integration[] = [];

      for (const wh of webhooksRes.data ?? []) {
        integrations.push({
          id: wh.id,
          name: `Webhook: ${wh.name}`,
          enabled: wh.is_active ?? false,
          type: "webhook",
          config: { url: wh.url },
        });
      }

      for (const wa of whatsappRes.data ?? []) {
        // Meta identifica pelo numero; Evolution, pelo nome da instancia.
        const identificador = wa.phone_number_id ?? wa.evolution_instance_name ?? "sem número";
        integrations.push({
          id: wa.id,
          name: `WhatsApp: ${identificador}`,
          enabled: wa.is_active ?? false,
          type: "whatsapp",
        });
      }

      const tiposJaListados = new Set<string>();
      for (const an of alertRes.data ?? []) {
        // A linha da propria empresa vem primeiro pela ordenacao; a global do
        // mesmo tipo e so o padrao dela e nao e um segundo canal.
        if (tiposJaListados.has(an.setting_type)) continue;
        tiposJaListados.add(an.setting_type);
        integrations.push({
          id: an.id,
          name: `Email Alert: ${an.setting_type}`,
          enabled: an.enabled ?? false,
          type: "email",
        });
      }

      return integrations;
    },
    staleTime: 60_000,
  });

  // `query.data ?? []` cria um array novo a cada render quando `data` e
  // undefined, e o useMemo abaixo dependia dele: a dependencia mudava sempre e
  // o memo nunca valia nada (react-hooks/exhaustive-deps avisava disso).
  const integrations = useMemo(() => query.data ?? [], [query.data]);
  const activeCount = useMemo(() => integrations.filter((i) => i.enabled).length, [integrations]);

  return {
    integrations,
    activeCount,
    totalCount: integrations.length,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
