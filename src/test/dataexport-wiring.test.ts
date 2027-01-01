import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../..");
const edge = readFileSync(resolve(raiz, "supabase/functions/export-data/index.ts"), "utf8");
const regras = readFileSync(resolve(raiz, "supabase/functions/export-data/exportRules.ts"), "utf8");

describe("exportacao de dados (wiring)", () => {
  it("a tela solta de exportacao nao existe mais", () => {
    // E174: a tela /export baixava a base da empresa por um clique. O arquivo,
    // a rota e as entradas de menu sairam juntos.
    expect(() => readFileSync(resolve(raiz, "src/pages/DataExportPage.tsx"), "utf8")).toThrow();
  });

  it("a extracao exige o pedido do titular antes de tocar no banco", () => {
    expect(edge).toContain("dsar_request_id");
    expect(edge).toContain("portaoDoPedido");
    expect(edge).toContain("recorteDoTitular");
    // O portao tem de vir antes da consulta: sem isso o pedido seria enfeite.
    expect(edge.indexOf("portaoDoPedido")).toBeLessThan(edge.indexOf(".from(resource)"));
  });

  it("nunca devolve linha sem o recorte do titular", () => {
    expect(regras).toContain("COLUNA_DO_TITULAR");
    expect(regras).toContain("recorteDoTitular");
    // Sem recorte a extracao falha fechada, nao transborda para a empresa.
    const trecho = edge.slice(edge.indexOf("recorteDoTitular"));
    expect(trecho).toMatch(/if \(!recorte\)/);
    // E057: todas as fontes reais do titular, sem tabela inventada.
    expect(edge).toContain("fontesDoPacote");
    expect(edge).toContain("colunaDeData");
    expect(edge).toContain("nomeDoArquivoDaFonte");
  });

  it("a tela entrega o pacote completo em ZIP com manifesto", () => {
    const tela = readFileSync(resolve(raiz, "src/pages/admin/DsarRequestsPage.tsx"), "utf8");
    expect(tela).toContain('type: "completo"');
    expect(tela).toContain("montarZipDoPacote");
    expect(tela).toContain("manifest.json");
  });

  it("so o administrador da empresa atende o pedido", () => {
    expect(regras).toContain("ehAdminDaEmpresa");
    expect(regras).toContain("TIPOS_DE_PEDIDO_QUE_AUTORIZAM");
    expect(regras).toContain("STATUS_DE_PEDIDO_ABERTO");
  });

  it("so oferece formatos que a edge realmente produz", () => {
    const formatos = [...edge.matchAll(/format === '(\w+)'/g)].map((m) => m[1]);
    expect(formatos).toContain("csv");
  });
});
