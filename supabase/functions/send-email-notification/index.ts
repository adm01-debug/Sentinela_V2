import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireServiceRole, requireUserOrServiceRole } from "../_shared/auth.ts";
import { montarMensagem, resultadoDoProvedor, destinatarioDoTeste } from "./emailRules.ts";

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

/**
 * Recusa da chamada manual: devolve o motivo, ou `null` quando e um teste
 * legitimo de administracao da propria empresa.
 *
 * Regras (todas necessarias):
 *  - corpo marcado `teste: true` ? usuario logado nao dispara e-mail de
 *    violacao para terceiros por esta porta;
 *  - JWT de usuario valido;
 *  - papel `admin` na propia empresa.
 */
async function recusaDeTesteManual(
  req: Request,
  bruto: Record<string, unknown>,
): Promise<string | null> {
  if (bruto.teste !== true) return "Forbidden: envio manual so para email de teste";
  let usuario: { id: string } | null = null;
  try {
    const auth = await requireUserOrServiceRole(req);
    usuario = auth.user;
  } catch {
    return "Unauthorized";
  }
  if (!usuario) return "Unauthorized";

  const admin = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data: papeis, error } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", usuario.id)
    .in("role", ["admin"])
    .limit(1);
  if (error) throw new Error("Falha ao verificar permissao");
  if (!papeis || papeis.length === 0) return "Forbidden: admin role required";
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    // Servidor (disparo de violacao, cron) segue pelo caminho unico: so a
    // service_role. O botao "Enviar Teste" do painel de alertas vinha com o
    // JWT do usuario e batia em 401 desde a #302 ? a tela dizia "enviado" sem
    // nada sair. Por isso o caminho do usuario logado existe, mas e estreito:
    // so para um e-mail de teste, so para administracao da MESMA empresa.
    let bruto: Record<string, unknown>;
    try {
      bruto = await req.json();
    } catch {
      return json({ error: "invalid_json" }, 400);
    }
    if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) {
      return json({ error: "invalid_payload" }, 400);
    }

    let papelDeServico = true;
    try {
      await requireServiceRole(req);
    } catch {
      papelDeServico = false;
    }

    const teste = bruto.teste === true;
    if (!papelDeServico) {
      const recusa = await recusaDeTesteManual(req, bruto);
      if (recusa) return json({ error: recusa }, 403);
    }
    if (teste) {
      const alvo = destinatarioDoTeste(bruto.to);
      if ("erro" in alvo) return json({ error: alvo.erro }, 400);
      bruto = { ...bruto, to: alvo.to };
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    // 503 e nao 500: sem a chave o envio esta indisponivel, nao quebrado.
    if (!resendKey) return json({ error: "email_provider_not_configured" }, 503);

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
