import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { callerCompanyId, requireUserOrServiceRole } from "../_shared/auth.ts";
import { corpoDoAck, decisaoDoUpdate, resumoDoAck, violacaoDoAgente } from "./ackRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key",
};

const BodySchema = z.object({
  violation_id: z.string().uuid(),
  action: z.enum(["notified", "acknowledged"]),
  reason: z.string().max(2000).optional(),
  device: z.string().max(200).optional(),
});

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const agentKey = req.headers.get("x-agent-key");
    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
    }
    const { violation_id, action, reason, device } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Duas credenciais aceitas:
    // - agente desktop (x-agent-key validada em agent_keys), fluxo original;
    // - painel web (JWT de admin), para o gestor registrar a ciencia do
    //   funcionario presencialmente. Sem este segundo caminho o reconhecimento
    //   so existia via agente e a tela nunca preenchia employee_acknowledged_*.
    let keyRowId: string | null = null;
    let callerId: string | null = null;
    let callerEmail = "agent:unknown";
    let scopeCompanyId: string | null = null;
    let scopeEmployeeName: string | null = null;

    if (agentKey) {
      const { data: keyRow, error: keyErr } = await supabase
        .from("agent_keys")
        .select("id, company_id, employee_name, is_active")
        .eq("agent_key", agentKey)
        .maybeSingle();

      // Erro de banco nao e chave invalida: mascarar um como o outro fazia o
      // agente descartar a credencial durante indisponibilidade.
      if (keyErr) {
        console.error("acknowledge-violation key error:", keyErr);
        return json({ error: "Nao foi possivel validar a chave do agente" }, 503);
      }
      if (!keyRow || !keyRow.is_active) return json({ error: "Invalid agent key" }, 401);

      keyRowId = keyRow.id;
      scopeCompanyId = keyRow.company_id;
      scopeEmployeeName = keyRow.employee_name;
      callerEmail = `agent:${keyRow.employee_name ?? "unknown"}`;
    } else {
      const ctx = await requireUserOrServiceRole(req);
      if (!ctx.user) return json({ error: "Missing x-agent-key or user token" }, 401);

      const { data: isAdmin, error: roleErr } = await supabase.rpc("has_role", {
        _user_id: ctx.user.id,
        _role: "admin",
      });
      if (roleErr) {
        console.error("acknowledge-violation role error:", roleErr);
        return json({ error: "Nao foi possivel verificar a permissao" }, 503);
      }
      if (!isAdmin) return json({ error: "Forbidden" }, 403);

      callerId = ctx.user.id;
      callerEmail = ctx.user.email ?? "painel";
      scopeCompanyId = await callerCompanyId(supabase, ctx);
    }

    const { data: violation, error: vErr } = await supabase
      .from("security_violations")
      .select("id, company_id, employee_name, employee_acknowledged_at, employee_ack_signature")
      .eq("id", violation_id)
      .maybeSingle();

    if (vErr) {
      console.error("acknowledge-violation load error:", vErr);
      return json({ error: "Nao foi possivel carregar a violacao" }, 503);
    }
    if (!violation) return json({ error: "Violation not found" }, 404);

    // Escopo do agente: compara a empresa e casa o nome tolerando acento/caixa.
    // Antes era `!==` cru: colaborador cadastrado com acento recebia 403 na
    // propria violacao.
    if (
      !violacaoDoAgente(violation, {
        company_id: scopeCompanyId,
        employee_name: scopeEmployeeName,
      }) &&
      !scopeEmployeeName
    ) {
      // sem colaborador na chave, so a empresa vale
      if (scopeCompanyId && violation.company_id !== scopeCompanyId) {
        return json({ error: "Forbidden" }, 403);
      }
    } else if (
      !violacaoDoAgente(violation, {
        company_id: scopeCompanyId,
        employee_name: scopeEmployeeName,
      })
    ) {
      return json({ error: "Forbidden" }, 403);
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("cf-connecting-ip") ||
      "unknown";

    const now = new Date().toISOString();
    const update: Record<string, unknown> = {};
    const jaReconhecidoAntes = Boolean(violation.employee_acknowledged_at);

    if (action === "notified") {
      update.employee_notified_at = now;
      update.notified_employee = true;
    } else {
      if (jaReconhecidoAntes) {
        return json(corpoDoAck(true, violation.employee_ack_signature ?? null));
      }
      update.employee_acknowledged_at = now;
      update.employee_ack_reason = reason ?? null;
      update.employee_ack_signature = await sha256Hex(
        `${violation_id}|${violation.employee_name ?? ""}|${violation.company_id}|${now}`
      );
      update.employee_ack_ip = ip;
      update.employee_ack_device = device ?? null;
      update.notified_employee = true;
    }

    // UPDATE condicional: com `.is(null)` a assinatura de quem chegou primeiro
    // fica; a segunda requisicao atualiza zero linhas em vez de reescrever a
    // prova de ciencia. `select` conta quantas linhas mudaram de fato.
    let escrita = supabase.from("security_violations").update(update).eq("id", violation_id);
    if (action === "acknowledged") {
      escrita = escrita.is("employee_acknowledged_at", null);
    }
    const { data: afetadas, error: uErr } = await escrita.select("id");

    if (uErr) {
      console.error("acknowledge-violation update error:", uErr);
      return json({ error: "Nao foi possivel registrar o reconhecimento" }, 500);
    }

    const linhas = (afetadas as unknown as Array<{ id: string }> | null)?.length ?? 0;
    const decisao = decisaoDoUpdate(linhas, jaReconhecidoAntes, null);

    if (action === "acknowledged" && linhas === 0 && !jaReconhecidoAntes) {
      // Outra requisicao gravou no meio do caminho: devolve o comprovante dela.
      const { data: atual } = await supabase
        .from("security_violations")
        .select("employee_acknowledged_at, employee_ack_signature")
        .eq("id", violation_id)
        .maybeSingle();
      return json(corpoDoAck(true, atual?.employee_ack_signature ?? null));
    }

    // Auditoria: antes era gravada sem checar `error`, entao o reconhecimento
    // ficava sem trilha e o chamador recebia sucesso pleno.
    const { error: auditErr } = await supabase.from("settings_audit_log").insert({
      action: action === "notified" ? "violation_notified_employee" : "violation_acknowledged",
      entity_type: "security_violation",
      entity_id: violation_id,
      entity_name: violation.employee_name,
      user_id: callerId ?? "00000000-0000-0000-0000-000000000000",
      user_email: callerEmail,
      new_value: { ...update, ip, agent_key_id: keyRowId },
    });
    if (auditErr) console.error("acknowledge-violation audit error:", auditErr);

    return json({
      ...decisao.body,
      ...resumoDoAck(action, false, !auditErr),
    });
  } catch (error) {
    console.error("acknowledge-violation error:", error);
    return json({ error: "Erro inesperado ao registrar o reconhecimento" }, 500);
  }
});
