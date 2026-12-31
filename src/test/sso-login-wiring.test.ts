import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * "Entrar com SSO" so funciona de ponta a ponta com quatro pecas ligadas:
 * a RPC que descobre o IdP pelo dominio, o botao na tela de login, a edge que
 * espelha o provedor no Supabase Auth e o painel avisando o que o Auth aceita.
 * Este teste tranca esses fios.
 */
const raiz = join(__dirname, "..", "..");

function ler(caminho: string): string {
  const completo = join(raiz, caminho);
  expect(existsSync(completo), `${caminho} não existe`).toBe(true);
  return readFileSync(completo, "utf8");
}

const borda = ler("supabase/functions/sso-provision/index.ts");
const config = ler("supabase/config.toml");
const botao = ler("src/components/auth/SsoLoginButton.tsx");
const tela = ler("src/pages/Auth.tsx");
const hook = ler("src/hooks/useSsoProviders.ts");
const admin = ler("src/pages/admin/SsoSettingsPage.tsx");

describe("login federado ponta a ponta", () => {
  it("a tela de login oferece o botao de SSO", () => {
    expect(tela).toContain('from "@/components/auth/SsoLoginButton"');
    expect(tela).toContain("<SsoLoginButton />");
  });

  it("o botao descobre o provedor pelo dominio e entrega o login ao IdP", () => {
    expect(botao).toContain('rpc("resolve_sso_provider"');
    expect(botao).toContain("signInWithSSO({ domain: dominio })");
  });

  it("a edge espelha o provedor no Auth e respeita a empresa", () => {
    expect(borda).toContain("/auth/v1/admin/sso/providers");
    expect(borda).toContain("mayActOnCompany");
    expect(borda).toContain("has_role");
    expect(config).toContain("[functions.sso-provision]");
  });

  it("salvar o provedor publica no Auth e remover so apaga depois", () => {
    expect(hook).toContain('functions.invoke("sso-provision"');
    const trechoRemocao = hook.slice(hook.indexOf("const removeProvider"));
    const posicaoInvoke = trechoRemocao.indexOf("syncGotrueProvider");
    expect(posicaoInvoke).toBeGreaterThan(-1);
    expect(trechoRemocao.indexOf('.from("sso_identity_providers").delete()')).toBeGreaterThan(
      posicaoInvoke
    );
  });

  it("o painel so cadastra SAML e avisa que o login federado esta desligado", () => {
    expect(admin).not.toContain('value="oidc"');
    expect(admin.toLowerCase()).toContain("saml");
    expect(admin).toContain("desligado neste ambiente");
    expect(admin).toContain("/auth/v1/sso/saml/acs");
  });

  it("o botao de SSO so aparece quando o SAML do projeto esta ligado", () => {
    expect(botao).toContain("/auth/v1/settings");
    expect(botao).toContain("saml_enabled");
    expect(botao).toContain("if (!samlLigado)");
  });
});
