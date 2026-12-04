import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(__dirname, "../pages/DataExportPage.tsx"), "utf8");
const edge = readFileSync(
  resolve(__dirname, "../../supabase/functions/export-data/index.ts"),
  "utf8"
);

describe("exportacao de dados (wiring)", () => {
  it("baixa o arquivo devolvido pela edge em vez de descartar o corpo", () => {
    // `functions.invoke` descarta o corpo binario; a pagina precisa de fetch +
    // blob + download.
    expect(page).toContain("fetch(");
    expect(page).toContain("res.blob()");
    expect(page).toContain("URL.createObjectURL");
    expect(page).toContain("link.download");
    expect(page).not.toContain("functions.invoke('export-data'");
  });

  it("envia o token da sessao e a apikey na chamada direta", () => {
    expect(page).toContain("Bearer ${token}");
    expect(page).toContain("apikey");
    expect(page).toContain("/functions/v1/export-data");
  });

  it("so oferece formatos que a edge realmente produz", () => {
    // A edge trata "csv" e qualquer outro valor como JSON. Oferecer "excel"
    // geraria um arquivo JSON com extensao .excel.
    expect(page).not.toContain('value="excel"');
    const formatos = [...edge.matchAll(/format === '(\w+)'/g)].map((m) => m[1]);
    expect(formatos).toContain("csv");
  });

  it("mostra o erro devolvido pela edge", () => {
    expect(page).toContain("payload?.error");
  });
});
