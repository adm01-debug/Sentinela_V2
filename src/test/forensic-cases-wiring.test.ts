import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");

/**
 * Fiacao dos casos forenses.
 *
 * O caso agrupa eventos de origens diferentes num incidente com dono e prazo.
 * O risco e a tela existir sem a tabela, ou a trilha do caso poder ser apagada
 * (o que anularia o proprio proposito de investigar).
 */
describe("forensics - casos", () => {
  const migration = ler("supabase/migrations/20261223120000_casos_forenses.sql").toLowerCase();
  const hook = ler("src/hooks/useForensicCases.ts");
  const aba = ler("src/components/admin/ForensicCasesTab.tsx");
  const pagina = ler("src/pages/admin/ForensicsPage.tsx");

  it("cria as tres tabelas com RLS e GRANT para authenticated", () => {
    for (const tabela of ["forensic_cases", "forensic_case_events", "forensic_case_activity"]) {
      expect(migration).toMatch(
        new RegExp(`create table if not exists public\\.${tabela}(?!\\\\w)`)
      );
      expect(migration).toContain(`alter table public.${tabela} enable row level security`);
      expect(migration).toMatch(new RegExp(`grant select[^;]*on public\\.${tabela}\\b`));
    }
  });

  it("a trilha do caso e append-only", () => {
    // Se UPDATE/DELETE passassem, o historico do incidente seria reescrevivel.
    expect(migration).toMatch(/revoke update, delete on public\.forensic_case_activity/);
    expect(migration).toMatch(/with check \(false\)/);
  });

  it("nao aceita caso fechado sem data de fechamento", () => {
    expect(migration).toContain("(status = 'closed' and closed_at is not null)");
  });

  it("o mesmo evento nao entra duas vezes no mesmo caso", () => {
    expect(migration).toContain("unique (case_id, source, source_id)");
  });

  it("o hook usa as tabelas reais e resolve a empresa por user_companies", () => {
    for (const tabela of ["forensic_cases", "forensic_case_events", "forensic_case_activity"]) {
      expect(hook).toContain(`from("${tabela}")`);
    }
    expect(hook).toContain('from("user_companies")');
  });

  it("a tela mostra a aba de casos dentro da pagina roteada", () => {
    expect(pagina).toContain("ForensicCasesTab");
    expect(pagina).toContain('value="casos"');
    expect(aba).toContain("useForensicCases");
    expect(aba).toContain("useCreateForensicCase");
  });

  it("a aba nao calcula prazo com relogio no render", () => {
    // Date.now() durante o render quebra a pureza: o React pode re-renderizar
    // e o resultado mudaria sem nova consulta.
    expect(aba).not.toMatch(/< Date\.now\(\)/);
    expect(aba).toContain("estaAtrasado(");
  });
});
