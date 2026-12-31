import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface ApplicationRule {
  id: string;
  name: string;
  category: 'productivity' | 'communication' | 'entertainment' | 'development' | 'other';
  status: 'allowed' | 'blocked' | 'monitored';
  created_at: string;
  updated_at: string;
}


// Backward-compatible export used by UI components
export const useSettings = () => {
  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      // Antes: `.select('*').limit(1)` sem filtro nenhum — devolvia uma linha
      // arbitraria, que podia ser a de outro tipo (`slack_fallback`) ou, agora
      // que a tabela e por empresa (20261202090000), a linha global quando a
      // empresa tem a sua. O desempate por `company_id` descendente com NULL no
      // fim faz a linha da propria empresa vencer.
      const { data, error } = await supabase
        .from('alert_notification_settings')
        .select('*')
        .eq('setting_type', 'email')
        .order('company_id', { ascending: false, nullsFirst: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data || { enabled: true, notify_critical: true, notify_high: true, notify_medium: false, notify_low: false };
    },
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (settings: Record<string, unknown>) => {
      // `.upsert(settings)` sem `onConflict` fazia o PostgREST inferir a PK
      // (`id`), que o payload da tela nao traz: era INSERT puro, e cada
      // salvamento criava uma linha nova. Com a unicidade por
      // (company_id, setting_type) o conflito certo e esse par.
      const { data, error } = await supabase
        .from('alert_notification_settings')
        .upsert({ setting_type: 'email', ...settings }, { onConflict: 'company_id,setting_type' })
        .select()
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['settings'] }); },
  });
};

export const useNotificationSettings = () => useSettings();
export const useUpdateNotificationSettings = () => useUpdateSettings();
