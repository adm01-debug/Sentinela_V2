import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = process.cwd();
const caminho = (p: string) => resolve(raiz, p);
const ler = (p: string) => readFileSync(caminho(p), "utf8");

describe("integracao EDR/XDR - fiacao", () => {
  it("a tela existe e esta registrada na rota protegida por AdminGuard", () => {
    expect(existsSync(caminho("src/pages/admin/EdrConsolesPage.tsx"))).toBe(true);
    const rotas = ler("src/routes/AppRoutes.tsx");
    expect(rotas).toContain('import("@/pages/admin/EdrConsolesPage")');
    const bloco = rotas.slice(rotas.indexOf('path="/admin/edr"'));
    expect(bloco.slice(0, 200)).toContain("AdminGuard");
  });

  it("a rota e o item de menu usam a constante central", () => {
    const routes = ler("src/constants/routes.ts");
    expect(routes).toContain('ADMIN_EDR: "/admin/edr"');
    expect(routes).toContain("ROUTES.ADMIN_EDR");
    const sidebar = ler("src/components/AppSidebar.tsx");
    expect(sidebar).toContain('path: "/admin/edr"');
  });

  it("a edge esta registrada no config.toml e no catalogo do front", () => {
    expect(ler("supabase/config.toml")).toContain("[functions.edr-sync]");
    const catalogo = ler("src/config/edge-functions.ts");
    expect(catalogo).toContain('name: "edr-sync"');
  });
});

describe("integracao EDR/XDR - protecao de dado pessoal", () => {
  const migration = ler("supabase/migrations/20261223193000_edr_xdr_console_de_endpoint.sql");

  it("deteccao de endpoint nao guarda nome de pessoa", () => {
    expect(migration).toMatch(/CREATE TABLE IF NOT EXISTS public\.edr_deteccoes/i);
    const tabela = migration.slice(migration.indexOf("public.edr_deteccoes"));
    const trecho = tabela.slice(0, tabela.indexOf(");"));
    expect(trecho).not.toMatch(/employee_name|user_name|colaborador_nome/i);
  });

  it("credencial do console fica fora do SELECT de authenticated", () => {
    expect(migration).toMatch(/GRANT SELECT \(/i);
    const grants = migration.match(/GRANT SELECT \([^)]*\)/gi) ?? [];
    for (const g of grants) {
      if (/edr_consoles/i.test(migration.slice(migration.indexOf(g), migration.indexOf(g) + 400))) {
        expect(g).not.toContain("credenciais_cifradas");
      }
    }
    expect(migration).toMatch(/REVOKE|credenciais_cifradas/i);
  });

  it("toda funcao SECURITY DEFINER fixa search_path", () => {
    const definers = migration.match(/SECURITY DEFINER[\s\S]{0,200}?AS \$\$/gi) ?? [];
    expect(definers.length).toBeGreaterThan(0);
    for (const d of definers) expect(d).toMatch(/SET search_path/i);
  });
});
