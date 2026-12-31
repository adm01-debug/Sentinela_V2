import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { sanitizeHtml } from "@/lib/sanitizeHtml";

describe("sanitizeHtml", () => {
  it("remove o que executa codigo ou imita a tela", () => {
    const sujo = [
      "<script>window.x = 1</script>",
      '<img src="x" onerror="window.x = 1">',
      '<a href="javascript:window.x=1">link</a>',
      '<iframe src="https://exemplo.com"></iframe>',
      "<style>body { display: none }</style>",
      '<form action="https://exemplo.com"><input name="senha"></form>',
    ].join("");
    const limpo = sanitizeHtml(sujo);
    expect(limpo).not.toMatch(/<script|onerror|javascript:|<iframe|<style|<form|<input/i);
  });

  it("mantem a formatacao do relatorio", () => {
    const html =
      '<h2>Resumo</h2><p style="text-align: center"><strong>24</strong> alertas</p>' +
      "<table><tbody><tr><td>Ana</td></tr></tbody></table>" +
      '<ul><li><a href="https://exemplo.com">fonte</a></li></ul>';
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("aceita texto puro (resumo sem HTML)", () => {
    expect(sanitizeHtml("Semana sem ocorrencias")).toBe("Semana sem ocorrencias");
  });

  it("o relatorio e exibido limpo e preso no proprio quadro", () => {
    const pagina = readFileSync(resolve(__dirname, "../pages/ReportDetailPage.tsx"), "utf8");
    expect(pagina).toContain("__html: sanitizeHtml(");
    expect(pagina).toContain("[contain:paint]");
  });
});
