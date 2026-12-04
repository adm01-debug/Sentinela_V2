import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Guarda de fiação do SSO empresarial.
 *
 * O roadmap promete SAML/OIDC/SCIM e a documentação de setup já existia, mas
 * nada disso estava no código. Estes testes garantem que a tela, a rota, o menu,
 * a edge function e o catálogo do painel não sejam desligados por engano numa
 * refatoração: cada peça tem que continuar existindo e apontando para as outras.
 */
function ler(caminho: string) {
  return readFileSync(resolve(process.cwd(), caminho), "utf8");
}

describe("SSO empresarial", () => {
  it("a tela de SSO está registrada na rota protegida de admin e no menu", () => {
    const rotas = ler("src/routes/AppRoutes.tsx");
    expect(rotas).toContain('lazy(() => import("@/pages/admin/SsoSettingsPage"))');
    expect(rotas).toMatch(/path="\/admin\/sso"[\s\S]{0,120}<AdminGuard>/);

    const sidebar = ler("src/components/AppSidebar.tsx");
    expect(sidebar).toContain("ROUTES.ADMIN_SSO");

    const constante = ler("src/constants/routes.ts");
    expect(constante).toContain('ADMIN_SSO: "/admin/sso"');
  });

  it("a edge function scim-v2 está publicada, no catálogo do painel e aceita o token sem JWT", () => {
    const config = ler("supabase/config.toml");
    expect(config).toMatch(/\[functions\.scim-v2\]\s*\nverify_jwt = false/);

    const catalogo = ler("src/config/edge-functions.ts");
    expect(catalogo).toContain('name: "scim-v2"');
  });

  it("o endpoint SCIM autentica pelo token e nunca aceita token revogado", () => {
    const fonte = ler("supabase/functions/scim-v2/index.ts");
    expect(fonte).toContain("scim_tokens");
    expect(fonte).toContain("revoked_at");
    expect(fonte).toMatch(/hashScimToken/);
    expect(fonte).toContain("company_id");
  });

  it("o hook usa os RPCs de token, não grava hash pelo cliente", () => {
    const hook = ler("src/hooks/useSsoProviders.ts");
    expect(hook).toContain('rpc("create_scim_token"');
    expect(hook).toContain('rpc("revoke_scim_token"');
    expect(hook).not.toContain("token_hash");
  });

  it("a migration cria as tabelas com RLS e o vínculo de empresa", () => {
    const migration = ler("supabase/migrations/20261203220000_sso_empresarial_saml_oidc_scim.sql");
    for (const tabela of ["sso_identity_providers", "scim_tokens", "sso_group_role_mappings"]) {
      expect(migration).toContain(`public.${tabela}`);
    }
    expect(migration).toContain("ENABLE ROW LEVEL SECURITY");
    expect(migration).toContain("user_in_company(auth.uid(), company_id)");
    expect(migration).toContain("external_id text");
  });
});
