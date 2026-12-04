import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const service = readFileSync(resolve(__dirname, "../services/notificationService.ts"), "utf8");
const hook = readFileSync(resolve(__dirname, "../hooks/useNotifications.ts"), "utf8");

describe("sino de notificacoes: leitura persistente", () => {
  it("seleciona a coluna read de security_violations", () => {
    // Sem `read` no select, o hook assume sempre nao lido e o badge nunca zera.
    expect(service).toMatch(/\.select\([^)]*\bread\b[^)]*\)/);
  });

  it("grava a leitura no banco em vez de guardar so em memoria", () => {
    expect(service).toContain("markViolationsRead");
    expect(service).toMatch(/\.update\(\{\s*read:\s*true\s*\}\)/);
    expect(hook).toContain("markViolationsRead");
  });

  it("nao inventa read no mapa da resposta", () => {
    expect(hook).not.toMatch(/read:\s*false,\s*\n\s*\}\)\)/);
    expect(hook).toMatch(/read:\s*Boolean\(v\.read\)/);
  });

  it("invalida o contador de nao lidas apos marcar", () => {
    expect(hook).toContain("queryKeys.violations.unread()");
  });
});
