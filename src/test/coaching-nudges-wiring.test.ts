import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");

const migration = ler("supabase/migrations/20261223160000_coaching_nudges.sql");
const pagina = ler("src/pages/admin/CoachingNudgesPage.tsx");
const hook = ler("src/hooks/useCoachingNudges.ts");
const regras = ler("supabase/functions/_shared/coaching.ts");
const edge = ler("supabase/functions/coaching-nudge/index.ts");
const rotas = ler("src/constants/routes.ts");
const appRoutes = ler("src/routes/AppRoutes.tsx");
const sidebar = ler("src/components/AppSidebar.tsx");
const catalogo = ler("src/config/edge-functions.ts");
const configToml = ler("supabase/config.toml");

describe("coaching e nudges", () => {
  it("a tabela nasce com RLS e sem acesso anonimo", () => {
    expect(migration).toMatch(/ALTER TABLE public\.coaching_nudges ENABLE ROW LEVEL SECURITY/i);
    expect(migration).toMatch(/REVOKE ALL ON public\.coaching_nudges\s+FROM anon, authenticated/i);
  });

  it("o unico por empresa/colaborador/nudge impede repetir o mesmo empurrao", () => {
    expect(migration).toMatch(/UNIQUE \(company_id, employee_id, nudge_id\)/i);
  });

  it("as regras puras cobrem os tres tons", () => {
    for (const id of ["pausa", "foco", "conversa"]) {
      expect(regras).toContain(`id: "${id}"`);
    }
  });

  it("a edge usa o gate de credencial e grava sem duplicar", () => {
    expect(edge).toContain("requireUserOrServiceRole(");
    expect(edge).toContain("callerCompanyId(");
    expect(edge).toContain('onConflict: "company_id,employee_id,nudge_id"');
    expect(edge).toContain("resolvido_at: null");
  });

  it("edge e hook so usam tabelas que existem nos tipos do banco", () => {
    const tipos = ler("src/integrations/supabase/types.ts");
    const tabelas = [...`${edge}\n${hook}`.matchAll(/\.from\("([a-z_0-9]+)"\)/g)].map((m) => m[1]);
    expect(tabelas.length).toBeGreaterThan(0);
    for (const tabela of new Set(tabelas)) {
      expect(tipos, tabela).toMatch(new RegExp(`^      ${tabela}: \\{`, "m"));
    }
  });

  it("a empresa vem de get_user_company_id, nao de profiles", () => {
    expect(hook).toContain('rpc("get_user_company_id"');
    expect(hook).not.toContain('from("profiles")');
  });

  it("a tela consome o hook e trata erro, vazio e carregamento", () => {
    expect(pagina).toContain("useCoachingNudges(");
    expect(pagina).toContain("ErrorEmptyState");
    expect(pagina).toContain("EmptyState");
    expect(pagina).toContain("Carregando nudges");
  });

  it("o hook permite marcar como tratado e reabrir", () => {
    expect(hook).toContain("useResolverNudge");
    expect(hook).toContain("resolvido_at");
  });

  it("a rota existe, esta no menu e a tela e carregada sob demanda", () => {
    expect(rotas).toContain('ADMIN_COACHING: "/admin/coaching"');
    expect(appRoutes).toContain("CoachingNudgesPage");
    expect(appRoutes).toContain("ROUTES.ADMIN_COACHING");
    expect(sidebar).toContain('path: "/admin/coaching"');
  });

  it("a edge esta declarada no config e no catalogo do painel", () => {
    expect(configToml).toContain("[functions.coaching-nudge]");
    expect(catalogo).toContain('name: "coaching-nudge"');
  });
});
