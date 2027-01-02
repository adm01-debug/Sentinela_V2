import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { companyScope, requireServiceRole, withCompanyScope } from "../_shared/auth.ts";
import {
  decideResponse,
  isencaoVigente,
  type PlaybookSeverity,
} from "../_shared/responsePlaybook.ts";
import { buildViolationEmail, resolveLocale } from "../_shared/violationEmail.ts";
import {
  destinatariosValidos,
  deveMarcarComoNotificada,
  deveNotificarPorEmail,
  nomeDaPolitica,
  nomeExibicao,
  payloadIdentificaFuncionario,
  respostaDeEnvioConfirmou,
  webhookCobreEmpresa,
} from "./violationRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ViolationAlertSchema = z
  .object({
    // `employee_name` e o nome de exibicao. Chamador que so conhece o id manda
    // `employee_id` e a funcao resolve o nome -- antes o schema exigia o nome e
    // a chamada virava 400 silencioso.
    employee_name: z.string().min(1).optional(),
    employee_id: z.string().uuid().optional(),
    violation_type: z.string().min(1),
    severity: z.enum(["low", "medium", "high", "critical"]),
    // Opcional: quando o chamador nao tem politica cadastrada, cai para o tipo
    // da violacao em vez de recusar o alerta inteiro (nomeDaPolitica).
    policy_name: z.string().min(1).optional(),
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
  })
  .refine((v) => payloadIdentificaFuncionario(v.employee_name, v.employee_id), {
    message: "employee_name ou employee_id e obrigatorio",
    path: ["employee_name"],
  });

type ClienteDeConsulta = { from: ReturnType<typeof createClient>["from"] };

/**
 * Autor da trilha quando quem age e o sistema. `settings_audit_log.user_id` e
 * NOT NULL sem default, e a entrada precisa apontar para um usuario real da
 * plataforma; o e-mail do registro (`playbook@sentinela`) deixa claro que a
 * acao nao partiu de pessoa.
 */
const SYSTEM_ACTOR_ID = "00000000-0000-0000-0000-000000000000";

/**
 * Nome de exibicao do funcionario. Prefere o que veio no payload (o chamador
 * pode mandar um rotulo melhor que o nome cadastrado), cai para `employees.name`
 * e, em ultimo caso, devolve o proprio id para nao perder o alerta.
 */
async function resolverNomeFuncionario(
  supabase: ClienteDeConsulta,
  nomeRecebido: string | undefined,
  employeeId: string | undefined
): Promise<string> {
  if (nomeRecebido && nomeRecebido.trim().length > 0) {
    return nomeExibicao(nomeRecebido, null, employeeId);
  }
  if (!employeeId) return nomeExibicao(nomeRecebido, null, employeeId);
  const { data } = await supabase
    .from("employees")
    .select("name")
    .eq("id", employeeId)
    .maybeSingle();
  const nome = (data as unknown as { name?: string | null } | null)?.name;
  return nomeExibicao(null, nome, employeeId);
}

/** Empresa dona do funcionario, usada quando o chamador nao informa. */
async function empresaDoFuncionario(
  supabase: ClienteDeConsulta,
  employeeId: string | undefined
): Promise<string | null> {
  if (!employeeId) return null;
  const { data } = await supabase
    .from("employees")
    .select("company_id")
    .eq("id", employeeId)
    .maybeSingle();
  const empresa = (data as unknown as { company_id?: string | null } | null)?.company_id;
  return typeof empresa === "string" ? empresa : null;
}

/** Configuracao do playbook da empresa: `app_config.features`. */
async function configDoPlaybook(
  supabase: ClienteDeConsulta,
  escopo: string | null,
  empresaId: string | null
): Promise<{ autoSuspend: boolean; severities: string[] | null }> {
  if (!empresaId) return { autoSuspend: false, severities: null };
  const { data } = await withCompanyScope(supabase, escopo)
    .from("app_config")
    .select("features")
    .eq("company_id", empresaId)
    .maybeSingle();
  const features = (data as unknown as { features?: Record<string, unknown> | null } | null)
    ?.features;
  const severidades = Array.isArray(features?.auto_suspend_severities)
    ? (features?.auto_suspend_severities as unknown[]).filter(
        (v): v is string => typeof v === "string"
      )
    : null;
  return { autoSuspend: features?.auto_suspend === true, severities: severidades };
}

/** Isencao de politica do colaborador, lida pelo nome. */
async function isencaoDoFuncionario(
  supabase: ClienteDeConsulta,
  escopo: string | null,
  nome: string
): Promise<{ expires_at: string | null } | null> {
  const { data } = await withCompanyScope(supabase, escopo)
    .from("policy_exemptions")
    .select("expires_at")
    .eq("employee_name", nome)
    .maybeSingle();
  return (data as unknown as { expires_at: string | null } | null) ?? null;
}

