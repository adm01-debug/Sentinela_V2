import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const raiz = resolve(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(resolve(raiz, rel), "utf8");

describe("E031/D05 - modo oculto retirado do agente", () => {
  it("nao sobra nenhuma marca de modo oculto no codigo nem no manual", () => {
    for (const rel of ["src/main.ts", "src/preload.ts", "src/config.ts", "README.md"]) {
      expect(ler(rel).toLowerCase()).not.toContain("stealth");
    }
  });

  it("a bandeja e sempre criada e nunca fica com menu vazio", () => {
    const main = ler("src/main.ts");
    expect(main).toContain("createWindow();\n    createTray();\n    setupIPC();");
    expect(main).not.toContain("skipTaskbar");
    expect(main).not.toContain("buildFromTemplate([])");
    expect(main).toContain('tray.on("double-click", () => {\n    mainWindow?.show();\n  });');
  });

  it("nao ha atalho global, IPC de ocultar nem senha guardada de ocultar", () => {
    const main = ler("src/main.ts");
    expect(main).not.toContain("globalShortcut.register");
    expect(main).not.toContain("toggle-stealth");
    expect(main).not.toContain("verify-stealth-password");
    expect(main).not.toContain("set-stealth-password");
    expect(main).not.toContain("request-stealth-password");
    expect(ler("src/preload.ts")).not.toContain("Stealth");
  });

  it("health check do agente nao expoe indicador de modo oculto", () => {
    const main = ler("src/main.ts");
    expect(main).toContain(
      'ipcMain.handle("get-status", () => ({\n    authenticated: isAuthenticated,'
    );
  });
});
