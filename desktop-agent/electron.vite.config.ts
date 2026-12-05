import { resolve } from "path";
import { defineConfig } from "electron-vite";

// Windows, macOS e Linux usam a mesma fonte. Saida:
//   dist/main/main.js        (package.json#main)
//   dist/preload/preload.js
//   dist/renderer/index.html (carregado por "../renderer/index.html" no main)
// `jpeg-js` e `screenshot-desktop` sao empacotados; o resto fica externo para
// os modulos nativos (iohook, active-win) serem resolvidos em runtime.
export default defineConfig({
  main: {
    build: {
      outDir: "dist/main",
      rollupOptions: {
        input: resolve(__dirname, "src/main.ts"),
        external: [
          "electron",
          "electron-log",
          "electron-store",
          "electron-updater",
          "auto-launch",
          "iohook",
          "active-win",
          "screenshot-desktop",
          "uuid",
          "tesseract.js",
        ],
      },
    },
  },
  preload: {
    build: {
      outDir: "dist/preload",
      rollupOptions: {
        input: resolve(__dirname, "src/preload.ts"),
        external: ["electron"],
        output: { format: "cjs", entryFileNames: "preload.js" },
      },
    },
  },
  renderer: {
    root: resolve(__dirname, "src"),
    build: {
      outDir: resolve(__dirname, "dist/renderer"),
      rollupOptions: { input: resolve(__dirname, "src/renderer/index.html") },
    },
  },
});
