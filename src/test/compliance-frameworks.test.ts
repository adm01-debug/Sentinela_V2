import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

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
});
