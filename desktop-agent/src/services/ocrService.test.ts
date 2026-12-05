import { describe, it, expect } from "vitest";
import { extractText, sensitiveRegions, type OcrEngine, type OcrWord } from "./ocrService";

const engineOk = (words: OcrWord[] = []): OcrEngine => ({
  recognize: async () => ({ text: words.map((w) => w.text).join(" "), words }),
});

const word = (text: string, x: number, y: number, w = 40, h = 16): OcrWord => ({
  text,
  confidence: 90,
  bbox: { x, y, width: w, height: h },
});

describe("extractText", () => {
  it("devolve texto e palavras quando o motor funciona", async () => {
    const saida = await extractText(Buffer.from("img"), engineOk([word("CPF", 10, 20)]));
    expect(saida.ok).toBe(true);
    expect(saida.text).toBe("CPF");
    expect(saida.words).toHaveLength(1);
    expect(saida.durationMs).toBeGreaterThanOrEqual(0);
  });

  it("falha sem motor em vez de fingir sucesso", async () => {
    const saida = await extractText(Buffer.from("img"), null);
    expect(saida.ok).toBe(false);
    expect(saida.error).toMatch(/nao configurado/);
    expect(saida.text).toBe("");
  });

  it("falha com buffer vazio", async () => {
    const saida = await extractText(Buffer.alloc(0), engineOk());
    expect(saida.ok).toBe(false);
    expect(saida.error).toMatch(/vazio/);
  });

  it("captura o erro do motor sem propagar excecao", async () => {
    const engine: OcrEngine = {
      recognize: async () => {
        throw new Error("wasm out of memory");
      },
    };
    const saida = await extractText(Buffer.from("img"), engine);
    expect(saida.ok).toBe(false);
    expect(saida.error).toBe("wasm out of memory");
  });

  it("recusa imagem acima de OCR_MAX_IMAGE_MP", async () => {
    const saida = await extractText(Buffer.from("img"), engineOk(), {
      maxImageMegapixels: 4,
      imageSize: { width: 5000, height: 4000 },
    });
    expect(saida.ok).toBe(false);
    expect(saida.error).toMatch(/20\.0MP/);
  });

  it("aceita imagem dentro do teto", async () => {
    const saida = await extractText(Buffer.from("img"), engineOk(), {
      maxImageMegapixels: 4,
      imageSize: { width: 1920, height: 1080 },
    });
    expect(saida.ok).toBe(true);
  });

  it("usa por+eng como idioma padrao", async () => {
    let recebido = "";
    const engine: OcrEngine = {
      recognize: async (_b, opts) => {
        recebido = opts.lang;
        return { text: "", words: [] };
      },
    };
    await extractText(Buffer.from("img"), engine);
    expect(recebido).toBe("por+eng");
  });
});

describe("sensitiveRegions", () => {
  const scanCpfs = (text: string) => ({ matched: /\d{3}\.\d{3}\.\d{3}-\d{2}/.test(text) });

  it("devolve vazio quando nada casa", () => {
    const regioes = sensitiveRegions([word("relatorio", 0, 0)], scanCpfs);
    expect(regioes).toEqual([]);
  });

  it("recorta a bbox da palavra sensivel", () => {
    const regioes = sensitiveRegions([word("123.456.789-00", 100, 50, 120, 18)], scanCpfs);
    expect(regioes).toHaveLength(1);
    expect(regioes[0]).toEqual({ x: 100, y: 50, width: 120, height: 18 });
  });

  it("agrupa palavras sensiveis da mesma linha num unico retangulo", () => {
    const regioes = sensitiveRegions(
      [word("111.111.111-11", 10, 20, 100, 16), word("222.222.222-22", 130, 21, 100, 16)],
      scanCpfs
    );
    expect(regioes).toHaveLength(1);
    expect(regioes[0].x).toBe(10);
    expect(regioes[0].width).toBe(220);
  });

  it("separa linhas diferentes em retangulos diferentes", () => {
    const regioes = sensitiveRegions(
      [word("111.111.111-11", 10, 20, 100, 16), word("222.222.222-22", 10, 200, 100, 16)],
      scanCpfs
    );
    expect(regioes).toHaveLength(2);
  });

  it("ignora palavra em branco", () => {
    const regioes = sensitiveRegions([word("   ", 0, 0)], () => ({ matched: true }));
    expect(regioes).toEqual([]);
  });
});
