import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { callerCompanyId, requireUserOrServiceRole } from "../_shared/auth.ts";
import { identificadorDeLimite } from "../send-push-notification/pushRules.ts";
import {
  ehAdmin,
  emailNormalizado,
  limiteDeConvites,
  motivoDoConvite,
  nomeNormalizado,
  papelNormalizado,
  papelPermitido,
  respostaDoConvite,
} from "./inviteRules.ts";

// Convite de usuario (tela /admin/users/invite -> InviteUserPage -> useInviteUser).
//
//   1. `auth.admin.inviteUserByEmail` cria o login e envia o link;
//   2. `user_roles` recebe o papel escolhido (e por esta tabela que o app autoriza);
//   3. `user_companies` vincula o convidado a empresa de quem convidou.
// Se o passo 2 ou 3 falhar, o login recem-criado e apagado (rollback), para nao
// deixar usuario sem papel e sem empresa.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

export const handleRequest = async (req: Request): Promise<Response> => {
  const respond = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    let user;
    try {
      ({ user } = await requireUserOrServiceRole(req));
    } catch {
      user = null;
    }
    if (!user) return respond({ error: "Unauthorized" }, 401);

    // Cota por usuario: antes era o primeiro item de `x-forwarded-for`, que o
    // cliente controla, e todo mundo atras do mesmo NAT dividia o limite.
    const rateLimitResult = await checkRateLimit(
      identificadorDeLimite(user.id, req.headers),
      "admin-invite-user",
      limiteDeConvites(Deno.env.get("INVITE_RATE_LIMIT")),
      60
    );
    if (!rateLimitResult.allowed) {
      return respond(
        { error: "Rate limit exceeded", retry_after: rateLimitResult.retryAfter },
        429
      );
    }

    const corpo = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const email = emailNormalizado(corpo?.email);
    if (!email) return respond({ error: "invalid_email" }, 400);

    const papel = papelNormalizado(corpo?.role);
    if (!papel) return respond({ error: "invalid_role" }, 400);
    const fullName = nomeNormalizado(corpo?.full_name);

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: callerRoles, error: rolesError } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    // Erro de banco nao e "nao e admin".
    if (rolesError) {
      console.error("admin-invite-user papeis:", rolesError.message);
      return respond({ error: "role_lookup_failed" }, 503);
    }

    const papeisDoChamador = (callerRoles ?? []).map((row: { role: string }) => String(row.role));
    if (!ehAdmin(papeisDoChamador)) {
      return respond({ error: "Apenas admin pode convidar usuario" }, 403);
    }

    // Admin comum nao promove ninguem a admin.
    const permissao = papelPermitido(papel, papeisDoChamador);
    if (!permissao.ok) return respond({ error: permissao.reason }, 403);
    const role = permissao.role;

    const companyId = await callerCompanyId(admin, { user, isServiceRole: false });
    if (!companyId) {
      return respond({ error: "Voce nao esta vinculado a uma empresa" }, 400);
    }

    const siteUrl = (Deno.env.get("SITE_URL") || "https://sentinela-v2.vercel.app").replace(
      /\/$/,
      ""
    );

    const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
      // /reset-password ja consome a sessao que o link abre e troca a senha.
      redirectTo: `${siteUrl}/reset-password`,
    });

    if (inviteError || !invited?.user) {
      // A mensagem do provedor nao vai para a tela.
      const motivo = motivoDoConvite(inviteError?.message ?? "");
      if (motivo.status >= 500) console.error("admin-invite-user convite:", motivo.error);
      return respond({ error: motivo.error }, motivo.status);
    }

    const invitedId = invited.user.id;

    // `handle_new_user` ja grava 'user' ao criar o login; insert comum bate no
    // UNIQUE(user_id, role) e apagava o convite. ignoreDuplicates nao troca o
    // papel ja gravado pelo gatilho.
    const { error: roleInsertError } = await admin
      .from("user_roles")
      .upsert({ user_id: invitedId, role }, { onConflict: "user_id,role", ignoreDuplicates: true });

    if (roleInsertError) {
      console.error("admin-invite-user papel:", roleInsertError.message);
      await admin.auth.admin.deleteUser(invitedId);
      const resposta = respostaDoConvite({ ok: false, falhou: "role" });
      return respond(resposta.body, resposta.status);
    }

    // Mesmo motivo do papel: o gatilho do login ja vincula a empresa.
    const { error: linkError } = await admin
      .from("user_companies")
      .upsert({ user_id: invitedId, company_id: companyId }, { onConflict: "user_id,company_id", ignoreDuplicates: true });

    if (linkError) {
      console.error("admin-invite-user vinculo:", linkError.message);
      await admin.auth.admin.deleteUser(invitedId);
      const resposta = respostaDoConvite({ ok: false, falhou: "company" });
      return respond(resposta.body, resposta.status);
    }

    if (fullName) {
      // Nome e cosmetico: o perfil ja existe (o e-mail veio do convite), entao a
      // falha aqui nao desfaz o convite.
      await admin.from("profiles").update({ full_name: fullName }).eq("id", invitedId);
    }

    const resposta = respostaDoConvite({ ok: true });
    return respond({ ...resposta.body, user_id: invitedId, email, role, company_id: companyId });
  } catch (error) {
    console.error("admin-invite-user error:", error);
    return respond({ error: "Internal server error" }, 500);
  }
};

serve(handleRequest);
