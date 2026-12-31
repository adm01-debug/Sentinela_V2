import { describe, expect, it } from "vitest";
import {
  buildWatermarkLines,
  redactImage,
  watermarkImage,
  type ImageBufferData,
} from "../../desktop-agent/src/services/privacy/imagePrivacy";
import {
  findSensitiveScreenMatches,
  fullScreenRegion,
} from "../../desktop-agent/src/services/privacy/screenRedaction";

/** Imagem 40x30 cinza uniforme, RGBA. */
function imagem(width = 40, height = 30): ImageBufferData {
  const data = new Uint8Array(width * height * 4).fill(200);
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
  return { width, height, data };
}

function pixel(img: ImageBufferData, x: number, y: number): number[] {
  const idx = (y * img.width + x) * 4;
  return [img.data[idx], img.data[idx + 1], img.data[idx + 2]];
}

describe("redactImage", () => {
  it("pinta só a região pedida e devolve quantos retângulos aplicou", () => {
    const img = imagem();
    const aplicados = redactImage(img, [{ x: 10, y: 5, width: 8, height: 6 }], { padding: 0 });

    expect(aplicados).toBe(1);
    expect(pixel(img, 12, 7)).toEqual([0, 0, 0]);
    expect(pixel(img, 2, 2)).toEqual([200, 200, 200]);
    expect(pixel(img, 25, 20)).toEqual([200, 200, 200]);
  });

  it("recorta região que passa dos limites da imagem", () => {
    const img = imagem();
    const aplicados = redactImage(img, [{ x: 35, y: 25, width: 40, height: 40 }], { padding: 5 });

    expect(aplicados).toBe(1);
    expect(pixel(img, 39, 29)).toEqual([0, 0, 0]);
    expect(pixel(img, 20, 10)).toEqual([200, 200, 200]);
  });

  it("ignora região de tamanho zero: nada é pintado e nada vira 'redigido'", () => {
    const img = imagem();
    const aplicados = redactImage(img, [{ x: 0, y: 0, width: 0, height: 0 }]);

    expect(aplicados).toBe(0);
    expect(pixel(img, 0, 0)).toEqual([200, 200, 200]);
  });
});

describe("watermarkImage", () => {
  it("escurece a faixa do rodapé e deixa o conteúdo acima intacto", () => {
    const img = imagem();
    watermarkImage(img, { lines: ["ACME | fulano"], bandHeight: 8 });

    const [rodape] = pixel(img, 1, img.height - 1);
    expect(rodape).toBeLessThan(200);
    expect(pixel(img, 1, 1)).toEqual([200, 200, 200]);
  });

  it("sem linhas não altera nada", () => {
    const img = imagem();
    const antes = new Uint8Array(img.data);
    watermarkImage(img, { lines: [] });
    expect(img.data).toEqual(antes);
  });
});

describe("buildWatermarkLines", () => {
  it("monta origem, data UTC e identificador curto", () => {
    const linhas = buildWatermarkLines({
      companyName: "ACME",
      employeeName: "Fulano",
      hostname: "PC-01",
      capturedAt: new Date("2026-12-03T18:30:00.000Z"),
      watermarkId: "12345678-1234-1234-1234-123456789012",
    });

    expect(linhas).toEqual(["ACME | Fulano @ PC-01", "2026-12-03 18:30:00 UTC | #12345678"]);
  });

  it("não inventa origem quando a empresa é desconhecida", () => {
    const linhas = buildWatermarkLines({
      companyName: null,
      employeeName: null,
      hostname: null,
      capturedAt: new Date("2026-12-03T00:00:00.000Z"),
      watermarkId: "abcdefgh-1234-1234-1234-123456789012",
    });

    expect(linhas[0]).toBe("empresa nao identificada | desconhecido");
  });
});

describe("findSensitiveScreenMatches", () => {
  const scanSemMatch = () => ({ matched: false, matches: [] });

  it("sem PII na janela devolve lista vazia (imagem segue sem redação)", () => {
    const resultado = findSensitiveScreenMatches(
      { windowTitle: "Planilha de vendas" },
      scanSemMatch
    );
    expect(resultado).toEqual([]);
  });

  it("janela vazia nem consulta o engine", () => {
    let chamou = false;
    findSensitiveScreenMatches({ windowTitle: "", url: "" }, () => {
      chamou = true;
      return { matched: false, matches: [] };
    });
    expect(chamou).toBe(false);
  });

  it("deduplica classificadores e junta título com URL", () => {
    const textos: string[] = [];
    const resultado = findSensitiveScreenMatches(
      { windowTitle: "Clientes", url: "https://banco.example/extrato" },
      (texto) => {
        textos.push(texto);
        return {
          matched: true,
          matches: [{ classifier_code: "pii_cpf" }, { classifier_code: "pii_cpf" }],
        };
      }
    );

    expect(textos).toEqual(["Clientes https://banco.example/extrato"]);
    expect(resultado).toHaveLength(1);
    expect(resultado[0].classifierCode).toBe("pii_cpf");
  });
});

describe("fullScreenRegion", () => {
  it("reserva o rodapé da marca d'água", () => {
    expect(fullScreenRegion({ width: 100, height: 50 }, 10)).toEqual([
      { x: 0, y: 0, width: 100, height: 40 },
    ]);
  });

  it("tela sem altura sobrando não gera região", () => {
    expect(fullScreenRegion({ width: 100, height: 10 }, 10)).toEqual([]);
    expect(fullScreenRegion({ width: 0, height: 50 })).toEqual([]);
  });
});
