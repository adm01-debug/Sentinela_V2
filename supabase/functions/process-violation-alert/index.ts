import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts';
import { checkRateLimit } from '../_shared/rateLimiting.ts';
import { companyScope, requireServiceRole } from '../_shared/auth.ts';
import { buildViolationEmail, resolveLocale } from '../_shared/violationEmail.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ViolationAlertSchema = z.object({
  employee_name: z.string().min(1),
  violation_type: z.string().min(1),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  policy_name: z.string().min(1),
  description: z.string().max(2000).optional(),
  device: z.string().optional(),
  ip_address: z.string().optional(),
  location: z.string().optional(),
  screenshot_url: z.string().url().optional(),
  // Empresa dona do fato. Quem chama server-to-server (ocr-screenshot,
  // check-geofence, risk-score-calculator, dlp-incident-report e
  // ingest-file-transfer) sabe de qual empresa e; sem este campo a violacao
  // dependia do trigger `preenche_company_id` (20261125200000:28), que casa
  // `employees.name` por igualdade exata, e nascia NULL quando o nome vem do
  // agente. A policy RESTRICTIVE de 20261125193000 libera `company_id IS NULL`
  // para qualquer autenticado: a violacao ficava legivel por outra empresa.
  company_id: z.string().uuid().optional(),
  /** Idioma do template de e-mail (`pt-BR` | `en-US` | `es`); ausente = pt-BR. */
  locale: z.string().optional(),
  notify_managers: z.boolean().default(true),
});

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // verify_jwt = false no config.toml. Funcao server-to-server: check-geofence,
  // ocr-screenshot e risk-score-calculator invocam com a service_role key.
  // Antes aceitava JWT de usuario, entao qualquer usuario logado criava
  // violacao para qualquer employee_name e disparava a notificacao aos gestores.
  try {
    await requireServiceRole(req);
  } catch {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const clientIP = req.headers.get('x-forwarded-for') || 'unknown';
    const rateLimitResult = await checkRateLimit(clientIP, 'process-violation', 50, 60);
    if (!rateLimitResult.allowed) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const validation = ViolationAlertSchema.safeParse(body);
    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: 'Validation failed', details: validation.error.flatten() }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const {
      employee_name, violation_type, severity, policy_name,
      description, device, ip_address, location, screenshot_url,
      company_id, notify_managers, locale,
    } = validation.data;

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    // Insert into security_violations (real table)
    const { data: violation, error: violationError } = await supabase
      .from('security_violations')
      .insert({
        employee_name,
        violation_type,
        severity,
        policy_name,
        description: description || null,
        device: device || null,
        ip_address: ip_address || null,
        location: location || null,
        screenshot_url: screenshot_url || null,
        company_id: company_id || null,
        read: false,
        notified_admin: false,
        notified_employee: false,
      })
      .select()
      .single();

    if (violationError) throw violationError;

    let notificationsSent = 0;

    // Notify via configured alert channels
    if (notify_managers) {
      // A leitura anterior era `.eq('enabled', true).limit(1)` sem filtro de
      // tipo nem de empresa: pegava a PRIMEIRA linha habilitada do banco
      // inteiro. Com uma linha por empresa (20261202090000) isso mandaria o
      // e-mail da violacao de uma empresa para o gestor de outra; e mesmo antes
      // dela ja podia pegar a linha `slack_fallback`, que tem outra finalidade.
      //
      // `company_id` descendente com NULL no fim faz a linha da empresa vencer
      // a linha global, que e o padrao de quem nao tem a sua. Mesma semantica
      // de slack-notify/index.ts:110-113.
      const { data: alertSettings, error: alertSettingsError } = await supabase
        .from('alert_notification_settings')
        .select('*')
        .eq('setting_type', 'violation_alerts')
        .eq('enabled', true)
        .or(companyScope(company_id ?? null))
        .order('company_id', { ascending: false, nullsFirst: false })
        .limit(1)
        .maybeSingle();

      // Idioma do e-mail: vem no payload de quem detectou a violacao, porque
      // nenhuma tabela guarda o idioma do gestor hoje. Sem ele, pt-BR (que era
      // o unico comportamento antes dos templates).
      const emailLocale = resolveLocale(locale);

      // Falha de consulta nao e "sem destinatario configurado": sem isto o
      // alerta morre em silencio e o motivo registrado fica errado.
      if (alertSettingsError) throw alertSettingsError;

      if (alertSettings) {
        const shouldNotify =
          (severity === 'critical' && alertSettings.notify_critical) ||
          (severity === 'high' && alertSettings.notify_high) ||
          (severity === 'medium' && alertSettings.notify_medium) ||
          (severity === 'low' && alertSettings.notify_low);

        if (shouldNotify && alertSettings.recipient_emails?.length) {
          // Send email notification
          try {
            const { subject, html } = buildViolationEmail(
              {
                employeeName: employee_name,
                violationType: violation_type,
                severity,
                policyName: policy_name,
                description,
              },
              emailLocale,
            );
            const { error: notifyError } = await supabase.functions.invoke('send-email-notification', {
              body: { to: alertSettings.recipient_emails, subject, html },
            });
            if (notifyError) throw notifyError;
            notificationsSent++;
          } catch (e) {
            console.error('Email notification error:', e);
          }
        }
      }

      // Mark as notified only when at least one notification actually went out
      if (notificationsSent > 0) {
        await supabase.from('security_violations')
          .update({ notified_admin: true })
          .eq('id', violation.id);
      }
    }

    // Log to settings_audit_log (real table)
    await supabase.from('settings_audit_log').insert({
      action: 'violation_processed',
      entity_type: 'security_violation',
      entity_id: violation.id,
      entity_name: `${violation_type} - ${employee_name}`,
      user_id: '00000000-0000-0000-0000-000000000000',
      user_email: 'system@sentinela.app',
      new_value: { severity, violation_type, notify_managers },
    });

    // Trigger webhooks for violation events
    // Escopo de empresa: `webhooks.company_id` existe desde a migration
    // 20261125193000. Sem o filtro, violacao da empresa A era entregue aos
    // webhooks de TODAS as empresas. Webhook com company_id NULL continua
    // recebendo tudo — e integracao global, e o backfill daquela migration
    // deixou NULL de proposito o que era ambiguo.
    let webhookQuery = supabase
      .from('webhooks')
      .select('id')
      .eq('is_active', true)
      .contains('events', ['violation.created']);
    if (company_id) {
      webhookQuery = webhookQuery.or(`company_id.is.null,company_id.eq.${company_id}`);
    }
    const { data: webhooks } = await webhookQuery;

    for (const wh of webhooks || []) {
      try {
        await supabase.functions.invoke('send-webhook', {
          body: {
            webhook_id: wh.id,
            event_type: 'violation.created',
            payload: {
              violation,
              timestamp: new Date().toISOString(),
            },
          },
        });
        notificationsSent++;
      } catch (e) {
        console.error('Webhook error:', e);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        violation_id: violation.id,
        notifications_sent: notificationsSent,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Process violation error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
