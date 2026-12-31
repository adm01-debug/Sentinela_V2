import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { runChecksForTests } from "@/hooks/useComplianceFrameworks";

const raiz = resolve(__dirname, "../..");
const migration = readFileSync(
  resolve(raiz, "supabase/migrations/20261203200000_frameworks_conformidade.sql"),
  "utf8"
);
const hook = readFileSync(resolve(raiz, "src/hooks/useComplianceFrameworks.ts"), "utf8");

/**
 * `check_key` gravado no catalogo pela migration do seed. Cada linha do VALUES
 * termina em `, <check_key>|<NULL>, <ordem>),` — o penultimo campo.
 */
function chavesNoCatalogo(): string[] {
  return [...migration.matchAll(/,\s*(?:'([a-z][a-z0-9_]+)'|NULL),\s*\d+\)/g)]
    .map((m) => m[1])
    .filter((k): k is string => Boolean(k));
}

/** Nomes das entradas do objeto CHECKS do hook. */
function chavesNoHook(): string[] {
  const inicio = hook.indexOf("const CHECKS: Record<string, () => Promise<CheckResult>> = {");
  expect(inicio).toBeGreaterThan(-1);
  const corpo = hook.slice(inicio, hook.indexOf("\n/** Nomes validos de `check_key`"));
  return [...corpo.matchAll(/^ {2}([a-z][a-z0-9_]+): async \(\) =>/gm)].map((m) => m[1]);
}

describe("frameworks de conformidade", () => {
  // Um `check_key` no catalogo sem checador no app vira "Nao medido" para
  // sempre: o controle existe, a tela aparece e ninguem consegue atender.
  it("todo check_key do seed tem checador no hook", () => {
    const hookKeys = new Set(chavesNoHook());
    const orfaos = chavesNoCatalogo().filter((k) => !hookKeys.has(k));
    expect(orfaos).toEqual([]);
  });

  it("todo checador do hook esta referenciado no catalogo", () => {
    const catalogo = new Set(chavesNoCatalogo());
    const naoUsados = chavesNoHook().filter((k) => !catalogo.has(k));
    expect(naoUsados).toEqual([]);
  });

  it("a migration e reexecutavel e protege a evidencia", () => {
    expect(migration).toContain("CREATE TABLE IF NOT EXISTS public.compliance_frameworks");
    expect(migration).toContain("CREATE TABLE IF NOT EXISTS public.compliance_controls");
    expect(migration).toContain("CREATE TABLE IF NOT EXISTS public.compliance_evidence");
    expect(migration).toContain("UNIQUE (company_id, control_id)");
    expect(migration).toContain("compliance_evidence_notes_required");
    expect(migration).toContain("ON CONFLICT");
  });

  /**
   * Banco como em 31/12: existem politicas de retencao, fatores de risco,
   * classificadores DLP, agente que ja falou e a edge publicada. Nada disso
   * prova execucao: retencao esta pausada, o motor de risco nao gravou
   * pontuacao recente, o agente nao esta em contato e a eliminacao so foi
   * exercitada por OPTIONS. Nenhum dos quatro pode contar como "met".
   */
  describe("banco como em 31/12", () => {
    let porTabela: Record<string, { count?: number | null; data?: unknown; error?: unknown }> = {};

    function builder(t: string) {
      const b: Record<string, unknown> = {};
      for (const m of ["select", "eq", "in", "gte", "lte", "is", "order", "limit", "not"])
        b[m] = vi.fn(() => b);
      b.maybeSingle = vi.fn(() => b);
      b.then = (ok: (v: unknown) => unknown, err?: (e: unknown) => unknown) =>
        Promise.resolve(porTabela[t] ?? { count: 0, data: null, error: null }).then(ok, err);
      return b;
    }

    it("retencao, risco, DLP e eliminacao ficam fora de met", async () => {
      porTabela = {
        data_retention_policies: {
          count: 3,
          data: [{ data_type: "screenshots", retention_days: 30 }],
        },
        geo_blocking_settings: { data: { enabled: true, mode: "allowlist" } },
        risk_score_factors: { count: 5 },
        user_risk_scores: { count: 0 },
        dlp_classifiers: { count: 2 },
        agent_keys: { count: 0 },
      };
      vi.spyOn(supabase, "from").mockImplementation(((t: string) => builder(t)) as never);
      vi.spyOn(supabase, "functions", "get").mockReturnValue({
        invoke: vi.fn().mockResolvedValue({ data: null, error: { message: "Invalid payload" } }),
      } as never);

      const r = await runChecksForTests();
      expect(r.retention_active.state).not.toBe("met");
      expect(r.retention_active.state).toBe("pending");
      expect(r.geo_blocking_enabled.state).toBe("pending");
      expect(r.risk_scoring_active.state).toBe("not_met");
      expect(r.dlp_classifiers_active.state).toBe("pending");
      expect(r.erasure_available.state).not.toBe("met");
    });
  });
});
