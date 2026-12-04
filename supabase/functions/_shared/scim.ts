/**
 * Núcleo do SCIM 2.0 (RFC 7643/7644).
 *
 * Fica fora do `index.ts` de propósito: é a parte que decide o que o IdP
 * escreve no banco, e por isso precisa ser testável sem rede. O `index.ts` só
 * faz HTTP, autenticação e I/O.
 */

export const SCIM_USER_SCHEMA = "urn:ietf:params:scim:schemas:core:2.0:User";
export const SCIM_GROUP_SCHEMA = "urn:ietf:params:scim:schemas:core:2.0:Group";
export const SCIM_LIST_SCHEMA = "urn:ietf:params:scim:api:messages:2.0:ListResponse";
export const SCIM_ERROR_SCHEMA = "urn:ietf:params:scim:api:messages:2.0:Error";
export const SCIM_PATCH_SCHEMA = "urn:ietf:params:scim:api:messages:2.0:PatchOp";

export type AppRole = "admin" | "user" | "Admin" | "Analyst" | "Manager" | "User";

export interface ScimUserPayload {
  externalId?: string;
  userName: string;
  name?: { givenName?: string; familyName?: string; formatted?: string };
  displayName?: string;
  emails?: Array<{ value: string; primary?: boolean; type?: string }>;
  active?: boolean;
  title?: string;
  department?: string;
  groups?: Array<{ value: string; display?: string }>;
  [key: string]: unknown;
}

export interface ScimGroupPayload {
  externalId?: string;
  displayName: string;
  members?: Array<{ value: string; display?: string }>;
}

export interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  external_id: string | null;
  idp_id: string | null;
  provisioned_by: string;
  department: string | null;
  deprovisioned_at: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface GroupMapping {
  idp_group: string;
  app_role: AppRole;
  company_role: string | null;
}

export function scimError(status: number, detail: string, scimType?: string) {
  return {
    schemas: [SCIM_ERROR_SCHEMA],
    status: String(status),
    ...(scimType ? { scimType } : {}),
    detail,
  };
}

function primaryEmail(payload: ScimUserPayload): string {
  const emails = payload.emails ?? [];
  const primary = emails.find((e) => e.primary) ?? emails[0];
  return (primary?.value ?? payload.userName ?? "").trim().toLowerCase();
}

export function displayNameOf(payload: ScimUserPayload): string | null {
  const formatted = payload.name?.formatted?.trim();
  if (formatted) return formatted;
  const fromParts = [payload.name?.givenName, payload.name?.familyName]
    .filter((p): p is string => Boolean(p && p.trim()))
    .join(" ")
    .trim();
  if (fromParts) return fromParts;
  const display = payload.displayName?.trim();
  return display || null;
}

/**
 * Converte o recurso User do IdP nas colunas de `profiles`.
 * `active=false` nunca apaga: marca `deprovisioned_at` para preservar histórico.
 */
export function toProfilePatch(
  payload: ScimUserPayload,
  meta: { idpId: string | null; provisionedBy: "scim" | "saml" | "oidc" }
) {
  const email = primaryEmail(payload);
  const isActive = payload.active !== false;

  return {
    email,
    full_name: displayNameOf(payload),
    external_id: payload.externalId?.trim() || null,
    idp_id: meta.idpId,
    provisioned_by: meta.provisionedBy,
    department: payload.department?.trim() || null,
    deprovisioned_at: isActive ? null : new Date().toISOString(),
  };
}

export function validateUserPayload(
  body: unknown
): { ok: true; payload: ScimUserPayload } | { ok: false; detail: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, detail: "Corpo deve ser um objeto JSON." };
  }
  const payload = body as ScimUserPayload;
  const email = primaryEmail(payload);
  if (!email) {
    return { ok: false, detail: "userName ou emails[].value é obrigatório." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, detail: `E-mail inválido: ${email}` };
  }
  if (payload.active !== undefined && typeof payload.active !== "boolean") {
    return { ok: false, detail: "active deve ser booleano." };
  }
  return { ok: true, payload };
}

export function validateGroupPayload(
  body: unknown
): { ok: true; payload: ScimGroupPayload } | { ok: false; detail: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, detail: "Corpo deve ser um objeto JSON." };
  }
  const payload = body as ScimGroupPayload;
  if (!payload.displayName || !payload.displayName.trim()) {
    return { ok: false, detail: "displayName é obrigatório." };
  }
  return { ok: true, payload };
}

/**
 * Aplica as operações PATCH do RFC 7644 §3.5.2 no recurso.
 * Suporta `add`, `replace` e `remove` com os caminhos usados por Okta e Azure AD.
 * Caminho com filtro (`emails[type eq "work"].value`) é reduzido ao atributo pai,
 * que é como os dois IdPs mandam na prática.
 */
