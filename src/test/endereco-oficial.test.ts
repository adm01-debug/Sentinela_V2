import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * E035/D35: o endereco oficial e o que o login usa (site_url do Auth).
 * O antigo sentinela-v2.vercel.app so pode aparecer citado como antigo em documentos;
 * index.html, workflows e edges nao podem apontar para ele.
 */
const raiz = join(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(join(raiz, rel), "utf8");
const OFICIAL = "https://sentinela-v2-promo-brindes-2027.vercel.app";
const ANTIGO = /https:\/\/sentinela-v2\.vercel\.app/;

describe("endereco oficial de producao (E035)", () => {
  it("index.html aponta o canonical para o endereco oficial e nao cita o antigo", () => {
    const html = ler("index.html");
    expect(html).toContain(`<link rel="canonical" href="${OFICIAL}/" />`);
    expect(html).not.toMatch(ANTIGO);
  });

  it("workflows deploy e performance usam o endereco oficial", () => {
    for (const wf of [".github/workflows/deploy.yml", ".github/workflows/performance.yml"]) {
      const texto = ler(wf);
      expect(texto, wf).toContain(OFICIAL);
      expect(texto, wf).not.toMatch(ANTIGO);
    }
  });

  it("edges de convite e de senha tem o endereco oficial como padrao", () => {
    const convite = ler("supabase/functions/admin-invite-user/index.ts");
    const mail = ler("supabase/functions/send-password-reset/mailRules.ts");
    expect(convite).not.toMatch(ANTIGO);
    expect(mail).not.toMatch(ANTIGO);
    expect(mail).toContain(`padrao = "${OFICIAL}"`);
    expect(convite).toContain(`"${OFICIAL}"`);
    expect(ler("supabase/functions/send-password-reset/mailRules_test.ts")).not.toMatch(ANTIGO);
  });

  it("documentos operacionais citam o endereco oficial", () => {
    for (const doc of [
      "docs/RUNBOOK.md",
      "docs/INCIDENT_RESPONSE.md",
      "docs/agentes/github-ci.md",
      "docs/agentes/deploy-infra.md",
      "AGENTS.md",
    ]) {
      expect(ler(doc), doc).toContain(OFICIAL);
    }
  });
});
