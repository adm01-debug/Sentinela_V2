import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { resolveDisplayUrls } from "@/hooks/useScreenshots";

/**
 * `capture_url` guarda duas coisas diferentes em produção: linha antiga tem
 * URL completa, e a linha que o `agent-collector` grava (a maioria hoje) tem
 * CAMINHO no bucket privado. `ScreenCapturesCard.tsx` e
 * `ViolationTimelineDialog.tsx` desenhavam `<img src={capture_url}>` com o
 * valor bruto — toda captura do agente aparecia quebrada (ou caía no
 * `onError` para um placeholder, no caso do primeiro). `resolveDisplayUrls` é
 * a função que os dois agora chamam antes de guardar o estado.
 */

const createSignedUrls = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    storage: {
      from: () => ({ createSignedUrls: (...args: unknown[]) => createSignedUrls(...args) }),
    },
  },
}));

beforeEach(() => {
  createSignedUrls.mockReset();
});

describe("resolveDisplayUrls", () => {
  it("URL absoluta passa direto, sem chamar o storage", async () => {
    const mapa = await resolveDisplayUrls(["https://exemplo.test/x.jpg"]);
    expect(mapa.get("https://exemplo.test/x.jpg")).toBe("https://exemplo.test/x.jpg");
    expect(createSignedUrls).not.toHaveBeenCalled();
  });

  it("caminho de bucket ganha URL assinada, em UMA chamada para N caminhos", async () => {
    createSignedUrls.mockResolvedValue({
      data: [
        { path: "maria/chave/1.jpg", signedUrl: "https://signed/1" },
        { path: "joao/chave/2.jpg", signedUrl: "https://signed/2" },
      ],
    });

    const mapa = await resolveDisplayUrls(["maria/chave/1.jpg", "joao/chave/2.jpg"]);

    expect(createSignedUrls).toHaveBeenCalledTimes(1);
    expect(mapa.get("maria/chave/1.jpg")).toBe("https://signed/1");
    expect(mapa.get("joao/chave/2.jpg")).toBe("https://signed/2");
  });

  it("mistura absoluta e caminho na mesma lista, cada uma resolvida do jeito certo", async () => {
    createSignedUrls.mockResolvedValue({
      data: [{ path: "maria/chave/1.jpg", signedUrl: "https://signed/1" }],
    });

    const mapa = await resolveDisplayUrls(["https://exemplo.test/x.jpg", "maria/chave/1.jpg"]);

    expect(mapa.get("https://exemplo.test/x.jpg")).toBe("https://exemplo.test/x.jpg");
    expect(mapa.get("maria/chave/1.jpg")).toBe("https://signed/1");
  });

  it("caminho repetido vira uma única entrada pedida ao storage", async () => {
    createSignedUrls.mockResolvedValue({
      data: [{ path: "x/1.jpg", signedUrl: "https://signed/1" }],
    });

    await resolveDisplayUrls(["x/1.jpg", "x/1.jpg", "x/1.jpg"]);

    expect(createSignedUrls).toHaveBeenCalledWith(["x/1.jpg"], expect.anything());
  });

  it("nulo, vazio e espaço em branco não entram no lote, e não aparecem no mapa", async () => {
    const mapa = await resolveDisplayUrls([null, undefined, "", "   "]);
    expect(createSignedUrls).not.toHaveBeenCalled();
    expect(mapa.size).toBe(0);
  });

  it("caminho que o storage não devolveu fica fora do mapa (chamador decide o fallback)", async () => {
    createSignedUrls.mockResolvedValue({ data: [] });
    const mapa = await resolveDisplayUrls(["sem/assinatura.jpg"]);
    expect(mapa.has("sem/assinatura.jpg")).toBe(false);
  });
});

const RAIZ = path.resolve(__dirname, "..");
const fonte = (rel: string) => readFileSync(path.join(RAIZ, rel), "utf8");

describe("os outros dois lugares que desenham capture_url usam o resolvedor", () => {
  it("ScreenCapturesCard não lê mais capture_url bruto para o <img>", () => {
    const src = fonte("components/ScreenCapturesCard.tsx");
    expect(src).toMatch(/resolveDisplayUrls \} from ['"]@\/hooks\/useScreenshots['"]/);
    expect(src).toContain("resolveDisplayUrls(linhas.map");
  });

  it("ViolationTimelineDialog não lê mais capture_url bruto para o <img>", () => {
    const src = fonte("components/violations/ViolationTimelineDialog.tsx");
    expect(src).toMatch(/resolveDisplayUrls \} from ['"]@\/hooks\/useScreenshots['"]/);
    expect(src).toContain("resolveDisplayUrls(capturas.map");
  });
});
