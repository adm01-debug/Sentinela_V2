import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { credencialAusente } from "../_shared/env.ts";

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
    const deviceInfo = requested.deviceInfo ?? ({} as NewDeviceNotification["deviceInfo"]);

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

    console.warn(`Processing new device notification for user: ${userId}`);

    // Log the security event
    await supabase.from("login_security_events").insert({
      user_id: userId,
      event_type: "new_device_login",
      ip_address: deviceInfo.ipAddress,
      user_agent: deviceInfo.userAgent,
      device_fingerprint: `${deviceInfo.browserName}-${deviceInfo.osName}-${deviceInfo.ipAddress}`,
      location: deviceInfo.location,
      metadata: {
        browser: deviceInfo.browserName,
        os: deviceInfo.osName,
        device_type: deviceInfo.deviceType,
        login_time: loginTime,
      },
    });

    // Send email notification via Resend API
    const formattedTime = new Date(loginTime).toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      dateStyle: "full",
      timeStyle: "medium",
    });

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
          .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
          .device-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .device-info h3 { margin: 0 0 15px 0; color: #667eea; }
          .info-row { display: flex; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
          .info-label { font-weight: 600; width: 120px; color: #6b7280; }
          .info-value { color: #111827; }
          .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Alerta de Segurança</h1>
            <p>Novo dispositivo detectado</p>
          </div>
          <div class="content">
            <p>Olá,</p>
            <p>Detectamos um login em sua conta a partir de um <strong>novo dispositivo ou localização</strong>. Se foi você, pode ignorar este email.</p>
            
            <div class="device-info">
              <h3>📱 Informações do Dispositivo</h3>
              <div class="info-row">
                <span class="info-label">📅 Data/Hora:</span>
                <span class="info-value">${formattedTime}</span>
              </div>
              <div class="info-row">
                <span class="info-label">🌐 IP:</span>
                <span class="info-value">${deviceInfo.ipAddress}</span>
              </div>
              <div class="info-row">
                <span class="info-label">🖥️ Navegador:</span>
                <span class="info-value">${deviceInfo.browserName}</span>
              </div>
              <div class="info-row">
                <span class="info-label">💻 Sistema:</span>
                <span class="info-value">${deviceInfo.osName}</span>
              </div>
              <div class="info-row">
                <span class="info-label">📍 Tipo:</span>
                <span class="info-value">${deviceInfo.deviceType}</span>
              </div>
              ${
                deviceInfo.location
                  ? `
              <div class="info-row">
                <span class="info-label">📍 Local:</span>
                <span class="info-value">${deviceInfo.location}</span>
              </div>
              `
                  : ""
              }
            </div>
            
            <div class="warning">
              <strong>⚠️ Não reconhece este acesso?</strong>
              <p>Se você não realizou este login, sua conta pode estar comprometida. Recomendamos:</p>
              <ul>
                <li>Alterar sua senha imediatamente</li>
                <li>Ativar autenticação de dois fatores (2FA)</li>
                <li>Revisar os dispositivos conectados</li>
              </ul>
            </div>
          </div>
          <div class="footer">
            <p>Este é um email automático de segurança do Sentinela.</p>
            <p>© ${new Date().getFullYear()} Sentinela - Sistema de Monitoramento</p>
          </div>
        </div>
      </body>
      </html>
    `;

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
        subject: "🔐 Novo dispositivo detectado em sua conta",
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
