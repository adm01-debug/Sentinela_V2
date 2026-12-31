import { describe, it, expect } from "vitest";
import { isCPF, isCNPJ } from "@/lib/utils/validation";

// Antes da correcao o regex de repetidos era /^(\d)+$/ — que casa QUALQUER
// sequencia de digitos — entao isCPF/isCNPJ recusavam todo documento valido.
describe("isCPF", () => {
  it("aceita CPF com digitos verificadores corretos", () => {
    // Documentos gerados a partir dos 9 primeiros digitos, com DV calculado.
    expect(isCPF("52998224725")).toBe(true);
    expect(isCPF("529.982.247-25")).toBe(true);
  });

  it("recusa CPF com digito verificador errado", () => {
    expect(isCPF("52998224726")).toBe(false);
    expect(isCPF("12345678900")).toBe(false);
  });

  it("recusa CPF com todos os digitos iguais", () => {
    expect(isCPF("11111111111")).toBe(false);
    expect(isCPF("00000000000")).toBe(false);
  });

  it("recusa quantidade de digitos errada", () => {
    expect(isCPF("5299822472")).toBe(false);
    expect(isCPF("529982247250")).toBe(false);
    expect(isCPF("")).toBe(false);
  });
});

describe("isCNPJ", () => {
  it("aceita CNPJ com digitos verificadores corretos", () => {
    expect(isCNPJ("11222333000181")).toBe(true);
    expect(isCNPJ("11.222.333/0001-81")).toBe(true);
  });

  it("recusa CNPJ com digito verificador errado", () => {
    expect(isCNPJ("11222333000182")).toBe(false);
  });

  it("recusa CNPJ com todos os digitos iguais", () => {
    expect(isCNPJ("11111111111111")).toBe(false);
  });

  it("recusa quantidade de digitos errada", () => {
    expect(isCNPJ("1122233300018")).toBe(false);
    expect(isCNPJ("")).toBe(false);
  });
});
