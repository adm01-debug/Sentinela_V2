import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";

describe("E025 - cartao do login fala a verdade", () => {
  const fonte = readFileSync(resolve(__dirname, "../pages/Auth.tsx"), "utf8");

  it("nao promete criptografia ponta a ponta nem 24/7", () => {
    expect(fonte.toLowerCase()).not.toMatch(/ponta a ponta|dados protegidos por lei|24\/7/);
  });

  it("descreve o que o sistema faz de fato", () => {
    expect(fonte).toContain("Conex");
    expect(fonte).toContain("acesso por perfil");
    expect(fonte).toContain("Monitoramento da equipe");
    expect(fonte).toContain("Atividade registrada pelo agente instalado");
    expect(fonte).toContain("LGPD");
  });
});
