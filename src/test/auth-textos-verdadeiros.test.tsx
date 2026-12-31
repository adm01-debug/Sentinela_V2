import { describe, it, expect } from "vitest";
import { featuresDoLogin } from "@/pages/authFeatures";

const semAcento = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const textos = semAcento(featuresDoLogin.map((f) => `${f.title} ${f.description}`).join(" | "));

describe("textos do cartao de login", () => {
  it("nao promete criptografia de ponta a ponta", () => {
    expect(textos).not.toMatch(/ponta a ponta/i);
  });

  it("nao promete 'dados protegidos por lei'", () => {
    expect(textos).not.toMatch(/dados protegidos por lei/i);
  });

  it("nao promete monitoramento 24/7", () => {
    expect(textos).not.toMatch(/24\/7/);
  });

  it("descreve o que existe de fato", () => {
    expect(textos).toContain("Conexao cifrada e acesso por perfil");
    expect(textos).toContain("Monitoramento da equipe");
    expect(textos).toContain("LGPD");
  });
});
