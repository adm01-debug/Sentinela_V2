import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireServiceRole } from "../_shared/auth.ts";
import { montarMensagem, resultadoDoProvedor } from "./emailRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);
    await requireServiceRole(req);

    const resendKey = Deno.env.get("RESEND_API_KEY");
    // 503 e nao 500: sem a chave o envio esta indisponivel, nao quebrado.
    if (!resendKey) return json({ error: "email_provider_not_configured" }, 503);

    let bruto: Record<string, unknown>;
    try {
      bruto = await req.json();
    } catch {
      return json({ error: "invalid_json" }, 400);
    }
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) {
      return json({ error: "invalid_payload" }, 400);
    }

    const montada = montarMensagem(bruto);
    if ("erro" in montada) return json({ error: montada.erro }, 400);

    let resposta: Response;
    try {
      resposta = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: montada.mensagem.from,
          to: montada.mensagem.to,
          subject: montada.mensagem.subject,
          html: montada.mensagem.html,
          text: montada.mensagem.text || undefined,
        }),
      });
    } catch (e) {
      // Provedor inalcancavel (DNS/timeout) nao e erro interno do Sentinela.
      console.error("send-email-notification rede:", e);
      return json({ error: "email_provider_unreachable" }, 502);
    }

    // Corpo lido como texto e so entao parseado: 502 de proxy responde HTML e
    // o `response.json()` direto lancava TypeError.
    const texto = await resposta.text();
    let corpo: unknown = null;
    try {
      corpo = texto ? JSON.parse(texto) : null;
    } catch {
      corpo = null;
    }

    const resultado = resultadoDoProvedor(resposta.status, corpo);
    if (!resultado.ok) {
      console.error("send-email-notification provedor:", resultado.motivo);
      return json(
        {
          error: "email_send_failed",
          reason: resultado.motivo,
          rejected: montada.invalidos,
        },
        resultado.status
      );
    }

    return json({ success: true, id: resultado.id, rejected: montada.invalidos });
  } catch (err) {
    console.error("send-email-notification error:", err);
    return json({ error: "Internal server error" }, 500);
  }
});
