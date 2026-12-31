import { supabase } from '@/integrations/supabase/client';
import type { Webhook, WebhookLog, CreateWebhookInput, UpdateWebhookInput } from '@/hooks/useWebhooks';

export const webhookService = {
  async getWebhooks() {
    const { data, error } = await supabase
      .from('webhooks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Webhook[];
  },

  async getWebhookById(id: string) {
    const { data, error } = await supabase
      .from('webhooks')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data as Webhook;
  },

  async getWebhookLogs(webhookId: string) {
    const { data, error } = await supabase
      .from('webhook_logs')
      .select('*')
      .eq('webhook_id', webhookId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;
    return data as WebhookLog[];
  },

  async createWebhook(input: CreateWebhookInput) {
    const { data, error } = await supabase
      .from('webhooks')
      .insert(input)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async updateWebhook(id: string, input: Partial<UpdateWebhookInput>) {
    const { data, error } = await supabase
      .from('webhooks')
      .update(input)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async deleteWebhook(id: string) {
    const { error } = await supabase
      .from('webhooks')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // A edge exige event_type e recusa evento nao assinado pelo webhook, entao
  // quem chama precisa informar o evento (a pagina usa "test" quando assinado,
  // senao o primeiro evento da lista). O campo `test` antigo nao existe no
  // schema da edge e era descartado em silencio.
  async testWebhook(id: string, eventType: string) {
    const { data, error } = await supabase.functions.invoke('send-webhook', {
      body: {
        webhook_id: id,
        event_type: eventType,
        payload: { message: 'Test webhook', source: 'webhookService' },
      },
    });

    if (error) {
      // A edge responde com {error} descritivo (evento nao assinado, url nao
      // permitida, webhook inativo). Sem ler o corpo o usuario so via
      // "Edge Function returned a non-2xx status code".
      const detalhe = await (
        error as { context?: { json?: () => Promise<{ error?: string }> } }
      ).context
        ?.json?.()
        .catch(() => null);
      throw new Error(detalhe?.error || error.message);
    }
    return data as { success?: boolean; status?: number } | null;
  },

  async toggleWebhook(id: string, is_active: boolean) {
    const { data, error } = await supabase
      .from('webhooks')
      .update({ is_active })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) throw error;
    return data;
  }
};

export default webhookService;