export function applyScimPatch<T extends Record<string, unknown>>(
  resource: T,
  operations: Array<{ op: string; path?: string; value?: unknown }>
): { ok: true; resource: T } | { ok: false; detail: string } {
  const result: Record<string, unknown> = { ...resource };

  for (const rawOp of operations) {
    const op = String(rawOp.op ?? "").toLowerCase();
    if (!["add", "replace", "remove"].includes(op)) {
      return { ok: false, detail: `Operação PATCH não suportada: ${rawOp.op}` };
    }

    if (!rawOp.path) {
      if (op === "remove") {
        return { ok: false, detail: "remove exige path." };
      }
      if (!rawOp.value || typeof rawOp.value !== "object") {
        return { ok: false, detail: "Operação sem path exige value objeto." };
      }
      Object.assign(result, rawOp.value as Record<string, unknown>);
      continue;
    }

    const root = rawOp.path.split(/[.[]/)[0];
    if (op === "remove") {
      delete result[root];
      continue;
    }
    if (root === "active" && typeof rawOp.value !== "boolean") {
      return { ok: false, detail: "active deve ser booleano." };
    }
    result[root] = rawOp.value;
  }

  return { ok: true, resource: result as T };
}

/**
 * Traduz os grupos que o IdP mandou para o papel do Sentinela.
 * Sem mapeamento explícito o usuário fica com o papel padrão do provedor —
 * nunca com `admin` por acidente.
 */
export function resolveRoleFromGroups(
  idpGroups: string[],
  mappings: GroupMapping[],
  defaultRole: AppRole
): { appRole: AppRole; companyRole: string | null; matchedGroup: string | null } {
  const normalized = new Set(idpGroups.map((g) => g.trim().toLowerCase()).filter(Boolean));
  for (const mapping of mappings) {
    if (normalized.has(mapping.idp_group.trim().toLowerCase())) {
      return {
        appRole: mapping.app_role,
        companyRole: mapping.company_role,
        matchedGroup: mapping.idp_group,
      };
    }
  }
  return { appRole: defaultRole, companyRole: null, matchedGroup: null };
}

export const SCIM_USER_ATTRIBUTES = [
  "userName",
  "name.givenName",
  "name.familyName",
  "displayName",
  "emails",
  "active",
  "externalId",
  "department",
  "groups",
] as const;

export const SCIM_GROUP_ATTRIBUTES = ["displayName", "members", "externalId"] as const;

/**
 * Formata uma linha de `profiles` no recurso User do SCIM.
 * O `id` exposto é o `external_id` quando existe, porque é ele que o IdP
 * usa como chave estável (o uuid do Sentinela muda se o usuário for recriado).
 */
export function toScimUser(row: ProfileRow, groupNames: string[], baseUrl: string) {
  const nameParts = (row.full_name ?? "").split(/\s+/).filter(Boolean);
  const givenName = nameParts[0] ?? null;
  const familyName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : null;

  return {
    schemas: [SCIM_USER_SCHEMA],
    id: row.external_id ?? row.id,
    externalId: row.external_id ?? row.id,
    userName: row.email ?? "",
    name: { givenName, familyName, formatted: row.full_name ?? null },
    displayName: row.full_name ?? row.email ?? "",
    emails: row.email ? [{ value: row.email, primary: true, type: "work" }] : [],
    active: row.deprovisioned_at === null,
    department: row.department,
    groups: groupNames.map((g) => ({ value: g, display: g })),
    meta: {
      resourceType: "User",
      created: row.created_at,
      lastModified: row.updated_at ?? row.created_at,
      location: `${baseUrl}/Users/${row.external_id ?? row.id}`,
    },
  };
}

export function toScimGroup(mapping: GroupMapping, memberIds: string[], baseUrl: string) {
  return {
    schemas: [SCIM_GROUP_SCHEMA],
    id: mapping.idp_group,
    externalId: mapping.idp_group,
    displayName: mapping.idp_group,
    members: memberIds.map((id) => ({ value: id })),
    meta: {
      resourceType: "Group",
      location: `${baseUrl}/Groups/${encodeURIComponent(mapping.idp_group)}`,
    },
  };
}

export function toListResponse(
  resources: unknown[],
  totalResults: number,
  startIndex = 1,
  itemsPerPage?: number
) {
  return {
    schemas: [SCIM_LIST_SCHEMA],
    totalResults,
    startIndex,
    itemsPerPage: itemsPerPage ?? resources.length,
    Resources: resources,
  };
}

/** Filtro `userName eq "x"` / `active eq true`, que é o que Okta e Azure usam. */
export function parseSimpleFilter(filter: string | null): {
  attribute: string;
  value: string;
} | null {
  if (!filter) return null;
  const match = filter.match(/^\s*([A-Za-z.]+)\s+eq\s+"?([^"]*)"?\s*$/);
  if (!match) return null;
  return { attribute: match[1], value: match[2] };
}

export function hashScimToken(raw: string): Promise<string> {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw)).then((buf) =>
    Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  );
}
