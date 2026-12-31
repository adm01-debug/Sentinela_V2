import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { collectionDaEmpresa } from "@/hooks/useThreatIntel";

const raiz = resolve(__dirname, "../..");
const ler = (rel: string) => readFileSync(resolve(raiz, rel), "utf8");

const MIGRATION = "supabase/migrations/20261223190000_stix_taxii_compartilhamento.sql";
const EDGE = "supabase/functions/stix-taxii/index.ts";
const REGRAS_EDGE = "supabase/functions/stix-taxii/taxiiRules.ts";
const ROTAS = "src/constants/routes.ts";
const APP_ROUTES = "src/routes/AppRoutes.tsx";
const SIDEBAR = "src/components/AppSidebar.tsx";
const TIPOS = "src/integrations/supabase/types.ts";

describe("threat intel — fiacao", () => {
  it("a tela existe, tem rota, guarda de admin e item de menu", () => {
    expect(ler(ROTAS)).toContain('ADMIN_THREAT_INTEL: "/admin/threat-intel"');
    const app = ler(APP_ROUTES);
    expect(app).toContain('import("@/pages/admin/ThreatIntelPage")');
    expect(app).toMatch(/path=\{ROUTES\.ADMIN_THREAT_INTEL\}[\s\S]{0,120}<AdminGuard>/);
    expect(ler(SIDEBAR)).toContain("path: ROUTES.ADMIN_THREAT_INTEL");
  });

  it("a collection da tela e identica a collection servida pela edge", () => {
    // Se as duas divergirem, a URL copiada no SIEM aponta para collection que a
    // edge responde 404 — o painel mostra link que nao funciona.
    const edge = ler(REGRAS_EDGE);
    expect(edge).toContain("export function collectionDe(companyId: string): string");
    const id = "9f1c2e77-0a4b-4c33-8d1e-2b3f4a5c6d7e";
    expect(collectionDaEmpresa(id)).toBe("9f1c2e770a4b4c338d1e2b3f4a5c6d7e");
    expect(collectionDaEmpresa(id)).toHaveLength(32);
  });

  it("a leitura no banco nao devolve nome de pessoa em nenhum ponto", () => {
    const sql = ler(MIGRATION);
    const corpo = sql.slice(
      sql.indexOf("CREATE OR REPLACE FUNCTION public.threat_intel_violacoes")
    );
    const primeiraFuncao = corpo.slice(0, corpo.indexOf("$$;"));
    expect(primeiraFuncao).not.toContain("employee_name");
    expect(ler(EDGE)).not.toContain("employee_name");
  });

  it("compartilhamento nasce desligado", () => {
    expect(ler(MIGRATION)).toMatch(/compartilhamento_ativo BOOLEAN NOT NULL DEFAULT false/);
  });

  it("as funcoes do banco sao SECURITY DEFINER com search_path e nao expostas a anon", () => {
    const sql = ler(MIGRATION);
    const definer = sql.match(/SECURITY DEFINER/g) ?? [];
    const search = sql.match(/SET search_path = (public|'')/g) ?? [];
    expect(definer.length).toBeGreaterThanOrEqual(3);
    expect(search.length).toBe(definer.length);
    expect(sql).toContain("FROM PUBLIC, anon, authenticated");
    expect(sql).toContain("TO authenticated, service_role");
  });

  it("a tela consome os tipos declarados no cliente", () => {
    const tipos = ler(TIPOS);
    expect(tipos).toContain("threat_intel_settings: {");
    expect(tipos).toContain("threat_intel_resumo: {");
    expect(tipos).toContain("threat_intel_violacoes: {");
    // Os nomes dos parametros tem que casar com a migration (p_company_id, nao
    // _company_id): se divergir, o RPC falha so em producao.
    const sql = ler(MIGRATION);
    const args = sql.match(/p_company_id UUID,\s*p_de TIMESTAMPTZ,\s*p_ate TIMESTAMPTZ/g) ?? [];
    expect(args.length).toBeGreaterThanOrEqual(2);
    expect(tipos).toContain("p_ate: string; p_company_id: string; p_de: string");
  });
});
