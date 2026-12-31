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

  it("registra um unico service worker, sem servir HTML antigo", () => {
    const fonte = ler("src/main.tsx") + ler("src/App.tsx") + ler("src/layouts/MainLayout.tsx");
    const servico = ler("src/lib/serviceWorker.ts");

    // `sw.js` era cache-first de documento: servia HTML antigo e quebrava o app.
    expect(fonte).not.toContain("register('/sw.js')");
    expect(servico).toContain('APP_SERVICE_WORKER = "/sw-enhanced.js"');
    expect(fonte).toContain("registerAppServiceWorker");
    expect(ler("src/hooks/usePWAPushNotifications.ts")).toContain("APP_SERVICE_WORKER");

    const sw = ler("public/sw-enhanced.js");
    // Navegacao/documento: rede primeiro, cache so como fallback offline.
    expect(sw).toContain("fetch(request).catch(");
    // Nada de cache para requisicao autenticada (Cache Storage e por navegador,
    // nao por usuario).
    expect(sw).toMatch(/\/rest\//);
    expect(sw).toMatch(/\/functions\//);
    expect(sw).not.toContain("API_CACHE");
    // Atualizacao de versao passa pelo aviso, nao por troca silenciosa.
    expect(sw).toContain("SKIP_WAITING");
    expect(ler("src/layouts/MainLayout.tsx")).toContain("<ServiceWorkerUpdateNotice />");
  });

  it("nao sobrou um segundo service worker no mesmo escopo", () => {
    expect(existsSync(resolve(raiz, "public/push-sw.js"))).toBe(false);
    expect(existsSync(resolve(raiz, "public/sw-enhanced.js"))).toBe(true);
  });

  it("o sw.js antigo virou trampolim de saida, nao cache de pagina", () => {
    // Quem tem o `sw.js` antigo registrado recebe HTML cacheado, e esse HTML
    // nao registra o worker novo: sem esta saida, a versao velha fica eterna
    // no navegador e o `/rest/` continua servido do cache entre contas.
    const antigo = ler("public/sw.js");
    expect(antigo).not.toContain('addEventListener("fetch"');
    expect(antigo).not.toContain("respondWith");
    expect(antigo).not.toContain("sentinela-v1");
    expect(antigo).toContain("registration.unregister()");
    expect(antigo).toContain("caches.delete");
  });
});
