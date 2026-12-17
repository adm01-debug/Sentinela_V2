import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireUserOrServiceRole } from "../_shared/auth.ts";
import { mensagemDoSlack, resultadoDoSlack, webhookEscolhido } from "./slackRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // verify_jwt = true aceita a chave publicavel no gateway; o gate real
    // acontece aqui (ver _shared/auth.ts).
    try {
      await requireUserOrServiceRole(req);
    } catch {
      return json({ error: "Unauthorized" }, 401);
    }

    let bruto: Record<string, unknown>;
    try {
      bruto = await req.json();
    } catch {
      return json({ error: "invalid_json" }, 400);
    }
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) {
      return json({ error: "invalid_payload" }, 400);
    }

    const escolhido = webhookEscolhido(bruto.webhookUrl, Deno.env.get("SLACK_WEBHOOK_URL"));
    if (!escolhido.url) {
      return json({ error: "slack_webhook_not_configured" }, 503);
    }

    const mensagem = mensagemDoSlack(bruto);
    if (!mensagem) {
      return json({ error: "message_required" }, 400);
    }

    const payload: Record<string, unknown> = { text: mensagem.text };
    if (mensagem.channel) payload.channel = mensagem.channel;
    if (mensagem.blocks) payload.blocks = mensagem.blocks;

    let resposta: Response;
    try {
      resposta = await fetch(escolhido.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      console.error("send-slack-notification rede:", e);
      return json({ error: "slack_unreachable" }, 502);
    }

    // O Slack responde 200 com o motivo da recusa no corpo.
    const corpo = await resposta.text();
    const resultado = resultadoDoSlack(resposta.status, corpo);
    if (!resultado.ok) {
      console.error("send-slack-notification slack:", resultado.motivo);
      return json(
        {
          error: "slack_send_failed",
          reason: resultado.motivo,
          ignored_webhook_url: escolhido.descartada,
        },
        resultado.status
      );
    }

    return json({ success: true, ignored_webhook_url: escolhido.descartada });
  } catch (error) {
    console.error("send-slack-notification error:", error);
    return json({ error: "Internal server error" }, 500);
  }
});
