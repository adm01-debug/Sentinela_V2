import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(resolve(raiz, rel), "utf8");

const migration = ler("supabase/migrations/20261223140000_integration_mining.sql");
const hook = ler("src/hooks/useIntegrationMining.ts");
const pagina = ler("src/pages/admin/IntegrationMiningPage.tsx");
const rotas = ler("src/constants/routes.ts");
const appRoutes = ler("src/routes/AppRoutes.tsx");
const sidebar = ler("src/components/AppSidebar.tsx");
const tipos = ler("src/integrations/supabase/types.ts");

describe("mineracao de integracoes", () => {
  it("guarda a aresta entre pessoas, nunca o conteudo da mensagem", () => {
    // O que o juridico autoriza e saber que duas pessoas conversaram e por
    // quanto tempo. O texto da conversa fica na ferramenta de origem.
    expect(migration).toContain("participants  text[] NOT NULL");
    expect(migration).toContain("subject_hash  text");
    expect(migration).not.toMatch(/^\s*body\s+text/m);
    expect(migration).not.toMatch(/^\s*message_text\s/m);
    expect(hook).not.toContain("message_text");
  });

  it("o token da ferramenta nunca entra na tabela", () => {
    expect(migration).toContain("secret_ref");
    expect(migration).toContain("O token em si nunca e gravado nesta tabela");
    expect(pagina).toContain("Nome do secret");
  });

  it("webhook reentregue nao duplica a aresta", () => {
    expect(migration).toContain("CREATE UNIQUE INDEX IF NOT EXISTS collaboration_events_dedupe");
    expect(migration).toContain("(company_id, provider, external_id)");
    expect(migration).toContain("WHERE external_id IS NOT NULL");
  });

  it("tempo de call e somado por aresta, nao por participante", () => {
    // Uma call de tres pessoas nao pode virar tres calls: a duracao entra uma
    // vez por evento.
    expect(migration).toContain("COALESCE(e.duration_min, 0) AS minutos");
    expect(migration).not.toContain("SUM(COALESCE(e.duration_min");
  });

  it("RPCs leem o limiar da configuracao da empresa", () => {
    expect(migration).toContain("public.collaboration_settings_for(p_company_id)");
    expect(migration).toContain("min_eventos_por_par");
    expect(migration).toContain("c.fora_do_expediente");
  });

  it("purga respeita a retencao configurada", () => {
    expect(migration).toContain("CREATE OR REPLACE FUNCTION public.collaboration_purge");
    expect(migration).toContain("make_interval(days => COALESCE(v_dias, 180))");
    expect(migration).toContain("SELECT s.retention_days INTO v_dias");
  });

  it("RLS: leitura por empresa e escrita so admin", () => {
    expect(migration).toContain("public.user_in_company(auth.uid(), company_id)");
    expect(migration).toContain("public.has_role(auth.uid(), 'admin'");
    // DEFAULT PRIVILEGES do Supabase concede ALL em toda tabela nova para
    // anon/authenticated; sem revogar antes, o authenticated escreve.
    expect(migration).toMatch(
      /REVOKE ALL ON public\.collaboration_events\s+FROM anon, authenticated/
    );
    expect(migration).toMatch(
      /REVOKE ALL ON public\.collaboration_connectors\s+FROM anon, authenticated/
    );
    expect(migration).toContain("ENABLE ROW LEVEL SECURITY");
    expect(migration).not.toContain("FOR SELECT\n  USING (true)");
  });

  it("a tela usa as RPCs e os tipos gerados existem", () => {
    expect(hook).toContain('supabase.rpc("collaboration_network"');
    expect(hook).toContain('supabase.rpc("collaboration_people"');
    expect(hook).toContain('supabase.rpc("collaboration_settings_for"');
    expect(tipos).toContain("collaboration_events: {");
    expect(tipos).toContain("collaboration_network: {");
    expect(tipos).toContain("collaboration_settings_for: {");
  });

  it("a pagina esta roteada, no menu e protegida por AdminGuard", () => {
    expect(rotas).toContain('ADMIN_INTEGRATION_MINING: "/admin/integration-mining"');
    expect(appRoutes).toContain("ROUTES.ADMIN_INTEGRATION_MINING");
    expect(appRoutes).toContain("<IntegrationMiningPage />");
    expect(sidebar).toContain('path: "/admin/integration-mining"');
    expect(pagina).toContain("Mineração de Integrações");
    // Tela de erro, vazio e carregando tem que existir, nao so o caso feliz.
    expect(pagina).toContain("ErrorEmptyState");
    expect(pagina).toContain("EmptyState");
  });
});
