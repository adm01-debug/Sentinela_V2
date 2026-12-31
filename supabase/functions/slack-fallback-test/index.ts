import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { callerCompanyId, companyScope } from "../_shared/auth.ts";
import {
  ASSUNTO_TESTE,
  corpoDoTeste,
  destinatariosValidos,
  dividirEntrega,
  mascararEmail,
  normalizarModo,
  resumoErroProvedor,
  statusParcial,
  testeBemSucedido,
  type ModoCaos,
} from "./fallbackRules.ts";

/** Extrai apenas a primeira linha da mensagem de erro, evitando vazar stack traces. */
function safeError(e: unknown, max = 200): string {
  const raw = e instanceof Error ? e.message : String(e);
  const firstLine = raw.split("\n")[0]?.trim() ?? "";
  return firstLine.slice(0, max) || "unknown_error";
}

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    // Parse mode do body (chaos engineering) — default 'real'
    let modo: ModoCaos = "real";
    if (req.method !== "GET") {
      const bodyJson = await req.json().catch(() => ({}));
      modo = normalizarModo((bodyJson as { mode?: unknown } | null)?.mode);
    }
    const mode = modo;

    const authHeader = req.headers.get("Authorization") ?? "";
    const jwt = authHeader.replace("Bearer ", "");
    if (!jwt) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: userData, error: userErr } = await supabase.auth.getUser(jwt);
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "invalid_token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Rate limit: máx 5 testes / 10min por admin (previne abuso e custo Resend)
    const { data: rl } = await supabase.rpc("check_rate_limit", {
      p_identifier: userData.user.id,
      p_identifier_type: "user",
      p_endpoint: "slack-fallback-test",
      p_max_requests: 5,
      p_window_seconds: 600,
    });
    const rateLimit = rl as { allowed: boolean; retry_after_seconds?: number } | null;
    if (rateLimit && !rateLimit.allowed) {
      return new Response(
        JSON.stringify({
          error: "rate_limited",
          message: "Limite de 5 testes a cada 10 minutos atingido",
          retry_after_seconds: rateLimit.retry_after_seconds,
        }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "Retry-After": String(rateLimit.retry_after_seconds ?? 600),
          },
        }
      );
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey && mode === "real") {
      return new Response(
        JSON.stringify({ error: "RESEND_API_KEY not configured", configured: false }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // A linha de fallback passou a ser por empresa (20261202090000). Esta
    // funcao usa service_role, logo a RLS nao a protege: sem o escopo, o teste
    // de um admin dispararia e-mail para os destinatarios de outra empresa.
    // `company_id` descendente com NULL no fim faz a linha da empresa vencer a
    // linha global.
    const empresaDoChamador = await callerCompanyId(supabase, {
      user: { id: userData.user.id },
      isServiceRole: false,
    });
    const { data: settings, error: settingsError } = await supabase
      .from("alert_notification_settings")
      .select("recipient_emails, enabled")
      .eq("setting_type", "slack_fallback")
      .or(companyScope(empresaDoChamador))
      .order("company_id", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle();

    // O `error` era descartado: falha de consulta virava "Fallback
    // desabilitado nas configurações" e mandava o admin procurar o problema no
    // interruptor errado.
    if (settingsError) {
      return new Response(
        JSON.stringify({
          error: "Não foi possível ler a configuração de fallback",
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!settings || !settings.enabled) {
      return new Response(JSON.stringify({ error: "Fallback desabilitado nas configurações" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const recipients = destinatariosValidos(settings.recipient_emails);
    if (recipients.length === 0) {
      return new Response(JSON.stringify({ error: "Nenhum destinatário configurado" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const from = Deno.env.get("RESEND_FROM_EMAIL") ?? "SecureWatch <alerts@securewatch.app>";
    const html = corpoDoTeste(userData.user.email ?? "sistema", new Date());

    // Dispatcher com injeção de falhas para prever gaps do sistema
    let emailStatus = 0;
    let emailOk = false;
    let body = "";
    let resendId: string | null = null;
    let perRecipient: Array<{ email: string; delivered: boolean; error?: string }> | null = null;

    if (mode === "timeout") {
      // Simula latência acima do orçamento (~8s) sem chamar Resend
      await new Promise((r) => setTimeout(r, 8000));
      emailStatus = 408;
      body = JSON.stringify({ simulated: true, reason: "timeout" });
    } else if (mode === "error_429") {
      emailStatus = 429;
      body = JSON.stringify({ simulated: true, reason: "rate_limited", retry_after: 30 });
    } else if (mode === "error_500") {
      emailStatus = 500;
      body = JSON.stringify({ simulated: true, reason: "upstream_provider_error" });
    } else if (mode === "partial_failure") {
      // Metade entrega, metade falha (simula bounce/reject por destinatário)
      const { entregues } = dividirEntrega(recipients.length);
      perRecipient = recipients.map((email, i) => ({
        email,
        delivered: i < entregues,
        error: i < entregues ? undefined : "invalid_recipient",
      }));
      const delivered = entregues;
      emailOk = delivered > 0;
      emailStatus = statusParcial(delivered, recipients.length);
      body = JSON.stringify({ simulated: true, delivered, failed: recipients.length - delivered });
    } else {
      // Modo real
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: recipients,
          subject: ASSUNTO_TESTE,
          html,
        }),
      });
      body = await emailRes.text();
      emailStatus = emailRes.status;
      emailOk = emailRes.ok;
      try {
        resendId = (JSON.parse(body) as { id?: string }).id ?? null;
      } catch {
        /* noop */
      }
    }

    const success =
      testeBemSucedido(
        mode,
        mode === "real"
          ? recipients.length
          : (perRecipient ?? []).filter((r) => r.delivered).length,
        recipients.length
      ) ||
      (mode === "real" && emailOk);

    // Auditoria — persiste em edge_function_logs para o card de histórico
    await supabase.from("edge_function_logs").insert({
      function_name: "slack-fallback-test",
      status: success ? "success" : "error",
      payload_summary: {
        triggered_by: userData.user.email,
        user_id: userData.user.id,
        mode,
        simulated: mode !== "real",
        recipients_count: recipients.length,
        // A lista ia inteira para edge_function_logs, tabela que qualquer
        // admin le: expunha a caixa de todo gestor de outra empresa.
        recipients: recipients.map(mascararEmail),
        per_recipient: perRecipient?.map((r) => ({ ...r, email: mascararEmail(r.email) })) ?? null,
        resend_status: emailStatus,
        resend_id: resendId,
        error: success ? null : resumoErroProvedor(body, 500),
      },
    });

    if (!success) {
      return new Response(
        JSON.stringify({
          error: mode === "real" ? "Falha no envio" : `Chaos [${mode}] simulou falha`,
          mode,
          simulated: mode !== "real",
          status: emailStatus,
          per_recipient: perRecipient,
          details: resumoErroProvedor(body),
        }),
        { status: emailStatus, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        mode,
        simulated: mode !== "real",
        recipients: recipients.length,
        per_recipient: perRecipient,
        resend_id: resendId,
        message:
          mode === "real"
            ? `Teste enviado para ${recipients.length} destinatário(s)`
            : `Chaos [${mode}] executado — verifique o histórico`,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(JSON.stringify({ error: safeError(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