/** Vinculo do colaborador em `employees`, necessario para suspender. */
async function vinculoDoFuncionario(
  supabase: ClienteDeConsulta,
  escopo: string | null,
  nome: string
): Promise<string | null> {
  const { data } = await withCompanyScope(supabase, escopo)
    .from("employees")
    .select("id")
    .eq("name", nome)
    .maybeSingle();
  const id = (data as unknown as { id?: string | null } | null)?.id;
  return typeof id === "string" ? id : null;
}

/**
 * Aplica o playbook de resposta e deixa rastro na trilha oficial.
 *
 * A isencao e procurada pelo nome exibido e pelo nome cadastrado porque o
 * chamador pode ter mandado um rotulo diferente do cadastro. Suspensao e
 * irreversivel pela API do produto, por isso depende de `features.auto_suspend`.
 */
async function aplicarPlaybook(
  supabase: ClienteDeConsulta,
  escopo: string | null,
  entrada: {
    nomes: (string | null | undefined)[];
    severity: string;
    empresaId: string | null;
    violationId: string;
  }
): Promise<{ action: string; reason: string; suspended: boolean }> {
  const nomes = entrada.nomes.filter(
    (n): n is string => typeof n === "string" && n.trim().length > 0
  );

  try {
    const config = await configDoPlaybook(supabase, escopo, entrada.empresaId);

    let isencao: { expires_at: string | null } | null = null;
    for (const nome of nomes) {
      isencao = await isencaoDoFuncionario(supabase, escopo, nome);
      if (isencaoVigente(isencao)) break;
    }

    let vinculo: string | null = null;
    if (isencaoVigente(isencao) || config.autoSuspend) {
      for (const nome of nomes) {
        vinculo = await vinculoDoFuncionario(supabase, escopo, nome);
        if (vinculo) break;
      }
    }

    const decisao = decideResponse({
      severity: entrada.severity,
      exemption: isencao,
      employeeId: vinculo,
      settings: {
        autoSuspend: config.autoSuspend,
        severities: (config.severities ?? undefined) as PlaybookSeverity[] | undefined,
      },
    });

    if (decisao.action === "below_threshold") {
      return { action: decisao.action, reason: decisao.reason, suspended: false };
    }

    let suspenso = false;
    if (decisao.suspend && vinculo) {
      const { error } = await withCompanyScope(supabase, escopo)
        .from("employees")
        .update({ status: "suspended" } as never)
        .eq("id", vinculo);
      if (error) {
        console.error("playbook suspend error:", error.message);
        return {
          action: "not_linked",
          reason: `Suspensao automatica falhou: ${error.message}`,
          suspended: false,
        };
      }
      suspenso = true;
    }

    // Trilha oficial: toda decisao do playbook vira registro auditavel,
    // inclusive as que decidiram nao agir (isencao, pedido de confirmacao).
    // `user_id` e NOT NULL sem default: quem age aqui e o sistema.
    // `company_id` e o que a RLS da trilha usa para separar as empresas.
    const { error: trilhaError } = await withCompanyScope(supabase, escopo)
      .from("settings_audit_log")
      .insert({
        user_id: SYSTEM_ACTOR_ID,
        user_email: "playbook@sentinela",
        action: `playbook_${decisao.action}`,
        entity_type: "security_violations",
        entity_id: entrada.violationId,
        company_id: entrada.empresaId,
        entity_name: nomes[0] ?? "sem nome",
        old_value: null,
        new_value: { severity: entrada.severity, suspended: suspenso },
      } as never);
    if (trilhaError) console.error("playbook audit error:", trilhaError.message);

    return { action: decisao.action, reason: decisao.reason, suspended: suspenso };
  } catch (e) {
    console.error("playbook error:", e);
    return {
      action: "below_threshold",
      reason: "Playbook nao pode ser avaliado.",
      suspended: false,
    };
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // verify_jwt = false no config.toml. Funcao server-to-server: check-geofence,
  // ocr-screenshot e risk-score-calculator invocam com a service_role key.
  // Antes aceitava JWT de usuario, entao qualquer usuario logado criava
  // violacao para qualquer employee_name e disparava a notificacao aos gestores.
  try {
    await requireServiceRole(req);
  } catch {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const clientIP = req.headers.get("x-forwarded-for") || "unknown";
    const rateLimitResult = await checkRateLimit(clientIP, "process-violation", 50, 60);
    if (!rateLimitResult.allowed) {
      return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const validation = ViolationAlertSchema.safeParse(body);
    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: "Validation failed", details: validation.error.flatten() }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const {
      employee_name: nomeRecebido,
      employee_id,
      violation_type,
      severity,
      policy_name,
      description,
      device,
      ip_address,
      location,
      screenshot_url,
      company_id,
      notify_managers,
      locale,
    } = validation.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Nome de exibicao: quem chama server-to-server costuma ter so o id.
    const employee_name = await resolverNomeFuncionario(supabase, nomeRecebido, employee_id);

    // `security_violations.employee_name` casa com `employees.name` no trigger
    // `preenche_company_id`. Quando o nome nao pode ser resolvido, o id fica no
    // lugar e o `company_id` tem de vir explicito -- senao a violacao nasce com
    // company_id NULL e a policy RESTRICTIVE a deixa visivel para outra empresa.
    const empresaResolvida = company_id ?? (await empresaDoFuncionario(supabase, employee_id));
    // Escopo de tenant das consultas novas do playbook. A edge roda com
    // service_role (ignora RLS), entao toda leitura/escrita precisa do filtro.
    const escopoDeEmpresa = empresaResolvida ? companyScope(empresaResolvida) : null;

    // Insert into security_violations (real table)
    const { data: violation, error: violationError } = await supabase
      .from("security_violations")
      .insert({
        employee_name,
        violation_type,
        severity,
        policy_name: nomeDaPolitica(policy_name, violation_type),
        description: description || null,
        device: device || null,
        ip_address: ip_address || null,
        location: location || null,
        screenshot_url: screenshot_url || null,
        company_id: empresaResolvida || null,
        read: false,
        notified_admin: false,
        notified_employee: false,
      })
      .select()
      .single();

    if (violationError) throw violationError;

    let notificationsSent = 0;
    let emailsEntregues = 0;
    let webhooksEntregues = 0;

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
        .from("alert_notification_settings")
        .select("*")
        .eq("setting_type", "violation_alerts")
        .eq("enabled", true)
        .or(companyScope(empresaResolvida ?? null))
        .order("company_id", { ascending: false, nullsFirst: false })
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
        const destinatarios = destinatariosValidos(alertSettings.recipient_emails);

        if (deveNotificarPorEmail(severity, alertSettings) && destinatarios.length > 0) {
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
              emailLocale
            );
            const { error: notifyError } = await supabase.functions.invoke(
              "send-email-notification",
              {
                body: { to: destinatarios, subject, html },
              }
            );
            if (notifyError) throw notifyError;
            notificationsSent++;
            emailsEntregues++;
          } catch (e) {
            console.error("Email notification error:", e);
          }
        }
      }
    }

    // Log to settings_audit_log (real table)
    await supabase.from("settings_audit_log").insert({
      action: "violation_processed",
      entity_type: "security_violation",
      entity_id: violation.id,
      entity_name: `${violation_type} - ${employee_name}`,
      user_id: "00000000-0000-0000-0000-000000000000",
      user_email: "system@sentinela.app",
      new_value: { severity, violation_type, notify_managers },
    });

    // Trigger webhooks for violation events
    // Escopo de empresa: `webhooks.company_id` existe desde a migration
    // 20261125193000. Sem o filtro, violacao da empresa A era entregue aos
    // webhooks de TODAS as empresas. Webhook com company_id NULL continua
    // recebendo tudo — e integracao global, e o backfill daquela migration
    // deixou NULL de proposito o que era ambiguo.
    let webhookQuery = supabase
      .from("webhooks")
      .select("id, company_id")
      .eq("is_active", true)
      .contains("events", ["violation.created"]);
    if (empresaResolvida) {
      webhookQuery = webhookQuery.or(`company_id.is.null,company_id.eq.${empresaResolvida}`);
    }
    const { data: webhooks } = await webhookQuery;

    for (const wh of webhooks || []) {
      if (!webhookCobreEmpresa(wh.company_id, empresaResolvida)) continue;
      try {
        const respostaWebhook = await supabase.functions.invoke("send-webhook", {
          body: {
            webhook_id: wh.id,
            event_type: "violation.created",
            payload: {
              violation,
              timestamp: new Date().toISOString(),
            },
          },
        });
        if (!respostaDeEnvioConfirmou(respostaWebhook)) {
          console.error(
            "Webhook nao confirmou a entrega:",
            respostaWebhook.error ?? respostaWebhook.data
          );
          continue;
        }
        notificationsSent++;
        webhooksEntregues++;
      } catch (e) {
        console.error("Webhook error:", e);
      }
    }

    // `notified_admin` = algum canal entregou (e-mail OU webhook). Antes so o
    // e-mail contava, entao violacao entregue por webhook ficava marcada como
    // nao avisada e o gestor via pendencia que nao existia.
    if (deveMarcarComoNotificada({ emails: emailsEntregues, webhooks: webhooksEntregues })) {
      const { error: marcaError } = await supabase
        .from("security_violations")
        .update({ notified_admin: true })
        .eq("id", violation.id);
      if (marcaError) console.error("notified_admin update error:", marcaError.message);
    }

    // Playbook SOAR: o alerta ja foi entregue; agora o produto responde.
    // Ver `_shared/responsePlaybook.ts` -- so reduz acesso, respeita isencao
    // vigente e exige `features.auto_suspend` para suspender de fato.
    const playbook = await aplicarPlaybook(supabase, escopoDeEmpresa, {
      nomes: [employee_name, violation.employee_name as string | null],
      severity,
      empresaId: empresaResolvida ?? null,
      violationId: violation.id as string,
    });

    return new Response(
      JSON.stringify({
        success: true,
        violation_id: violation.id,
        notifications_sent: notificationsSent,
        playbook,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Process violation error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
