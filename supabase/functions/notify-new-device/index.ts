import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { credencialAusente } from "../_shared/env.ts";
import {
  ASSUNTO_DISPOSITIVO,
  corpoDoAlerta,
  fingerprint,
  formatarDataLogin,
  ipDoCabecalho,
  ipValido,
  temDadosSuficientes,
} from "./deviceRules.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NewDeviceNotification {
  userId: string;
  email: string;
  deviceInfo: {
    ipAddress: string;
    userAgent: string;
    browserName: string;
    osName: string;
    deviceType: string;
    location?: string;
  };
  loginTime: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // verify_jwt = true aceita a chave publicavel no gateway; sem este gate
  // qualquer visitante envia e-mail para qualquer endereco via Resend.
  let auth: Awaited<ReturnType<typeof requireUserOrServiceRole>>;
  try {
    auth = await requireUserOrServiceRole(req);
  } catch {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const body = await req.json().catch(() => ({}));
    const requested = (body ?? {}) as Partial<NewDeviceNotification>;
    // O IP e o da conexao vista pelo gateway, nao o que o navegador informou:
    // o body e forjavel. Sem cabecalho valido, cai para o IP informado.
    const ipConexao = ipDoCabecalho(req.headers);
    const deviceInfo = {
      ...(requested.deviceInfo ?? ({} as NewDeviceNotification["deviceInfo"])),
      ipAddress: ipConexao ?? requested.deviceInfo?.ipAddress ?? "",
    };

    // A identidade vem do JWT: sem isso qualquer usuario logado mandava e-mail
    // de alerta de seguranca para qualquer endereco e forjava `login_security_events`
    // de outro usuario (a edge grava com service_role). service_role segue livre
    // para notificar qualquer usuario a partir de automacao.
    const userId = auth.isServiceRole ? requested.userId : auth.user?.id;
    const email = auth.isServiceRole ? requested.email : (auth.user?.email ?? undefined);
    const loginTime = requested.loginTime ?? new Date().toISOString();

    if (!userId || !email) {
      return new Response(JSON.stringify({ error: "userId e email são obrigatórios" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Sem IP e sem navegador nao ha o que o usuario reconhecer: o e-mail vira
    // ruido e ensina o usuario a ignorar alerta de seguranca.
    if (!temDadosSuficientes(deviceInfo)) {
      return new Response(JSON.stringify({ success: true, skipped: "dados_insuficientes" }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    console.warn(`Processing new device notification for user: ${userId}`);

    // Log the security event
    // `ip_address` e inet: texto arbitrario derrubava o insert e o evento de
    // seguranca se perdia justamente no login suspeito.
    const { error: eventoErr } = await supabase.from("login_security_events").insert({
      user_id: userId,
      event_type: "new_device_login",
      ip_address: ipValido(deviceInfo.ipAddress),
      user_agent: String(deviceInfo.userAgent ?? "").slice(0, 500) || null,
      device_fingerprint: fingerprint(deviceInfo),
      location: String(deviceInfo.location ?? "").slice(0, 200) || null,
      metadata: {
        browser: deviceInfo.browserName ?? null,
        os: deviceInfo.osName ?? null,
        device_type: deviceInfo.deviceType ?? null,
        login_time: loginTime,
      },
    });
    if (eventoErr) {
      console.error("notify-new-device: falha ao gravar login_security_events", eventoErr.code);
    }

    // Send email notification via Resend API
    const formattedTime = formatarDataLogin(loginTime);

    const emailHtml = corpoDoAlerta(deviceInfo, formattedTime);

    // A chave era lida em `:5` e NUNCA conferida: sem ela o cabecalho ia como
    // `Bearer undefined`, a Resend respondia 401, e o `response.ok` nao era
    // checado — a funcao devolvia HTTP 200 com `success: true` e o corpo de erro
    // da Resend embrulhado como se fosse resultado. O usuario nunca era avisado
    // de que um dispositivo novo entrou na conta dele.
    const semChave = credencialAusente("RESEND_API_KEY");
    if (semChave) {
      return new Response(JSON.stringify(semChave), {
        status: 503,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Sentinela Security <security@resend.dev>",
        to: [email],
        subject: ASSUNTO_DISPOSITIVO,
        html: emailHtml,
      }),
    });

    const emailResult = await emailResponse.json();

    // `response.ok` nunca era checado: erro do provedor virava `success: true`.
    if (!emailResponse.ok) {
      console.error("notify-new-device: Resend recusou o envio", emailResponse.status);
      return new Response(
        JSON.stringify({
          error: "o provedor de e-mail recusou o envio",
          code: "resend_upstream_error",
          upstream_status: emailResponse.status,
          detail: emailResult,
        }),
        { status: 502, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    return new Response(JSON.stringify({ success: true, emailResult }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    console.error("Error in notify-new-device:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
