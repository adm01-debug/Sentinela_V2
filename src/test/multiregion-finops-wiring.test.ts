import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Multi-region e FinOps só existem de ponta a ponta se migration, RPC, hook,
 * rota, menu e catálogo de tipos apontarem para os mesmos nomes. Este teste
 * tranca os fios: um rename silencioso no banco vira falha aqui, não tela vazia
 * em produção.
 */
const raiz = join(__dirname, "..", "..");

function ler(caminho: string): string {
  const completo = join(raiz, caminho);
  expect(existsSync(completo), `${caminho} não existe`).toBe(true);
  return readFileSync(completo, "utf8");
}

const migration = ler("supabase/migrations/20261203223000_multiregion_finops.sql");
const hook = ler("src/hooks/useFinops.ts");
const pagina = ler("src/pages/admin/FinopsPage.tsx");
const rotas = ler("src/constants/routes.ts");
const appRoutes = ler("src/routes/AppRoutes.tsx");
const sidebar = ler("src/components/AppSidebar.tsx");
const tipos = ler("src/integrations/supabase/types.ts");

describe("residência de dados e FinOps", () => {
  it("migration cria as tabelas que o front consulta", () => {
    for (const tabela of [
      "data_regions",
      "company_regions",
      "company_region_history",
      "cost_rates",
      "finops_monthly_snapshots",
    ]) {
      expect(migration).toContain(`CREATE TABLE IF NOT EXISTS public.${tabela}`);
      expect(tipos).toContain(`      ${tabela}: {`);
    }
  });

  it("RPCs do banco são as mesmas que o hook chama", () => {
    for (const fn of ["get_company_finops", "snapshot_company_finops", "resolve_storage_region"]) {
      expect(migration).toContain(`FUNCTION public.${fn}(`);
      expect(tipos).toContain(`      ${fn}: {`);
    }
    expect(hook).toContain('rpc("get_company_finops"');
    expect(hook).toContain('rpc("snapshot_company_finops"');
    expect(migration).toContain("GRANT EXECUTE ON FUNCTION public.resolve_storage_region");
  });

  it("RLS exige admin da empresa nas tabelas de custo e região", () => {
    const trecho = migration.slice(migration.indexOf("ENABLE ROW LEVEL SECURITY"));
    expect(trecho).toContain(
      "has_role(auth.uid(), 'admin'::app_role) AND user_in_company(auth.uid(), company_id)"
    );
    // Sem policy de leitura por empresa, o custo de um cliente vazaria para outro.
    for (const tabela of [
      "company_regions",
      "company_region_history",
      "finops_monthly_snapshots",
    ]) {
      expect(trecho).toContain(`ON public.${tabela}`);
    }
  });

  it("a tela está ligada na rota, no menu e tem guarda de admin", () => {
    expect(rotas).toContain('ADMIN_FINOPS: "/admin/finops"');
    expect(rotas).toContain("ROUTES.ADMIN_FINOPS,");
    expect(appRoutes).toContain('import("@/pages/admin/FinopsPage")');
    expect(appRoutes).toContain('path="/admin/finops"');
    expect(appRoutes).toMatch(/path="\/admin\/finops"[\s\S]{0,120}<AdminGuard>/);
    expect(sidebar).toContain("ROUTES.ADMIN_FINOPS");
  });

  it("a página usa o custo do banco e reaproveita o card de storage existente", () => {
    // O preço é calculado no banco: se a tela recalculasse, cada tela mostraria
    // um número diferente para o mesmo custo.
    expect(hook).toContain("supabase.rpc(");
    expect(pagina).toContain("useCompanyFinops");
    expect(pagina).toContain("RecordingStorageCostCard");
  });

  it("a migration é idempotente o suficiente para reexecução", () => {
    expect(migration).toContain("ON CONFLICT (code) DO NOTHING");
    expect(migration).toContain("DROP POLICY IF EXISTS");
    expect(migration).toContain("CREATE OR REPLACE FUNCTION");
  });

  it("sem seletor de regi?o: a tela diz onde o dado est? e n?o promete trocar (E034/D27)", () => {
    // Todo upload vai para o mesmo projeto Supabase (us-east-1); oferecer BR/EU era escolha sem efeito.
    expect(pagina).toContain("Estados Unidos (us-east-1)");
    expect(pagina).toContain("Troca de regi?o n?o dispon?vel");
    expect(pagina).not.toContain("handleSaveRegion");
    expect(pagina).not.toContain("newRegion");
    expect(pagina).not.toContain(">Salvar regi");
    expect(pagina).not.toContain("Excluir regi");
    expect(hook).not.toContain("saveRegion");
    expect(hook).not.toContain("removeRegion");
    expect(hook).not.toContain("roteamento de uploads usa");
    expect(readFileSync(join(raiz, "src/constants/route-names.ts"), "utf8")).toContain(
      '"/admin/finops": { name: "Custos e local dos dados" }',
    );
  });
});
