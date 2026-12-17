import { assertEquals, assert } from "jsr:@std/assert@1";
import {
  acaoDoVinculo,
  normalizarPapel,
  camposPermitidos,
  documentoScim,
  mantemAcesso,
  normalizarPaginacao,
  papelGlobal,
  pertenceAEmpresa,
  pertenceAOutraEmpresa,
  valorFiltroSeguro,
} from "./provisionRules.ts";

const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";

Deno.test("pertenceAEmpresa aceita membro ativo", () => {
  assert(pertenceAEmpresa([{ company_id: A, role: "admin" }], A));
});

Deno.test("pertenceAEmpresa recusa outra empresa", () => {
  assertEquals(pertenceAEmpresa([{ company_id: B, role: "admin" }], A), false);
});

Deno.test("pertenceAEmpresa recusa membro inativo", () => {
  assertEquals(pertenceAEmpresa([{ company_id: A, role: "inactive" }], A), false);
});

Deno.test("pertenceAEmpresa com lista vazia", () => {
  assertEquals(pertenceAEmpresa([], A), false);
});

Deno.test("pertenceAOutraEmpresa ignora a propria empresa", () => {
  assertEquals(pertenceAOutraEmpresa([{ company_id: A, role: "admin" }], A), false);
  assert(pertenceAOutraEmpresa([{ company_id: B, role: "user" }], A));
});

Deno.test("pertenceAOutraEmpresa ignora inativo", () => {
  assertEquals(pertenceAOutraEmpresa([{ company_id: B, role: "inactive" }], A), false);
});

Deno.test("papelGlobal preserva admin de outra empresa", () => {
  assertEquals(papelGlobal(["admin"], "user"), "admin");
});

Deno.test("papelGlobal sobe quando o pedido e admin", () => {
  assertEquals(papelGlobal(["user"], "admin"), "admin");
});

Deno.test("papelGlobal fica user sem admin em lugar nenhum", () => {
  assertEquals(papelGlobal(["user"], "user"), "user");
  assertEquals(papelGlobal([], "user"), "user");
});

Deno.test("papelGlobal ignora inativo e nulo", () => {
  assertEquals(papelGlobal(["inactive", null, undefined], "user"), "user");
});

Deno.test("normalizarPapel aceita admin em qualquer caixa", () => {
  assertEquals(normalizarPapel("Admin"), "admin");
  assertEquals(normalizarPapel("ADMIN"), "admin");
});

Deno.test("normalizarPapel converte papel fora do enum em user", () => {
  assertEquals(normalizarPapel("Manager"), "user");
  assertEquals(normalizarPapel("Analyst"), "user");
  assertEquals(normalizarPapel(null), "user");
});

Deno.test("papelGlobal trata Admin maiusculo de outra empresa como admin", () => {
  assertEquals(papelGlobal(["Admin"], "user"), "admin");
});

Deno.test("papelGlobal nao devolve papel fora do enum", () => {
  assertEquals(papelGlobal(["Manager"], "user"), "user");
});

Deno.test("mantemAcesso com outra empresa ativa", () => {
  assert(mantemAcesso(["user"]));
});

Deno.test("mantemAcesso sem outra empresa ativa", () => {
  assertEquals(mantemAcesso(["inactive"]), false);
  assertEquals(mantemAcesso([]), false);
});

Deno.test("acaoDoVinculo atualiza quando ja e membro", () => {
  assertEquals(acaoDoVinculo([{ company_id: A, role: "user" }], A), "atualizar");
});

Deno.test("acaoDoVinculo adiciona quando existe em outra empresa", () => {
  assertEquals(acaoDoVinculo([{ company_id: B, role: "user" }], A), "adicionar");
});

Deno.test("acaoDoVinculo cria quando nao existe", () => {
  assertEquals(acaoDoVinculo([], A), "criar");
});

Deno.test("camposPermitidos nao sobrescreve idp de outra empresa", () => {
  const r = camposPermitidos(
    { external_id: "okta-99", idp_id: "idp-b" },
    { external_id: "azure-1", idp_id: "idp-a" }
  );
  assertEquals(r, {});
});

Deno.test("camposPermitidos preenche campo vazio", () => {
  const r = camposPermitidos(
    { external_id: null, idp_id: "idp-b" },
    { external_id: "azure-1", idp_id: "idp-a" }
  );
  assertEquals(r, { external_id: "azure-1" });
});

Deno.test("normalizarPaginacao aceita valor valido", () => {
  assertEquals(normalizarPaginacao("5", "20"), { startIndex: 5, count: 20 });
});

Deno.test("normalizarPaginacao com texto nao vira NaN", () => {
  assertEquals(normalizarPaginacao("abc", "abc"), { startIndex: 1, count: 100 });
});

Deno.test("normalizarPaginacao limita ao teto", () => {
  assertEquals(normalizarPaginacao("1", "99999"), { startIndex: 1, count: 200 });
});

Deno.test("normalizarPaginacao recusa indice zero e negativo", () => {
  assertEquals(normalizarPaginacao("0", "10").startIndex, 1);
  assertEquals(normalizarPaginacao("-4", "10").startIndex, 1);
});

Deno.test("valorFiltroSeguro aceita e-mail", () => {
  assertEquals(valorFiltroSeguro("a@b.com"), "a@b.com");
});

Deno.test("valorFiltroSeguro recusa virgula que injeta clausula", () => {
  assertEquals(valorFiltroSeguro("x,email.neq.null"), null);
});

Deno.test("valorFiltroSeguro recusa parentese e aspas", () => {
  assertEquals(valorFiltroSeguro("x)"), null);
  assertEquals(valorFiltroSeguro('x"'), null);
});

Deno.test("valorFiltroSeguro recusa vazio", () => {
  assertEquals(valorFiltroSeguro("  "), null);
});

Deno.test("documentoScim de ResourceTypes lista dois recursos", () => {
  const doc = documentoScim("ResourceTypes") as { Resources: Array<{ name: string }> };
  assertEquals(doc.Resources.length, 2);
  assertEquals(doc.Resources[0].name, "User");
});

Deno.test("documentoScim de Schemas nao e o mesmo corpo", () => {
  const schemas = documentoScim("Schemas") as { Resources: unknown[] };
  const spc = documentoScim("ServiceProviderConfig") as { patch?: unknown };
  assertEquals(schemas.Resources.length, 2);
  assert(spc.patch);
});

Deno.test("documentoScim de config nao tem mojibake", () => {
  const doc = JSON.stringify(documentoScim("ServiceProviderConfig"));
  assertEquals(doc.includes("??"), false);
  assert(doc.includes("Configura\u00e7\u00f5es"));
});
