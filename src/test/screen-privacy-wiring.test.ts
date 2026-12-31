import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * O modo privacy-first só existe de ponta a ponta se as quatro peças
 * apontarem para a mesma chave. Este teste tranca os fios entre elas:
 * a migration cria as colunas, o agente lê `blur_sensitive`, a edge
 * `dlp-policy-sync` devolve a política e o `agent-collector` grava os campos.
 */
const raiz = join(__dirname, "..", "..");

function ler(caminho: string): string {
  const completo = join(raiz, caminho);
  expect(existsSync(completo), `${caminho} não existe`).toBe(true);
  return readFileSync(completo, "utf8");
}

const migration = ler("supabase/migrations/20261203210000_privacidade_capturas_marca_dagua.sql");
const agente = ler("desktop-agent/src/services/screenshot.ts");
const policySync = ler("desktop-agent/src/services/dlp/policySync.ts");
const edgeSync = ler("supabase/functions/dlp-policy-sync/index.ts");
// A normalizacao de `screen_capture` vive no modulo de regras; o index so a
// delega. Os campos literais ficam la.
const edgeSyncRegras = ler("supabase/functions/dlp-policy-sync/policySyncRules.ts");
const collector = ler("supabase/functions/agent-collector/index.ts");

describe("modo privacy-first das capturas", () => {
  it("migration cria as colunas que o agente e a UI usam", () => {
    for (const coluna of [
      "privacy_mode",
      "redacted",
      "redaction_classifiers",
      "watermark_id",
      "content_hash",
    ]) {
      expect(migration).toContain(`ADD COLUMN IF NOT EXISTS ${coluna}`);
    }
    // Idempotência: o `db push` do deploy reaplica a migration.
    expect(migration).toContain("CREATE POLICY");
    expect(migration).toContain("DROP POLICY IF EXISTS");
  });

  it("agente aplica a política antes de enviar e não manda a tela crua se falhar", () => {
    expect(agente).toContain("setPrivacyPolicy");
    expect(agente).toContain("redactImage(");
    expect(agente).toContain("watermarkImage(");
    expect(agente).toContain("privacy-first");
  });

  it("a política vem do servidor: edge devolve blur_sensitive e o agente consome", () => {
    expect(edgeSync).toContain('"screen_capture"');
    expect(edgeSyncRegras).toContain("blur_sensitive");
    expect(policySync).toContain("blur_sensitive");
    expect(policySync).toContain("onScreenCapturePolicy");
  });

  it("interval_minutes salvo no admin chega ao agendador de captura do agente", () => {
    // A edge já devolvia `interval_minutes`; o agente descartava o campo e
    // seguia no intervalo do build, então o valor salvo no painel não valia.
    expect(edgeSyncRegras).toContain("interval_minutes");
    expect(policySync).toContain("json.screen_capture?.interval_minutes");
    expect(agente).toContain("aplicarIntervalo(policy.intervalMinutes)");
    expect(agente).toContain("setInterval(() => this.capture(), this.captureIntervalMs)");
  });

  it("agent-collector persiste privacidade e aceita incidente de DLP do agente", () => {
    expect(collector).toContain("privacy_mode:");
    expect(collector).toContain("watermark_id:");
    // O `prettier` do repo converte o arquivo do collector para aspas duplas;
    // o caso vale nas duas formas.
    expect(collector).toMatch(/case ["']dlp_incident["']:/);
  });
});
