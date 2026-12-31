import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, handleCors } from "../_shared/cors.ts";
import { verifyAuth } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { identificadorDeLimite } from "../send-push-notification/pushRules.ts";
import {
  linhasDoUpsert,
  lotes,
  MAX_PAGINAS,
  motivoDaMeta,
  proximaPagina,
  resumoDaSincronizacao,
  TEMPLATES_POR_PAGINA,
  templatesDaPagina,
  type TemplateMeta,
} from "./templateRules.ts";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  const cors = handleCors(req);
  if (cors) return cors;

  try {
    let user;
    try {
      user = await verifyAuth(req);
    } catch {
      return json({ error: "Unauthorized" }, 401);
    }

    // Cota por usuario: antes era o header `x-forwarded-for` inteiro, cujo
    // primeiro item vem do cliente.
    const rateLimit = await checkRateLimit(
      identificadorDeLimite(user.id, req.headers.get("x-forwarded-for")),
      "sync-whatsapp-templates",
      10,
      60
    );
    if (!rateLimit.allowed) return json({ error: "Rate limit exceeded" }, 429);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // whatsapp_config e whatsapp_templates sao admin-only na RLS e a pagina so
    // mostra dados para admin; sem este gate qualquer usuario logado reescrevia
    // os templates globais da conta Meta da empresa.
    const { data: roles, error: rolesError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      // `super_admin` nao existe em app_role: no filtro, abortaria com 22P02.
      .in("role", ["admin", "Admin"]);
    if (rolesError) {
      console.error("sync-whatsapp-templates papeis:", rolesError.message);
      return json({ error: "role_lookup_failed" }, 503);
    }
    if (!roles || roles.length === 0) {
      return json({ error: "Forbidden: admin role required" }, 403);
    }

    // Credenciais da integracao lidas da tabela whatsapp_config (se access_token
    // nao estiver em env), ou das env vars padrao das demais functions.
    const envToken = Deno.env.get("WHATSAPP_ACCESS_TOKEN");
    const envPhoneNumberId = Deno.env.get("WHATSAPP_PHONE_NUMBER_ID");

    let accessToken = envToken ?? "";
    let phoneNumberId = envPhoneNumberId ?? "";

    if (!accessToken || !phoneNumberId) {
      const { data: cfg, error: cfgErr } = await supabase
        .from("whatsapp_config")
        .select("phone_number_id, access_token")
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();
      if (cfgErr) {
        console.error("sync-whatsapp-templates config:", cfgErr.message);
        return json({ error: "config_lookup_failed" }, 503);
      }
      if (cfg) {
        accessToken = cfg.access_token ?? accessToken;
        phoneNumberId = cfg.phone_number_id ?? phoneNumberId;
      }
    }

    if (!accessToken || !phoneNumberId) {
      return json({ error: "whatsapp_not_configured" }, 503);
    }

    // A Meta pagina o resultado: ler uma pagina so deixava a lista incompleta
    // para sempre em contas com mais de 100 templates.
    let url: string | null =
      `https://graph.facebook.com/v18.0/${phoneNumberId}/message_templates?limit=${TEMPLATES_POR_PAGINA}`;
    let paginas = 0;
    let recebidos = 0;
    let descartados = 0;
    let truncada = false;
    const coletados: TemplateMeta[] = [];

    while (url && paginas < MAX_PAGINAS) {
      let resposta: Response;
      try {
        resposta = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
      } catch (e) {
        console.error("sync-whatsapp-templates rede:", e);
        return json({ error: "meta_unreachable" }, 502);
      }

      const texto = await resposta.text();
      let corpo: unknown = null;
      try {
        corpo = texto ? JSON.parse(texto) : null;
      } catch {
        corpo = null;
      }

      if (!resposta.ok) {
        const motivo = motivoDaMeta(resposta.status, corpo);
        console.error("sync-whatsapp-templates meta:", motivo);
        return json({ error: "meta_request_failed", reason: motivo }, 502);
      }

      const pagina = templatesDaPagina(corpo);
      coletados.push(...pagina.templates);
      recebidos += pagina.templates.length + pagina.descartados;
      descartados += pagina.descartados;
      paginas += 1;
      url = proximaPagina(corpo);
    }

    if (url) truncada = true;

    // Lotes em vez de um upsert por template (100 requisicoes em serie estouravam
    // o tempo da edge e a conta ficava meio sincronizada).
    const agora = new Date().toISOString();
    let gravados = 0;
    let falhas = 0;
    for (const lote of lotes(linhasDoUpsert(coletados, agora))) {
      const { error } = await supabase
        .from("whatsapp_templates")
        .upsert(lote, { onConflict: "template_id" });
      if (error) {
        falhas += lote.length;
        console.error("sync-whatsapp-templates upsert:", error.message);
        continue;
      }
      gravados += lote.length;
    }

    const resposta = resumoDaSincronizacao({
      paginas,
      recebidos,
      descartados,
      gravados,
      falhas,
      truncada,
    });
    return json(resposta.body, resposta.status);
  } catch (err) {
    console.error("sync-whatsapp-templates error:", err);
    return json({ error: "Internal server error" }, 500);
  }
});
