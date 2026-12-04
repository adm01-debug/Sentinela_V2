import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../..");
const ler = (p: string) => readFileSync(resolve(raiz, p), "utf8");

/**
 * O PolicyGate envolve TODA rota autenticada e linkava para `/monitoring-policies`,
 * rota que nao existia: o colaborador caia no 404 exatamente no aceite obrigatorio.
 * A pagina admin (`/admin/monitoring-policies`) nao serve de destino porque esta
 * sob AdminGuard e monitoring_settings tem RLS so para admin.
 */
describe("rota publica /monitoring-policies", () => {
  const rotas = ler("src/routes/AppRoutes.tsx");

  it("registra a rota publica fora dos guards", () => {
    expect(rotas).toContain('path="/monitoring-policies"');
  });

  it("a rota publica nao esta dentro do bloco protegido por AuthGuard", () => {
    const idxRota = rotas.indexOf('path="/monitoring-policies"');
    const idxAuth = rotas.indexOf("<AuthGuard>");
    expect(idxRota).toBeGreaterThan(-1);
    expect(idxRota).toBeLessThan(idxAuth);
  });

  it("a pagina nao importa supabase: precisa abrir sem sessao", () => {
    const pagina = ler("src/pages/MonitoringPoliciesPage.tsx");
    expect(pagina).not.toContain("integrations/supabase");
  });

  it("o PolicyGate continua linkando para a rota publica", () => {
    const gate = ler("src/components/PolicyGate.tsx");
    expect(gate).toContain('href="/monitoring-policies"');
  });
});
