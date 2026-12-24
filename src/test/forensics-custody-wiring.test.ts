import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");

/**
 * Fiacao do pacote de custodia (forensics).
 *
 * O risco aqui e o de sempre: a tela e o hook existirem e o banco nao ter a
 * funcao, ou a rota nao estar registrada. Os testes conferem o contrato
 * ponta a ponta sem subir o Supabase.
 */
describe("forensics - pacote de custodia da prova", () => {
  const migration = ler("supabase/migrations/20261203240000_forensics_chain_of_custody.sql");
  const tipos = ler("src/integrations/supabase/types.ts");
  const hook = ler("src/hooks/useEvidenceExports.ts");
  const rota = ler("src/constants/routes.ts");
  const rotas = ler("src/routes/AppRoutes.tsx");
  const sidebar = ler("src/components/AppSidebar.tsx");

  it("cria as tabelas do pacote com RLS e GRANT", () => {
    for (const tabela of ["evidence_exports", "evidence_export_items"]) {
      expect(migration).toContain(`CREATE TABLE IF NOT EXISTS public.${tabela}`);
      expect(migration).toContain(`ALTER TABLE public.${tabela} ENABLE ROW LEVEL SECURITY`);
      expect(migration).toContain(`GRANT SELECT ON public.${tabela} TO authenticated`);
    }
  });

  it("exige admin nas RPCs que criam e verificam o pacote", () => {
    // Sem a guarda, qualquer usuario autenticado montaria um recorte da trilha
    // e chamaria isso de prova.
    const ocorrencias = migration.match(/has_role\(auth\.uid\(\), 'admin'::app_role\)/g) ?? [];
    expect(ocorrencias.length).toBeGreaterThanOrEqual(2);
  });

  it("o hash cobre a ordem e o recorte, nao so as linhas", () => {
    // `string_agg(..., ORDER BY chain_seq)` garante que trocar a ordem muda o
    // hash; `scope_from_seq`/`scope_to_seq` entram no cabecalho.
    expect(migration).toContain("ORDER BY chain_seq");
    expect(migration).toContain("'from=' || e.scope_from_seq");
    expect(migration).toContain("'to=' || e.scope_to_seq");
    expect(migration).toContain("sha256(convert_to(");
  });

  it("refaz o calculo a partir das linhas de hoje ao verificar", () => {
    // Se a verificacao confiasse no manifesto gravado, adulteracao do banco
    // passaria como "verificado".
    expect(migration).toContain("LEFT JOIN public.audit_logs a");
    expect(migration).toContain("a.chain_seq = i.chain_seq AND a.record_hash = i.record_hash");
    expect(migration).toMatch(/WHEN v_faltando > 0 THEN 'adulterado'/);
  });

  it("recusa pacote vazio e intervalo invertido", () => {
    expect(migration).toContain("nenhum registro de auditoria no intervalo");
    expect(migration).toContain("intervalo invalido");
  });

  it("as tabelas e RPCs estao declaradas nos tipos", () => {
    for (const nome of ["evidence_exports:", "evidence_export_items:"]) {
      expect(tipos).toContain(nome);
    }
    for (const rpc of [
      "create_evidence_export:",
      "verify_evidence_export:",
      "evidence_manifest_for:",
    ]) {
      expect(tipos).toContain(rpc);
    }
  });

  it("o hook chama as RPCs reais e nao desenha status no cliente", () => {
    expect(hook).toContain('rpc("create_evidence_export"');
    expect(hook).toContain('rpc("verify_evidence_export"');
    expect(hook).toContain('rpc("evidence_manifest_for"');
    expect(hook).not.toContain('status: "verificado"');
  });

  it("a tela esta roteada atras do AdminGuard e no menu", () => {
    expect(rota).toContain('ADMIN_FORENSICS: "/admin/forensics"');
    expect(rotas).toContain('import("@/pages/admin/ForensicsPage")');
    expect(rotas).toContain("ROUTES.ADMIN_FORENSICS");
    expect(sidebar).toContain("ROUTES.ADMIN_FORENSICS");
  });

  it("o download entrega pacote pericial (zip), nao arquivo de texto solto", () => {
    // O export precisa ser um material que o perito reabra e reconfira sem
    // depender do Sentinela. Texto solto nao carrega integridade.
    expect(hook).toContain('from "@/lib/pacotePericial"');
    expect(hook).toContain("montarPacotePericial(");
    expect(hook).toContain("gerarZip(arquivos)");
    expect(hook).toContain("nomeDoPacote(item.id, agora)");
    expect(hook).not.toContain('"text/plain;charset=utf-8"');
    // O manifesto e recalculado na hora; nunca sai o gravado.
    expect(hook).toContain('rpc("evidence_manifest_for"');
  });
});
