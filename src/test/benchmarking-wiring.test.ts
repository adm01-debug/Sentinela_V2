import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(resolve(raiz, rel), "utf8");

const migration = ler("supabase/migrations/20261203242000_benchmarking_normalizado.sql");
const hook = ler("src/hooks/useBenchmarking.ts");
const pagina = ler("src/pages/admin/BenchmarkingPage.tsx");
const rotas = ler("src/constants/routes.ts");
const appRoutes = ler("src/routes/AppRoutes.tsx");
const sidebar = ler("src/components/AppSidebar.tsx");
const tipos = ler("src/integrations/supabase/types.ts");

describe("benchmarking normalizado entre setores", () => {
  it("normaliza por jornada e nao por segundos absolutos", () => {
    // Sem isso o setor com mais gente ou mais horas sempre parece o melhor.
    expect(migration).toContain("produtivo_seg::numeric * 100");
    expect(migration).toContain("a.produtivo_seg + a.improdutivo_seg + a.neutro_seg");
    expect(migration).toContain("/ c.headcount::numeric");
  });

  it("o indice compara com a media da empresa", () => {
    expect(migration).toContain("round(c.pct / m.pct_empresa, 2)");
    expect(pagina).toContain("Índice 1,00 = média da empresa");
  });

  it("setor vem de team_members -> teams, com bucket para quem nao tem equipe", () => {
    expect(migration).toContain("JOIN public.teams t ON t.id = tm.team_id");
    expect(migration).toContain("COALESCE(s.setor, 'Sem setor')");
    // DISTINCT ON evita contar a mesma pessoa em dois setores e inflar headcount.
    expect(migration).toContain("DISTINCT ON (tm.employee_name)");
  });

  it("RLS: leitura por empresa, escrita so admin da empresa", () => {
    expect(migration).toContain("public.user_in_company(auth.uid(), company_id)");
    expect(migration).toContain("public.has_role(auth.uid(), 'admin'::app_role)");
    expect(migration).toContain("ALTER TABLE public.benchmark_settings ENABLE ROW LEVEL SECURITY");
    expect(migration).toContain("TO authenticated");
  });

  it("nao ha coletor novo: so le productivity_logs", () => {
    expect(migration).toContain("FROM public.productivity_logs pl");
    expect(migration).not.toContain("INSERT INTO public.productivity_logs");
    expect(migration).not.toContain("CREATE TABLE public.productivity_logs");
  });

  it("RPCs do banco sao as mesmas que o hook chama", () => {
    for (const fn of ["benchmark_sectors", "benchmark_sector_series", "benchmark_settings_for"]) {
      expect(migration).toContain(`FUNCTION public.${fn}(`);
      expect(tipos).toContain(`      ${fn}: {`);
      expect(hook).toContain(`rpc("${fn}"`);
    }
  });

  it("data local, sem deslocamento de UTC", () => {
    // toISOString puro devolve o dia seguinte em UTC-3 a noite.
    expect(hook).toContain("getTimezoneOffset()");
    expect(pagina).toContain("diaLocal(new Date())");
  });

  it("a pagina esta ligada na rota, no menu e com guarda de admin", () => {
    expect(rotas).toContain('ADMIN_BENCHMARKING: "/admin/benchmarking"');
    expect(rotas).toContain("ROUTES.ADMIN_BENCHMARKING");
    expect(appRoutes).toContain("path={ROUTES.ADMIN_BENCHMARKING}");
    expect(appRoutes).toContain("<BenchmarkingPage />");
    expect(appRoutes).toMatch(/ADMIN_BENCHMARKING[\s\S]{0,200}AdminGuard/);
    expect(sidebar).toContain('path: "/admin/benchmarking"');
  });
});
