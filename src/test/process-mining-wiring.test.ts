import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(resolve(raiz, rel), "utf8");

const migration = ler("supabase/migrations/20261203243000_process_mining_roi.sql");
const hook = ler("src/hooks/useProcessMining.ts");
const pagina = ler("src/pages/admin/ProcessMiningPage.tsx");
const rotas = ler("src/constants/routes.ts");
const appRoutes = ler("src/routes/AppRoutes.tsx");
const sidebar = ler("src/components/AppSidebar.tsx");
const tipos = ler("src/integrations/supabase/types.ts");

describe("mineracao de processos e ROI", () => {
  it("deriva o caminho dos carimbos reais, sem coletar evento novo", () => {
    expect(migration).toContain("sv.employee_notified_at");
    expect(migration).toContain("sv.employee_acknowledged_at");
    expect(migration).toContain("sv.resolved_at");
    expect(migration).toContain("created_at::date BETWEEN p_de AND p_ate");
    expect(migration).not.toContain("INSERT INTO public.security_violations");
  });

  it("expõe quebra de ordem em vez de escondê-la", () => {
    // Incidente resolvido antes de notificado é defeito de processo, nao dado
    // a ser corrigido em silencio.
    expect(migration).toContain("b.employee_notified_at < b.created_at");
    expect(migration).toContain("com_quebra_ordem");
    expect(pagina).toContain("fora de ordem");
  });

  it("ROI conta so incidente resolvido", () => {
    expect(migration).toContain("SELECT * FROM p WHERE horas_total IS NOT NULL");
    expect(migration).toContain("incidentes_resolvidos");
  });

  it("ROI usa o custo/hora da empresa, nao constante no codigo", () => {
    expect(migration).toContain("FROM public.process_mining_settings_for(p_company_id)");
    expect(migration).toContain("c.custo_hora");
    expect(pagina).toContain("Custo por hora");
  });

  it("RLS: leitura por empresa, escrita so admin da empresa", () => {
    expect(migration).toContain("public.user_in_company(auth.uid(), company_id)");
    expect(migration).toContain("public.has_role(auth.uid(), 'admin'::app_role)");
    expect(migration).toContain(
      "ALTER TABLE public.process_mining_settings ENABLE ROW LEVEL SECURITY"
    );
    expect(migration).toContain("TO authenticated");
  });

  it("todo dado exposto fica dentro da empresa pedida", () => {
    // Sem o filtro, process_risk_alerts varreria security_violations inteira.
    expect(migration).toContain("WHERE sv.company_id = p_company_id");
  });

  it("RPCs do banco sao as mesmas que o hook chama", () => {
    for (const fn of [
      "process_incident_paths",
      "process_funnel",
      "process_roi",
      "process_risk_alerts",
      "process_mining_settings_for",
    ]) {
      expect(migration).toContain(`FUNCTION public.${fn}(`);
      expect(tipos).toContain(`      ${fn}: {`);
      expect(hook).toContain(`rpc("${fn}"`);
    }
  });

  it("a pagina esta ligada na rota, no menu e com guarda de admin", () => {
    expect(rotas).toContain('ADMIN_PROCESS_MINING: "/admin/process-mining"');
    expect(rotas).toContain("ROUTES.ADMIN_PROCESS_MINING");
    expect(appRoutes).toContain("path={ROUTES.ADMIN_PROCESS_MINING}");
    expect(appRoutes).toContain("<ProcessMiningPage />");
    expect(sidebar).toContain('path: "/admin/process-mining"');
  });

  it("a rota da mineracao e um <Route> de verdade, nao JSX solto dentro de outro element", () => {
    // A #478 colou `path={ROUTES.ADMIN_PROCESS_MINING} <ProcessMiningPage />` dentro do element
    // do benchmarking: o toContain acima passava e a tela nunca era alcancavel.
    const i = appRoutes.indexOf("<Route\n            path={ROUTES.ADMIN_PROCESS_MINING}");
    expect(i, "nenhum <Route> declara ROUTES.ADMIN_PROCESS_MINING").toBeGreaterThanOrEqual(0);
    const proximoPath = appRoutes.indexOf("path=", i + 40);
    const bloco = appRoutes.slice(i, proximoPath > 0 ? proximoPath : appRoutes.length);
    expect(bloco).toContain("<AdminGuard>");
    expect(bloco).toContain("<ProcessMiningPage />");
    expect(bloco).not.toContain("BenchmarkingPage");
    expect(bloco.indexOf("<AdminGuard>")).toBeLessThan(bloco.indexOf("<ProcessMiningPage />"));
  });
});
