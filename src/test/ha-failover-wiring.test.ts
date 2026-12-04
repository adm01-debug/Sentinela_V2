import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * O runbook de DR só vale se for medido. Este teste tranca a corrente:
 * migration cria o cálculo, o hook chama o cálculo, a página mostra o cálculo
 * e a rota/menu entregam a página. Um rename em qualquer elo vira falha aqui,
 * não "conformidade" baseada em markdown.
 */
const raiz = join(__dirname, "..", "..");

function ler(caminho: string): string {
  const completo = join(raiz, caminho);
  expect(existsSync(completo), `${caminho} não existe`).toBe(true);
  return readFileSync(completo, "utf8");
}

const migration = ler("supabase/migrations/20261203233000_ha_failover_rto_rpo.sql");
const hook = ler("src/hooks/useDisasterRecovery.ts");
const pagina = ler("src/pages/admin/DisasterRecoveryPage.tsx");
const rotas = ler("src/constants/routes.ts");
const appRoutes = ler("src/routes/AppRoutes.tsx");
const sidebar = ler("src/components/AppSidebar.tsx");
const tipos = ler("src/integrations/supabase/types.ts");
const doc = ler("docs/DISASTER_RECOVERY.md");

describe("alta disponibilidade e failover", () => {
  it("migration cria as tabelas e o cálculo que o front usa", () => {
    for (const tabela of ["dr_objectives", "dr_drills", "backup_probes"]) {
      expect(migration).toContain(`CREATE TABLE IF NOT EXISTS public.${tabela}`);
      expect(tipos).toContain(`      ${tabela}: {`);
    }
    // RTO/RPO não podem ser digitados: o trigger é a única fonte do resultado.
    expect(migration).toContain("trg_dr_fill_metrics");
    expect(migration).toContain("NEW.within_rto :=");
    expect(migration).toContain("NEW.within_rpo :=");
  });

  it("RPCs do banco são as mesmas que o hook chama", () => {
    for (const fn of ["dr_drill_status", "backup_health", "record_backup_probe"]) {
      expect(migration).toContain(`FUNCTION public.${fn}(`);
      expect(tipos).toContain(`      ${fn}: {`);
    }
    expect(hook).toContain('rpc("dr_drill_status")');
    expect(hook).toContain('rpc("backup_health")');
    expect(hook).toContain('rpc("record_backup_probe"');
  });

  it("as metas da migration batem com as prometidas no runbook", () => {
    // O runbook promete RTO 1h / RPO 15min para banco. Se a migration divergir,
    // o painel diria "conforme" para algo que o cliente não contratou.
    expect(doc).toContain("| RTO (Recovery Time Objective)  | 1 hour | 4 hours |");
    expect(doc).toContain("| RPO (Recovery Point Objective) | 15 min | 1 hour  |");
    expect(migration).toContain(
      "('database',        'Postgres primario e failover para replica', 60,  15, 90)"
    );
  });

  it("RLS exige admin para registrar drill ou backup", () => {
    const trecho = migration.slice(migration.indexOf("ENABLE ROW LEVEL SECURITY"));
    expect(trecho).toContain("has_role(auth.uid(), 'admin'::app_role)");
    for (const tabela of ["dr_objectives", "dr_drills"]) {
      expect(trecho).toContain(`ON public.${tabela}`);
    }
    expect(trecho).toContain("ON public.backup_probes");
  });

  it("a página está ligada na rota, no menu e com guarda de admin", () => {
    expect(rotas).toContain('ADMIN_DISASTER_RECOVERY: "/admin/disaster-recovery"');
    expect(rotas).toContain("ROUTES.ADMIN_DISASTER_RECOVERY,");
    expect(appRoutes).toContain('import("@/pages/admin/DisasterRecoveryPage")');
    expect(appRoutes).toMatch(/path="\/admin\/disaster-recovery"[\s\S]{0,120}<AdminGuard>/);
    expect(sidebar).toContain("ROUTES.ADMIN_DISASTER_RECOVERY");
  });

  it("a tela mostra RTO/RPO medidos, não o texto do runbook", () => {
    expect(pagina).toContain("useDrObjectives");
    expect(pagina).toContain("useBackupHealth");
    expect(pagina).toContain("last_rto_minutes");
    // Se a tela manda o resultado calculado, o operador pode digitar "aprovado".
    expect(hook).not.toMatch(/rto_minutes:\s*input/);
    expect(hook).not.toMatch(/passed:\s*true/);
  });
});
