import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  applyScimPatch,
  displayNameOf,
  hashScimToken,
  parseSimpleFilter,
  resolveRoleFromGroups,
  scimError,
  toListResponse,
  toProfilePatch,
  toScimUser,
  validateGroupPayload,
  validateUserPayload,
  type GroupMapping,
  type ProfileRow,
} from "./scim.ts";

const oktaUser = {
  schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
  externalId: "okta-9f8e7d",
  userName: "Maria.Silva@Cliente.com.br",
  name: { givenName: "Maria", familyName: "Silva" },
  emails: [
    { value: "pessoal@exemplo.com", primary: false },
    { value: "Maria.Silva@Cliente.com.br", primary: true },
  ],
  active: true,
  department: "Financeiro",
};

Deno.test("validateUserPayload aceita o recurso do Okta e escolhe o e-mail primario", () => {
  const result = validateUserPayload(oktaUser);
  assert(result.ok);
  const patch = toProfilePatch(result.payload, { idpId: "idp-1", provisionedBy: "scim" });
  assertEquals(patch.email, "maria.silva@cliente.com.br");
  assertEquals(patch.full_name, "Maria Silva");
  assertEquals(patch.external_id, "okta-9f8e7d");
  assertEquals(patch.department, "Financeiro");
  assertEquals(patch.deprovisioned_at, null);
});

Deno.test("validateUserPayload rejeita corpo sem e-mail utilizavel", () => {
  const semEmail = validateUserPayload({ userName: "" });
  const semArroba = validateUserPayload({ userName: "sem-arroba" });
  const nulo = validateUserPayload(null);
  const activeInvalido = validateUserPayload({
    userName: "a@b.co",
    active: "sim" as unknown as boolean,
  });

  assert(!semEmail.ok);
  assert(!semArroba.ok);
  assert(!nulo.ok);
  assert(!activeInvalido.ok);

  if (!semEmail.ok) assertEquals(semEmail.detail, "userName ou emails[].value é obrigatório.");
  if (!semArroba.ok) assertEquals(semArroba.detail, "E-mail inválido: sem-arroba");
  if (!activeInvalido.ok) assertEquals(activeInvalido.detail, "active deve ser booleano.");
});

Deno.test("active=false desativa preservando historico (nao apaga)", () => {
  const result = validateUserPayload({ ...oktaUser, active: false });
  assert(result.ok);
  const patch = toProfilePatch(result.payload, { idpId: "idp-1", provisionedBy: "scim" });
  assert(typeof patch.deprovisioned_at === "string");
  assertEquals(patch.email, "maria.silva@cliente.com.br");
});

Deno.test("displayName cai para displayName quando o nome vem partido", () => {
  assertEquals(displayNameOf({ userName: "x@y.z", displayName: "Joao P." }), "Joao P.");
  assertEquals(displayNameOf({ userName: "x@y.z" }), null);
  assertEquals(displayNameOf({ userName: "x@y.z", name: { formatted: "Ana Lima" } }), "Ana Lima");
});

Deno.test("PATCH do Azure AD com filtro em emails e ativacao", () => {
  const result = applyScimPatch<Record<string, unknown>>(
    { userName: "maria.silva@cliente.com.br", active: true, displayName: "Maria Silva" },
    [
      { op: "Replace", path: "active", value: false },
      { op: "replace", path: 'emails[type eq "work"].value', value: "maria@cliente.com.br" },
    ]
  );
  assert(result.ok);
  assertEquals(result.resource.active, false);
  assertEquals(result.resource.emails, "maria@cliente.com.br");
  assertEquals(result.resource.displayName, "Maria Silva");
});

Deno.test("PATCH sem path faz merge do value objeto", () => {
  const result = applyScimPatch<Record<string, unknown>>({ userName: "a@b.co", active: true }, [
    { op: "Replace", value: { active: false, department: "RH" } },
  ]);
  assert(result.ok);
  assertEquals(result.resource.active, false);
  assertEquals(result.resource.department, "RH");
});

