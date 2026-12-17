import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import {
  ASSUNTO_RESET,
  corpoDoEmail,
  normalizarEmail,
  urlDoReset,
  usuarioInexistente,
} from "./mailRules.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PasswordResetRequest {
  email: string;
}

const handler = async (req: Request): Promise<Response> => {
  console.log("send-password-reset function called");

  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const corpo = (await req.json().catch(() => ({}))) as Partial<PasswordResetRequest>;
    // E-mail passado direto ao Resend: quebra de linha em `to` injeta cabecalho,
    // e o Resend recusa o resto com 422. Valida antes de gastar chamada.
    const email = normalizarEmail(corpo.email);

    if (!email) {
      return new Response(JSON.stringify({ error: "Valid email is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // O ADR manda log PII-safe (docs/ADR.md): o email do colaborador nao pode
    // ir para o log da edge, e este `console.log` rodava antes ate da checagem
    // de admin. O log de auditoria util (quem pediu, para qual id) fica depois
    // da autorizacao e sem o email em claro.

    // Create Supabase admin client
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Esta function gera um link de recuperacao para QUALQUER email usando a
    // service_role: sem checar quem chama, qualquer conta logada (ou o anon,
    // se verify_jwt ja passou) dispararia reset para o email que quisesse.
    // Exige admin — e o unico caller legitimo e a aprovacao no painel.
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const userClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();
    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { data: isAdmin } = await supabaseAdmin.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });

    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Generate password reset link using Supabase Admin API
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email: email,
      options: {
        redirectTo: urlDoReset(Deno.env.get("SITE_URL") ?? ""),
      },
    });

    if (linkError) {
      if (usuarioInexistente(linkError)) {
        return new Response(
          JSON.stringify({ error: "user_not_found", message: "Nenhuma conta com este e-mail." }),
          { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
      console.error("Error generating reset link:", linkError);
      return new Response(JSON.stringify({ error: "Failed to generate reset link" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const resetLink = linkData?.properties?.action_link;

    if (!resetLink) {
      console.error("No reset link generated");
      return new Response(JSON.stringify({ error: "Failed to generate reset link" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Sem RESEND_API_KEY o Resend responde 401 e a solicitacao aprovada nunca
    // chegava ao usuario. O SMTP nativo do Supabase Auth esta habilitado
    // (external_email_enabled), entao caimos nele via resetPasswordForEmail,
    // que usa o template de recuperacao e o mesmo redirectTo.
    if (!RESEND_API_KEY) {
      const { error: mailError } = await supabaseAdmin.auth.resetPasswordForEmail(email, {
        redirectTo: urlDoReset(Deno.env.get("SITE_URL") ?? ""),
      });

      if (mailError) {
        console.error("Supabase native reset email error:", mailError);
        return new Response(JSON.stringify({ error: "Failed to send reset email" }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      return new Response(
        JSON.stringify({
          success: true,
          message: "Password reset email sent",
          provider: "supabase",
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Send email via Resend REST API
    const emailHtml = corpoDoEmail(resetLink);

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Sistema <onboarding@resend.dev>",
        to: [email],
        subject: ASSUNTO_RESET,
        html: emailHtml,
      }),
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.text();
      console.error("Resend API error:", errorData);
      throw new Error(`Failed to send email: ${errorData}`);
    }

    await emailResponse.json();

    return new Response(
      JSON.stringify({ success: true, message: "Password reset email sent", provider: "resend" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in send-password-reset function:", error);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
