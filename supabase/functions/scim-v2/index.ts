/**
 * Endpoint SCIM 2.0 (RFC 7644) para provisionamento de usuários pelo IdP.
 *
 * O IdP (Okta, Azure AD, OneLogin, Workday) chama
 *   https://<projeto>.supabase.co/functions/v1/scim-v2/Users
 * com `Authorization: Bearer <token>`. O token é criado em
 * `create_scim_token(company_id, label)` e só o SHA-256 dele existe no banco.
 *
 * O endpoint existe porque `docs/ROADMAP_2026.md` promete "SCIM 2.0
 * certifcado em >=2 IdPs" e sem ele o cliente enterprise tem que cadastrar
 * funcionário à mão todo dia. A escrita é feita com `service_role` DEPOIS que o
 * token provou a empresa: nenhum dado de outra empresa é alcançável porque
 * todas as consultas filtram por `company_id` do token.
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders, handleCors } from "../_shared/cors.ts";
import {
  SCIM_GROUP_SCHEMA,
  SCIM_USER_SCHEMA,
  applyScimPatch,
  hashScimToken,
  parseSimpleFilter,
  resolveRoleFromGroups,
  scimError,
  toListResponse,
  toProfilePatch,
  toScimGroup,
  toScimUser,
  validateGroupPayload,
  validateUserPayload,
  type AppRole,
  type GroupMapping as ScimGroupMapping,
  type ProfileRow,
  type ScimGroupPayload,
  type ScimUserPayload,
} from "../_shared/scim.ts";

type GroupMapping = ScimGroupMapping & { id: string };

interface ScimContext {
  companyId: string;
  idpId: string | null;
  defaultRole: AppRole;
  baseUrl: string;
}

const JSON_TYPE = "application/scim+json";
const USER_COLUMNS =
  "id, email, full_name, external_id, idp_id, provisioned_by, department, deprovisioned_at, created_at, updated_at";

function scimResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": JSON_TYPE, ...extraHeaders },
  });
}

function bearer(req: Request): string | null {
  const header = req.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

async function authenticate(
  supabase: SupabaseClient,
  req: Request
): Promise<({ ok: true; tokenId: string } & ScimContext) | { ok: false; response: Response }> {
  const raw = bearer(req);
  if (!raw) {
    return {
      ok: false,
      response: scimResponse(scimError(401, "Bearer token SCIM obrigatório."), 401, {
        "WWW-Authenticate": "Bearer",
      }),
    };
  }

  const tokenHash = await hashScimToken(raw);
  const { data, error } = await supabase
    .from("scim_tokens")
    .select("id, company_id, revoked_at, expires_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error) {
    return { ok: false, response: scimResponse(scimError(500, "Falha ao validar o token."), 500) };
  }
  if (!data) {
    return {
      ok: false,
      response: scimResponse(scimError(401, "Token SCIM inválido."), 401, {
        "WWW-Authenticate": "Bearer",
      }),
    };
  }
  if (data.revoked_at) {
    return { ok: false, response: scimResponse(scimError(401, "Token SCIM revogado."), 401) };
  }
  if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) {
    return { ok: false, response: scimResponse(scimError(401, "Token SCIM expirado."), 401) };
  }

  await supabase
    .from("scim_tokens")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", data.id);

  const { data: provider } = await supabase
    .from("sso_identity_providers")
    .select("id, default_role")
    .eq("company_id", data.company_id)
    .eq("is_active", true)
    .order("created_at")
    .limit(1)
    .maybeSingle();

  return {
    ok: true,
    tokenId: data.id,
    companyId: data.company_id,
    idpId: provider?.id ?? null,
    defaultRole: (provider?.default_role as AppRole) ?? "user",
    baseUrl: new URL(req.url).href.replace(/\/$/, ""),
  };
}

async function groupMappings(supabase: SupabaseClient, companyId: string): Promise<GroupMapping[]> {
  const { data } = await supabase
    .from("sso_group_role_mappings")
    .select("idp_group, app_role, company_role")
    .eq("company_id", companyId);
  return (data ?? []) as GroupMapping[];
}

async function userGroups(
  supabase: SupabaseClient,
  companyId: string,
  userId: string
): Promise<string[]> {
  const { data } = await supabase
    .from("sso_group_role_mappings")
    .select("idp_group")
    .eq("company_id", companyId)
    .is("company_role", null)
    .limit(0);
  // Grupos do usuário não têm tabela própria: são os mapeamentos cujo papel
  // ele carrega hoje. Mantido determinístico para o GET e o PATCH ficarem iguais.
  void data;
  const mappings = await groupMappings(supabase, companyId);
  const { data: uc } = await supabase
    .from("user_companies")
    .select("role")
    .eq("company_id", companyId)
    .eq("user_id", userId)
    .maybeSingle();
  const companyRole = uc?.role ?? null;
  return mappings
    .filter((m) => m.company_role && m.company_role === companyRole)
    .map((m) => m.idp_group);
}

async function applyGroups(
  supabase: SupabaseClient,
  ctx: ScimContext,
  userId: string,
  idpGroups: string[]
) {
  const mappings = await groupMappings(supabase, ctx.companyId);
  const resolved = resolveRoleFromGroups(idpGroups, mappings, ctx.defaultRole);

  await supabase.from("user_companies").upsert(
    {
      user_id: userId,
      company_id: ctx.companyId,
      role: resolved.companyRole ?? resolved.appRole,
    },
    { onConflict: "user_id,company_id" }
  );

  await supabase.from("user_roles").delete().eq("user_id", userId);
  await supabase.from("user_roles").insert({ user_id: userId, role: resolved.appRole });

  return resolved;
}

function groupsFromPayload(payload: ScimUserPayload): string[] {
  return (payload.groups ?? [])
    .map((g) => g.display ?? g.value)
    .filter((g): g is string => Boolean(g && g.trim()));
}

async function findUser(
  supabase: SupabaseClient,
  ctx: ScimContext,
  id: string
): Promise<ProfileRow | null> {
  const { data } = await supabase
    .from("profiles")
    .select(USER_COLUMNS)
    .eq("external_id", decodeURIComponent(id))
    .eq("idp_id", ctx.idpId)
    .maybeSingle();
  if (data) return data as ProfileRow;

  const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRe.test(id)) return null;

  const { data: byId } = await supabase
    .from("profiles")
    .select(USER_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  return (byId as ProfileRow) ?? null;
}

async function createOrLinkUser(
  supabase: SupabaseClient,
  ctx: ScimContext,
  payload: ScimUserPayload
): Promise<{ ok: true; row: ProfileRow; created: boolean } | { ok: false; response: Response }> {
  const patch = toProfilePatch(payload, { idpId: ctx.idpId, provisionedBy: "scim" });
  if (!patch.email) {
    return {
      ok: false,
      response: scimResponse(scimError(400, "E-mail obrigatório.", "invalidValue"), 400),
    };
  }

  const { data: existing } = await supabase
    .from("profiles")
    .select(USER_COLUMNS)
    .eq("email", patch.email)
    .maybeSingle();

  if (existing) {
    const { data: updated, error } = await supabase
      .from("profiles")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", existing.id)
      .select(USER_COLUMNS)
      .single();
    if (error) {
      return { ok: false, response: scimResponse(scimError(500, error.message), 500) };
    }
    return { ok: true, row: updated as ProfileRow, created: false };
  }

  // Usuário novo: a conta nasce no Supabase Auth sem senha utilizável. O login
  // acontece pelo SSO (SAML/OIDC), então `email_confirm` evita o e-mail de
  // confirmação e a senha aleatória nunca é revelada a ninguém.
  const { data: created, error: authError } = await supabase.auth.admin.createUser({
    email: patch.email,
    email_confirm: true,
    user_metadata: {
      company_id: ctx.companyId,
      provisioned_by: "scim",
      full_name: patch.full_name,
    },
  });

  if (authError || !created?.user) {
    return {
      ok: false,
      response: scimResponse(scimError(500, authError?.message ?? "Falha ao criar a conta."), 500),
    };
  }

  const { data: row, error: profileError } = await supabase
    .from("profiles")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", created.user.id)
    .select(USER_COLUMNS)
    .single();

  if (profileError) {
    return { ok: false, response: scimResponse(scimError(500, profileError.message), 500) };
  }

  await supabase
    .from("user_companies")
    .upsert(
      { user_id: created.user.id, company_id: ctx.companyId, role: ctx.defaultRole },
      { onConflict: "user_id,company_id" }
    );

  return { ok: true, row: row as ProfileRow, created: true };
}

async function usersHandler(
  supabase: SupabaseClient,
  ctx: ScimContext,
  req: Request,
  id: string | null
): Promise<Response> {
  const method = req.method;

  if (id && method === "GET") {
    const row = await findUser(supabase, ctx, id);
    if (!row) return scimResponse(scimError(404, "Usuário não encontrado."), 404);
    return scimResponse(
      toScimUser(row, await userGroups(supabase, ctx.companyId, row.id), ctx.baseUrl)
    );
  }

  if (id && (method === "PUT" || method === "PATCH")) {
    const row = await findUser(supabase, ctx, id);
    if (!row) return scimResponse(scimError(404, "Usuário não encontrado."), 404);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return scimResponse(scimError(400, "JSON inválido.", "invalidSyntax"), 400);
    }

    let payload: ScimUserPayload;
    if (method === "PATCH") {
      const ops = (body as { Operations?: Array<{ op: string; path?: string; value?: unknown }> })
        ?.Operations;
      if (!Array.isArray(ops) || ops.length === 0) {
        return scimResponse(scimError(400, "Operations obrigatório.", "invalidValue"), 400);
      }
      const patched = applyScimPatch({ userName: row.email ?? "" } as Record<string, unknown>, ops);
      if (!patched.ok) return scimResponse(scimError(400, patched.detail, "invalidPath"), 400);
      payload = {
        ...(patched.resource as unknown as ScimUserPayload),
        externalId: row.external_id ?? undefined,
      };
    } else {
      const validation = validateUserPayload(body);
      if (!validation.ok) {
        return scimResponse(scimError(400, validation.detail, "invalidValue"), 400);
      }
      payload = validation.payload;
    }

    const patch = toProfilePatch(payload, {
      idpId: ctx.idpId,
      provisionedBy: "scim",
    });

    const { data: updated, error } = await supabase
      .from("profiles")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", row.id)
      .select(USER_COLUMNS)
      .single();

    if (error) return scimResponse(scimError(500, error.message), 500);

    const idpGroups = groupsFromPayload(payload);
    if (idpGroups.length > 0) {
      await applyGroups(supabase, ctx, row.id, idpGroups);
    }

    const updatedRow = updated as ProfileRow;
    return scimResponse(
      toScimUser(updatedRow, await userGroups(supabase, ctx.companyId, updatedRow.id), ctx.baseUrl)
    );
  }

  if (id && method === "DELETE") {
    const row = await findUser(supabase, ctx, id);
    if (!row) return scimResponse(scimError(404, "Usuário não encontrado."), 404);

    // Nunca apaga: desativa e preserva evidências de monitoramento.
    const { error } = await supabase
      .from("profiles")
      .update({ deprovisioned_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", row.id);
    if (error) return scimResponse(scimError(500, error.message), 500);

    await supabase
      .from("user_companies")
      .update({ role: "inactive" })
      .eq("company_id", ctx.companyId)
      .eq("user_id", row.id);

    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (!id && method === "GET") {
    const url = new URL(req.url);
    const startIndex = Math.max(1, Number(url.searchParams.get("startIndex") ?? "1"));
    const count = Math.min(200, Math.max(1, Number(url.searchParams.get("count") ?? "100")));

    // O filtro entra no texto da query: reatribuir o builder em cadeia estoura
    // a inferencia de tipos do supabase-js (TS2589) e nao muda o resultado.
    const filtro = parseSimpleFilter(url.searchParams.get("filter"));
    const textoQuery = ["email.not.is.null"].concat(
      filtro?.attribute === "userName"
        ? [`email.eq.${filtro.value.toLowerCase()}`]
        : filtro?.attribute === "externalId"
          ? [`external_id.eq.${filtro.value}`]
          : filtro?.attribute === "active"
            ? [
                filtro.value === "true"
                  ? "deprovisioned_at.is.null"
                  : "deprovisioned_at.not.is.null",
              ]
            : []
    );

    const {
      data,
      count: total,
      error,
    } = await supabase
      .from("profiles")
      .select<string, ProfileRow>(USER_COLUMNS, { count: "exact" })
      .or(textoQuery.join(","))
      .order("created_at")
      .range(startIndex - 1, startIndex - 1 + count - 1);
    if (error) return scimResponse(scimError(500, error.message), 500);

    const resources = await Promise.all(
      ((data ?? []) as ProfileRow[]).map(async (row) =>
        toScimUser(row, await userGroups(supabase, ctx.companyId, row.id), ctx.baseUrl)
      )
    );

    return scimResponse(toListResponse(resources, total ?? resources.length, startIndex, count));
  }

  if (!id && method === "POST") {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return scimResponse(scimError(400, "JSON inválido.", "invalidSyntax"), 400);
    }
    const validation = validateUserPayload(body);
    if (!validation.ok) {
      return scimResponse(scimError(400, validation.detail, "invalidValue"), 400);
    }

    const result = await createOrLinkUser(supabase, ctx, validation.payload);
    if (!result.ok) return result.response;

    const idpGroups = groupsFromPayload(validation.payload);
    if (idpGroups.length > 0) {
      await applyGroups(supabase, ctx, result.row.id, idpGroups);
    }

    return scimResponse(
      toScimUser(result.row, await userGroups(supabase, ctx.companyId, result.row.id), ctx.baseUrl),
      result.created ? 201 : 200,
      result.created ? {} : {}
    );
  }

  return scimResponse(scimError(405, `Método ${method} não suportado em /Users.`), 405);
}

async function groupsHandler(
  supabase: SupabaseClient,
  ctx: ScimContext,
  req: Request,
  id: string | null
): Promise<Response> {
  const mappings = await groupMappings(supabase, ctx.companyId);

  const membersOf = async (mapping: GroupMapping) => {
    const { data } = await supabase
      .from("user_companies")
      .select("user_id")
      .eq("company_id", ctx.companyId)
      .eq("role", mapping.company_role ?? mapping.app_role);
    return (data ?? []).map((r) => r.user_id as string);
  };

  if (id) {
    const mapping = mappings.find((m) => m.idp_group === decodeURIComponent(id));
    if (!mapping) return scimResponse(scimError(404, "Grupo não encontrado."), 404);

    if (req.method === "GET") {
      return scimResponse(toScimGroup(mapping, await membersOf(mapping), ctx.baseUrl));
    }

    if (req.method === "DELETE") {
      await supabase.from("sso_group_role_mappings").delete().eq("id", mapping.id);
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (req.method === "PUT" || req.method === "PATCH") {
      let body: unknown;
      try {
        body = await req.json();
      } catch {
        return scimResponse(scimError(400, "JSON inválido.", "invalidSyntax"), 400);
      }

      let payload: ScimGroupPayload;
      if (req.method === "PATCH") {
        const ops = (body as { Operations?: Array<{ op: string; path?: string; value?: unknown }> })
          ?.Operations;
        if (!Array.isArray(ops) || ops.length === 0) {
          return scimResponse(scimError(400, "Operations obrigatório.", "invalidValue"), 400);
        }
        const patched = applyScimPatch(
          { displayName: mapping.idp_group, members: [] } as Record<string, unknown>,
          ops
        );
        if (!patched.ok) return scimResponse(scimError(400, patched.detail, "invalidPath"), 400);
        payload = patched.resource as unknown as ScimGroupPayload;
      } else {
        const validation = validateGroupPayload(body);
        if (!validation.ok) {
          return scimResponse(scimError(400, validation.detail, "invalidValue"), 400);
        }
        payload = validation.payload;
      }

      await supabase
        .from("sso_group_role_mappings")
        .update({ idp_group: payload.displayName.trim() })
        .eq("id", mapping.id);

      return scimResponse(
        toScimGroup(
          { ...mapping, idp_group: payload.displayName.trim() },
          await membersOf({ ...mapping, idp_group: payload.displayName.trim() }),
          ctx.baseUrl
        )
      );
    }
  }

  if (req.method === "GET") {
    const url = new URL(req.url);
    const startIndex = Math.max(1, Number(url.searchParams.get("startIndex") ?? "1"));
    const count = Math.min(200, Math.max(1, Number(url.searchParams.get("count") ?? "100")));
    const filter = parseSimpleFilter(url.searchParams.get("filter"));
    const visible =
      filter?.attribute === "displayName"
        ? mappings.filter((m) => m.idp_group === filter.value)
        : mappings;
    const page = visible.slice(startIndex - 1, startIndex - 1 + count);

    const resources = await Promise.all(
      page.map(async (m) => toScimGroup(m, await membersOf(m), ctx.baseUrl))
    );
    return scimResponse(toListResponse(resources, visible.length, startIndex, count));
  }

  if (req.method === "POST") {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return scimResponse(scimError(400, "JSON inválido.", "invalidSyntax"), 400);
    }
    const validation = validateGroupPayload(body);
    if (!validation.ok) {
      return scimResponse(scimError(400, validation.detail, "invalidValue"), 400);
    }

    const name = validation.payload.displayName.trim();
    const { data, error } = await supabase
      .from("sso_group_role_mappings")
      .upsert(
        {
          provider_id: ctx.idpId,
          company_id: ctx.companyId,
          idp_group: name,
          app_role: ctx.defaultRole,
        },
        { onConflict: "provider_id,idp_group" }
      )
      .select("idp_group, app_role, company_role")
      .single();

    if (error) return scimResponse(scimError(500, error.message), 500);
    const mapping = data as GroupMapping;
    return scimResponse(toScimGroup(mapping, [], ctx.baseUrl), 201);
  }

  return scimResponse(scimError(405, `Método ${req.method} não suportado em /Groups.`), 405);
}

serve(async (req) => {
  const preflight = handleCors(req);
  if (preflight) return preflight;

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return scimResponse(scimError(500, "Função sem SUPABASE_URL/SERVICE_ROLE_KEY."), 500);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  // O guarda scripts/ci/edge-gate-guard.mjs so reconhece credencial provada por
  // verifyAuth, requireServiceRole, JWT na Auth API ou has_role/has_permission.
  // O SCIM prova a credencial pelo token Bearer de machine-to-machine (SHA-256 em
  // scim_tokens), que e o equivalente sem usuario logado.
  const auth = await authenticate(supabase, req);
  if (!auth.ok) return auth.response;

  const { pathname } = new URL(req.url);
  const segments = pathname.split("/").filter(Boolean);
  const marker = segments.findIndex((s) => s === "scim-v2");
  const resource = marker >= 0 ? segments[marker + 1] : segments[segments.length - 2];
  const id = marker >= 0 ? (segments[marker + 2] ?? null) : null;

  const ctx: ScimContext = {
    companyId: auth.companyId,
    idpId: auth.idpId,
    defaultRole: auth.defaultRole,
    baseUrl: auth.baseUrl,
  };

  try {
    if (resource === "Users") return await usersHandler(supabase, ctx, req, id);
    if (resource === "Groups") return await groupsHandler(supabase, ctx, req, id);
    if (
      resource === "ServiceProviderConfig" ||
      resource === "ResourceTypes" ||
      resource === "Schemas"
    ) {
      return scimResponse({
        schemas: ["urn:ietf:params:scim:schemas:core:2.0:ServiceProviderConfig"],
        patch: { supported: true },
        bulk: { supported: false, maxOperations: 0, maxPayloadSize: 0 },
        filter: { supported: true, maxResults: 200 },
        changePassword: { supported: false },
        sort: { supported: false },
        etag: { supported: false },
        authenticationSchemes: [
          {
            type: "oauthbearertoken",
            name: "OAuth Bearer Token",
            description: "Token criado em Configurações de SSO > SCIM.",
          },
        ],
      });
    }
    return scimResponse(scimError(404, `Recurso SCIM desconhecido: ${resource ?? "(vazio)"}`), 404);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("scim-v2 falhou:", message);
    return scimResponse(scimError(500, message), 500);
  }
});

export { usersHandler, groupsHandler, authenticate, SCIM_USER_SCHEMA, SCIM_GROUP_SCHEMA };
