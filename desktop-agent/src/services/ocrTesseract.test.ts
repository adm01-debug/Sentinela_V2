import { describe, it, expect } from "vitest";
import { toOcrWords, createTesseractEngine } from "./ocrTesseract";

describe("toOcrWords", () => {
  it("converte x0/y0/x1/y1 do Tesseract para x/y/width/height", () => {
    const saida = toOcrWords([
      { text: "CPF", confidence: 92, bbox: { x0: 10, y0: 20, x1: 60, y1: 38 } },
    ]);
    expect(saida[0].bbox).toEqual({ x: 10, y: 20, width: 50, height: 18 });
    expect(saida[0].text).toBe("CPF");
    expect(saida[0].confidence).toBe(92);
  });

  it("arredonda coordenadas fracionarias", () => {
    const saida = toOcrWords([
      { text: "a", confidence: 80, bbox: { x0: 1.6, y0: 2.2, x1: 5.4, y1: 9.8 } },
    ]);
    expect(saida[0].bbox).toEqual({ x: 2, y: 2, width: 4, height: 8 });
  });

  it("devolve lista vazia para entrada vazia", () => {
    expect(toOcrWords([])).toEqual([]);
  });
});

describe("createTesseractEngine", () => {
  it("devolve null quando tesseract.js nao esta instalado", () => {
    expect(createTesseractEngine()).toBeNull();
  });
});
