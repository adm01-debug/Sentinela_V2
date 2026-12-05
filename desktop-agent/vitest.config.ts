import { defineConfig } from "vitest/config";

// O desktop-agent nao tem renderer de teste nem DOM: o unico alvo aqui sao os
// servicos puros de main process. O vitest da raiz nao alcanca este pacote
// (include restrito a src/**), por isso a config propria.
export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["src/**/*.test.ts"],
    testTimeout: 20000,
  },
});
