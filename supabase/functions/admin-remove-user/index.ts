import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { checkRateLimit } from "../_shared/rateLimiting.ts";
import { callerCompanyId, requireUserOrServiceRole } from "../_shared/auth.ts";
import { identificadorDeLimite } from "../send-push-notification/pushRules.ts";
import {
  decisaoDeEscopo,
  ehAdmin,
  MAX_REMocoes_POR_MINUTO,
  motivoDaRemocao,
  podeEsgotarAdmins,
  podeRemover,
  respostaDaRemocao,
} from "./removeRules.ts";

// Remocao de usuario da conta (tela /users, `UsersPage` -> `useDeleteUser`).
//
// `auth.admin.deleteUser` apaga o login e o cascade de `profiles.id` /
// `user_roles.user_id` limpa o resto. `user_companies` nao tem FK para
// `auth.users`, entao e apagada na mao.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RemoveSchema = z.object({ user_id: z.string().uuid() });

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

    // Cota por usuario: o IP vinha do header do proprio cliente e todos atras
    // do mesmo NAT dividiam o limite.
    const rateLimitResult = await checkRateLimit(
      identificadorDeLimite(user.id, req.headers),
      "admin-remove-user",
      MAX_REMocoes_POR_MINUTO,
      60
    );
    if (!rateLimitResult.allowed) {
      return respond(
        { error: "Rate limit exceeded", retry_after: rateLimitResult.retryAfter },
        429
      );
    }

    const payload = RemoveSchema.safeParse(await req.json().catch(() => null));
    if (!payload.success) return respond({ error: "invalid_payload" }, 400);
    const targetId = payload.data.user_id;

    if (!podeRemover(user.id, targetId)) {
      return respond({ error: "Nao e possivel remover o proprio usuario" }, 400);
    }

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
      console.error("admin-remove-user papeis:", rolesError.message);
      return respond({ error: "role_lookup_failed" }, 503);
    }
    if (!ehAdmin((callerRoles ?? []).map((row: { role: string }) => String(row.role)))) {
      return respond({ error: "Apenas admin pode remover usuario" }, 403);
    }

    const callerCompany = await callerCompanyId(admin, { user, isServiceRole: false });

    const { data: targetLinks, error: linkError } = await admin
      .from("user_companies")
      .select("company_id")
      .eq("user_id", targetId);

    if (linkError) {
      console.error("admin-remove-user vinculos:", linkError.message);
      return respond({ error: "link_lookup_failed" }, 503);
    }

    const companies = (targetLinks ?? []).map((row: { company_id: string }) => row.company_id);
    const escopo = decisaoDeEscopo(callerCompany, companies);
    if (escopo === "no_caller_company") {
      return respond({ error: "Voce nao esta vinculado a uma empresa" }, 400);
    }
    if (escopo !== "ok") {
      return respond({ error: "Usuario de outra empresa" }, 403);
    }

    // Remover o ultimo admin deixaria a conta sem ninguem para convidar,
    // remover e premiar; antes isso passava sem checagem.
    const { data: alvoRoles, error: alvoRolesError } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", targetId);
    if (alvoRolesError) {
      console.error("admin-remove-user papeis do alvo:", alvoRolesError.message);
      return respond({ error: "role_lookup_failed" }, 503);
    }
    const alvoEhAdmin = ehAdmin(
      (alvoRoles ?? []).map((row: { role: string }) => String(row.role))
    );

    if (alvoEhAdmin) {
      const { data: irmaos, error: irmaosError } = await admin
        .from("user_companies")
        .select("user_id, user_roles!inner(role)")
        .in("company_id", companies)
        .in("user_roles.role", ["admin", "Admin"])
        .neq("user_id", targetId);
      if (irmaosError) {
        console.error("admin-remove-user admins da empresa:", irmaosError.message);
        return respond({ error: "role_lookup_failed" }, 503);
      }
      if (podeEsgotarAdmins((irmaos ?? []).length, alvoEhAdmin)) {
        return respond({ error: "last_admin_of_company" }, 409);
      }
    }

    const { error: unlinkError } = await admin
      .from("user_companies")
      .delete()
      .eq("user_id", targetId);
    if (unlinkError) {
      console.error("admin-remove-user desvinculo:", unlinkError.message);
      return respond({ error: "unlink_failed" }, 503);
    }

    // Os dados que identificam o removido somem no deleteUser (cascade), entao
    // sao lidos antes.
    const { data: alvo } = await admin
      .from("profiles")
      .select("email, full_name, department")
      .eq("id", targetId)
      .maybeSingle();
    const perfil = (alvo ?? {}) as {
      email?: string | null;
      full_name?: string | null;
      department?: string | null;
    };

    const { error: deleteError } = await admin.auth.admin.deleteUser(targetId);
    if (deleteError) {
      // A mensagem do provedor nao vai para a tela.
      const motivo = motivoDaRemocao(deleteError.message);
      console.error("admin-remove-user delete:", motivo.error);
      return respond({ error: motivo.error }, motivo.status);
    }

    const { error: auditError } = await admin.from("audit_logs").insert({
      action: "delete",
      entity_type: "profiles",
      entity_id: targetId,
      entity_name: perfil.full_name || perfil.email || targetId,
      module: "admin",
      severity: "high",
      description: "Remocao de usuario da conta pela tela /users",
      user_id: user.id,
      old_values: {
        email: perfil.email ?? null,
        full_name: perfil.full_name ?? null,
        department: perfil.department ?? null,
        company_ids: companies,
      },
    });
    if (auditError) console.error("admin-remove-user auditoria:", auditError.message);

    const resposta = respostaDaRemocao({ removeu: true, auditado: !auditError });
    return respond({ ...resposta.body, removed_user_id: targetId }, resposta.status);
  } catch (error) {
    console.error("admin-remove-user error:", error);
    return respond({ error: "Internal server error" }, 500);
  }
};

serve(handleRequest);
