import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const raiz = resolve(__dirname, "../..");
const ler = (rel: string) => readFileSync(resolve(raiz, rel), "utf8");

const manifest = JSON.parse(ler("public/manifest.json")) as {
  name: string;
  short_name: string;
  start_url: string;
  display: string;
  theme_color: string;
  icons: { src: string; sizes: string; type: string; purpose?: string }[];
};

describe("PWA instalavel", () => {
  it("index.html linka o manifest", () => {
    expect(ler("index.html")).toContain('rel="manifest"');
  });

  it("manifest tem os campos que o navegador exige para instalar", () => {
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.theme_color).toMatch(/^#[0-9a-fA-F]{6}$/);
  });

  it("todo icone declarado no manifest existe de verdade", () => {
    for (const icone of manifest.icons) {
      expect(existsSync(resolve(raiz, `public${icone.src}`)), `icone ausente: ${icone.src}`).toBe(
        true
      );
    }
  });

  it("declara pelo menos um icone maskable de 512", () => {
    const maskable = manifest.icons.filter((i) => i.purpose?.includes("maskable"));
    expect(maskable.some((i) => i.sizes === "512x512")).toBe(true);
  });

  it("os PNG do manifest sao PNG de verdade, nao JPEG renomeado", () => {
    for (const icone of manifest.icons) {
      const dados = readFileSync(resolve(raiz, `public${icone.src}`));
      expect(dados.subarray(0, 8), `nao e PNG: ${icone.src}`).toEqual(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      );
    }
  });

  it("os icones tem a dimensao declarada no cabecalho PNG", () => {
    for (const icone of manifest.icons) {
      const dados = readFileSync(resolve(raiz, `public${icone.src}`));
      const largura = dados.readUInt32BE(16);
      const altura = dados.readUInt32BE(20);
      const [esperadoL, esperadoA] = icone.sizes.split("x").map(Number);
      expect(`${largura}x${altura}`, `dimensao errada: ${icone.src}`).toBe(
        `${esperadoL}x${esperadoA}`
      );
    }
  });

  it("o convite de instalacao esta montado no layout", () => {
    expect(ler("src/layouts/MainLayout.tsx")).toContain("<PWAInstallPrompt />");
  });

  it("nao registra service worker com cache-first (serviria HTML antigo)", () => {
    const fonte = ler("src/main.tsx") + ler("src/App.tsx") + ler("src/layouts/MainLayout.tsx");
    expect(fonte).not.toContain("sw-enhanced.js");
    expect(fonte).not.toContain("register('/sw.js')");
  });
});
