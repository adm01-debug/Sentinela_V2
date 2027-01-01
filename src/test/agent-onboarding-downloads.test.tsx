import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  AGENT_DOWNLOADS,
  AGENT_DOWNLOAD_NOT_PUBLISHED,
  isAgentDownloadAvailable,
} from "@/lib/agentDownloads";

const pagina = readFileSync(resolve(process.cwd(), "src/pages/AgentOnboardingPage.tsx"), "utf8");

describe("E015 - instalador ainda nao publicado", () => {
  it("nenhum endereco de download e anunciado enquanto o instalador nao for publicado", () => {
    for (const download of Object.values(AGENT_DOWNLOADS)) {
      expect(isAgentDownloadAvailable(download)).toBe(false);
      expect(download.url).toBe("");
    }
    expect(AGENT_DOWNLOAD_NOT_PUBLISHED).toContain("ainda n\u00e3o publicado");
    expect(AGENT_DOWNLOAD_NOT_PUBLISHED).toContain("administrador do sistema");
  });

  it("endereco preenchido passa a ser publicado", () => {
    expect(
      isAgentDownloadAvailable({
        title: "Windows",
        subtitle: ".exe",
        url: "https://exemplo/agente.exe",
      })
    ).toBe(true);
  });

  it("a pagina nao promete endereco inexistente nem formatos que nao existem", () => {
    expect(pagina).not.toMatch(/releases\.sentinela\.app/);
    expect(pagina).not.toMatch(/AGENT_KEY=/);
    expect(pagina).not.toMatch(/\.rpm/);
    expect(pagina).not.toMatch(/universal/);
  });

  it("cartao sem endereco fica desativado e mostra o aviso", () => {
    expect(pagina).toMatch(/disabled/);
    expect(pagina).toMatch(/AGENT_DOWNLOAD_NOT_PUBLISHED/);
    expect(pagina).toMatch(/AGENT_DOWNLOADS\.windows/);
    expect(pagina).toMatch(/AGENT_DOWNLOADS\.macos/);
    expect(pagina).toMatch(/AGENT_DOWNLOADS\.linux/);
  });
});
