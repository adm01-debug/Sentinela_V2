import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "fs";
import { join, resolve } from "path";

const raiz = resolve(__dirname, "../..");

const fontes = (dir: string, saida: string[] = []): string[] => {
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    const caminho = join(dir, entrada.name);
    if (entrada.isDirectory()) fontes(caminho, saida);
    else if (caminho.endsWith(".ts") && !caminho.endsWith(".test.ts")) saida.push(caminho);
  }
  return saida;
};

const arquivosFonte = fontes(join(raiz, "src"));

describe("html carregado pelo main no app empacotado", () => {
  it("nenhum codigo do main sobe dois niveis para achar o renderer", () => {
    const comDefeito = arquivosFonte.filter((arquivo) =>
      readFileSync(arquivo, "utf-8").includes("../../renderer")
    );
    expect(comDefeito).toEqual([]);
  });

  it("todo html citado no main existe em renderer/ ou src/renderer/", () => {
    const referenciados = new Set<string>();
    for (const arquivo of arquivosFonte) {
      for (const achado of readFileSync(arquivo, "utf-8").matchAll(/([a-z0-9-]+\.html)/g)) {
        referenciados.add(achado[1]);
      }
    }
    expect(referenciados.size).toBeGreaterThanOrEqual(4);
    const ausentes = [...referenciados].filter(
      (nome) =>
        !existsSync(join(raiz, "renderer", nome)) && !existsSync(join(raiz, "src/renderer", nome))
    );
    expect(ausentes).toEqual([]);
  });
});