Deno.test("PATCH rejeita operacao invalida e remove sem path", () => {
  const opInvalida = applyScimPatch({}, [{ op: "move", path: "x", value: 1 }]);
  const removeSemPath = applyScimPatch({}, [{ op: "remove" }]);
  const activeNaoBooleano = applyScimPatch({}, [{ op: "replace", path: "active", value: "nao" }]);

  assert(!opInvalida.ok);
  assert(!removeSemPath.ok);
  assert(!activeNaoBooleano.ok);

  const removed = applyScimPatch<Record<string, unknown>>(
    { department: "RH", userName: "a@b.co" },
    [{ op: "remove", path: "department" }]
  );
  assert(removed.ok);
  assertEquals(removed.resource.department, undefined);
  assertEquals(removed.resource.userName, "a@b.co");
});

Deno.test("grupo do IdP mapeia para papel; sem mapeamento usa o padrao (nunca admin)", () => {
  const mappings: GroupMapping[] = [
    { idp_group: "Sentinela Admins", app_role: "admin", company_role: "admin" },
    { idp_group: "sentinela gestores", app_role: "Manager", company_role: "manager" },
  ];

  const admin = resolveRoleFromGroups(["Sentinela Admins"], mappings, "user");
  const gestor = resolveRoleFromGroups(["SENTINELA GESTORES"], mappings, "user");
  const semMapeamento = resolveRoleFromGroups(["Grupo Qualquer"], mappings, "user");

  assertEquals(admin.appRole, "admin");
  assertEquals(gestor.companyRole, "manager");
  assertEquals(semMapeamento.appRole, "user");
  assertEquals(semMapeamento.matchedGroup, null);
});

Deno.test("serializacao expoe externalId como id estavel e respeita o estado", () => {
  const row: ProfileRow = {
    id: "11111111-1111-1111-1111-111111111111",
    email: "maria.silva@cliente.com.br",
    full_name: "Maria Silva",
    external_id: "okta-9f8e7d",
    idp_id: "idp-1",
    provisioned_by: "scim",
    department: "Financeiro",
    deprovisioned_at: null,
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-02T10:00:00Z",
  };

  const user = toScimUser(row, ["Sentinela Admins"], "https://x.supabase.co/functions/v1/scim-v2");
  assertEquals(user.id, "okta-9f8e7d");
  assertEquals(user.externalId, "okta-9f8e7d");
  assertEquals(user.active, true);
  assertEquals(user.userName, "maria.silva@cliente.com.br");
  assertEquals(user.groups.length, 1);

  const inativo = toScimUser({ ...row, deprovisioned_at: "2026-12-03T00:00:00Z" }, [], "b");
  const semExternal = toScimUser({ ...row, external_id: null }, [], "b");

  assertEquals(inativo.active, false);
  assertEquals(semExternal.id, row.id);
});

Deno.test("ListResponse carrega totalResults e pagina", () => {
  const list = toListResponse([1, 2], 42, 3, 2);
  assertEquals(list.totalResults, 42);
  assertEquals(list.startIndex, 3);
  assertEquals(list.itemsPerPage, 2);
  assertEquals(list.schemas[0], "urn:ietf:params:scim:api:messages:2.0:ListResponse");
});

Deno.test("filtro userName eq do Okta", () => {
  assertEquals(parseSimpleFilter('userName eq "Maria@Cliente.com"'), {
    attribute: "userName",
    value: "Maria@Cliente.com",
  });
  assertEquals(parseSimpleFilter("active eq true"), { attribute: "active", value: "true" });
  assertEquals(parseSimpleFilter('userName co "maria"'), null);
  assertEquals(parseSimpleFilter(null), null);
});

Deno.test("validateGroupPayload exige displayName", () => {
  assert(validateGroupPayload({ displayName: "Admins" }).ok);
  assert(!validateGroupPayload({ displayName: "   " }).ok);
  assert(!validateGroupPayload({}).ok);
});

Deno.test("erro SCIM no formato RFC e hash do token em hex", async () => {
  const err = scimError(400, "campo invalido", "invalidValue");
  assertEquals(err.status, "400");
  assertEquals(err.scimType, "invalidValue");
  assertEquals(err.detail, "campo invalido");
  assertEquals(scimError(404, "x").scimType, undefined);

  const hash = await hashScimToken("scim_abc");
  assertEquals(hash.length, 64);
  assert(/^[0-9a-f]{64}$/.test(hash));
  assertEquals(await hashScimToken("scim_abc"), hash);
});
