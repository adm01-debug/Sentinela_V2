import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";

const fonte = readFileSync(resolve(__dirname, "../pages/ScheduledReportsPage.tsx"), "utf8");

describe("E019 - relatorio agendado avisa que o envio e manual", () => {
  it("avisa no topo, uma vez, que o envio automatico nao esta ligado", () => {
    const ocorrencias = fonte.match(/envio autom\u00e1tico ainda n\u00e3o est\u00e1 ligado/g) ?? [];
    expect(ocorrencias).toHaveLength(1);
  });

  it("nao oferece formato que a execucao nao le", () => {
    expect(fonte).not.toMatch(/value="(excel|csv)"/);
    expect(fonte).not.toMatch(/<Label>Formato<\/Label>/);
  });

  it("nao promete mais envio automatico por e-mail", () => {
    expect(fonte).not.toMatch(/relat\u00f3rios autom\u00e1ticos/i);
    expect(fonte).not.toMatch(/enviado automaticamente/);
  });
});
