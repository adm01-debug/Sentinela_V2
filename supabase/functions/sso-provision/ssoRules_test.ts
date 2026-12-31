import { assertEquals } from "jsr:@std/assert@1";
import {
  deveRemover,
  domainsOf,
  findExisting,
  normalizarDominios,
  payloadGoTrue,
  statusDoErro,
  validarProvedor,
  type GoTrueProvider,
  type ProviderRow,
} from "./ssoRules.ts";

const g = (id: string, ...domains: string[]): GoTrueProvider => ({
  id,
  domains: domains.map((domain) => ({ domain })),
});

const row = (patch: Partial<ProviderRow> = {}): ProviderRow => ({
  id: "p1",
  company_id: "co-1",
  protocol: "saml",
  idp_metadata_url: null,
  idp_metadata_xml: "<xml/>",
  domains: ["acme.com"],
  attribute_mapping: null,
  is_active: true,
  ...patch,
});

Deno.test("dominios do GoTrue sao normalizados e vazios descartados", () => {
  assertEquals(domainsOf(g("a", "ACME.com", "")), ["acme.com"]);
  assertEquals(domainsOf({ id: "a" }), []);
});

Deno.test("normalizarDominios remove espaco, caixa e repeticao", () => {
  assertEquals(normalizarDominios([" Acme.com ", "acme.com", "", "beta.com"]), [
    "acme.com",
    "beta.com",
  ]);
  assertEquals(normalizarDominios(null), []);
});

Deno.test("mesmos dominios casam independente da ordem", () => {
  const ps = [g("gp-A", "acme.com", "beta.com")];
  assertEquals(findExisting(ps, ["beta.com", "acme.com"])?.id, "gp-A");
});

Deno.test("SO UM dominio em comum NAO casa: nao sequestra provider de outra empresa", () => {
  const ps = [g("gp-A", "acme.com")];
  assertEquals(findExisting(ps, ["acme.com", "beta.com"]), undefined);
});

Deno.test("dominio parcial nao casa: provedor do painel com dominio novo vira POST", () => {
  const ps = [g("gp-A", "acme.com")];
  assertEquals(findExisting(ps, ["beta.com"]), undefined);
});

Deno.test("provedor do GoTrue sem dominios nunca e alvo de PUT", () => {
  const ps = [{ id: "sem-dominio" }, g("gp-A", "acme.com")];
  assertEquals(findExisting(ps, ["acme.com"])?.id, "gp-A");
});

Deno.test("painel sem dominios nao casa com nada", () => {
  const ps = [g("gp-A", "acme.com")];
  assertEquals(findExisting(ps, []), undefined);
  assertEquals(findExisting(ps, null), undefined);
});

Deno.test("protocolo diferente de saml e recusado antes de qualquer outra checagem", () => {
  const r = validarProvedor(row({ protocol: "oidc", idp_metadata_xml: null }));
  assertEquals(r?.error, "protocol_not_supported");
});

Deno.test("saml sem XML e sem URL e recusado", () => {
  const r = validarProvedor(row({ idp_metadata_xml: "  ", idp_metadata_url: null }));
  assertEquals(r?.error, "missing_metadata");
});

Deno.test("saml sem dominio e recusado", () => {
  assertEquals(validarProvedor(row({ domains: [] }))?.error, "missing_domain");
  assertEquals(validarProvedor(row({ domains: null }))?.error, "missing_domain");
});

Deno.test("provedor completo e aceito", () => {
  assertEquals(validarProvedor(row()), null);
});

Deno.test("payload usa XML quando existe e URL quando so ha URL", () => {
  assertEquals(payloadGoTrue(row())?.metadata_xml, "<xml/>");
  const soUrl = payloadGoTrue(
    row({ idp_metadata_xml: null, idp_metadata_url: "https://idp/x.xml" })
  );
  assertEquals(soUrl?.metadata_url, "https://idp/x.xml");
  assertEquals(soUrl?.metadata_xml, undefined);
});

Deno.test("payload nao envia attribute_mapping vazio", () => {
  assertEquals(payloadGoTrue(row({ attribute_mapping: {} }))?.attribute_mapping, undefined);
  assertEquals(
    payloadGoTrue(row({ attribute_mapping: { email: "mail" } }))?.attribute_mapping as object,
    {
      email: "mail",
    }
  );
});

Deno.test("payload de provedor invalido e null", () => {
  assertEquals(payloadGoTrue(row({ protocol: "oidc" })), null);
});

Deno.test("remocao vale para delete OU para provedor desativado", () => {
  assertEquals(deveRemover("delete", true), true);
  assertEquals(deveRemover("sync", false), true);
  assertEquals(deveRemover("sync", true), false);
});

Deno.test("erro de credencial vira 401 e o resto 500", () => {
  assertEquals(statusDoErro("invalid token"), 401);
  assertEquals(statusDoErro("Authorization header malformed"), 401);
  assertEquals(statusDoErro("GoTrue list 500: boom"), 500);
});
