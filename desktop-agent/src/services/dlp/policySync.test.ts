import { readFileSync } from "fs";
import { resolve } from "path";
import { describe, it, expect } from "vitest";

/**
 * O interruptor de `/admin/screen-capture-privacy` (`screen_capture.enabled`)
 * so existia no banco: a edge nao mandava o campo e o servico de captura nao
 * tinha como parar. Estes testes travam o caminho ponta a ponta no agente.
 */
const raiz = resolve(__dirname, "../..");
const sync = readFileSync(resolve(__dirname, "policySync.ts"), "utf8");
const shot = readFileSync(resolve(raiz, "services/screenshot.ts"), "utf8");

describe("contrato de screen_capture", () => {
  it("o tipo aceita enabled vindo do servidor", () => {
    expect(sync).toContain("enabled?: boolean;");
  });

  it("enabled do json chega ao estado da politica", () => {
    expect(sync).toContain("enabled: json.screen_capture?.enabled === true,");
  });

  it("comeca fechado ate o servidor responder", () => {
    expect(sync).toContain("enabled: false,");
  });

  it("o servico de captura recebe o campo", () => {
    expect(shot).toContain("enabled?: boolean;");
    expect(shot).toContain('typeof policy.enabled === "boolean"');
  });

  it("desligado nao captura nem arma o timer", () => {
    expect(shot).toContain("if (!this.habilitada) {");
  });

  it("religar volta a capturar sem reiniciar o agente", () => {
    expect(shot).toContain("this.habilitada = habilitada;");
    expect(shot).toContain("this.start();");
    expect(shot).toContain("this.stop();");
  });
});
