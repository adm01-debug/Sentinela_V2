/**
 * Motor Tesseract do OCR local (epico DLP F2).
 *
 * Fica fora do `ocrService` para o nucleo continuar testavel sem wasm. O pool
 * tem 2 workers porque o Tesseract e caro de inicializar e uma unica instancia
 * enfileirava as capturas; 2 cobre portugues e ingles em paralelo.
 *
 * `tesseract.js` e opcional: se o pacote nao estiver instalado, `createTesseractEngine`
 * devolve `null` e o agente segue com a redacao por titulo de janela, marcando
 * `dlp_unverified`. Nunca derruba o agente por falta do OCR.
 */

import log from "electron-log";
import type { OcrEngine, OcrWord } from "./ocrService";

interface TesseractWorker {
  recognize: (image: Buffer) => Promise<{
    data: {
      text?: string;
      words?: Array<{
        text: string;
        confidence: number;
        bbox: { x0: number; y0: number; x1: number; y1: number };
      }>;
    };
  }>;
  terminate: () => Promise<unknown>;
}

const POOL_SIZE = 2;

/**
 * Converte a saida do Tesseract (x0,y0,x1,y1) para o formato do `ocrService`
 * (x,y,width,height), que e o mesmo de `RedactionRegion`.
 */
export function toOcrWords(
  words: Array<{
    text: string;
    confidence: number;
    bbox: { x0: number; y0: number; x1: number; y1: number };
  }>
): OcrWord[] {
  return words.map((w) => ({
    text: w.text,
    confidence: w.confidence,
    bbox: {
      x: Math.round(w.bbox.x0),
      y: Math.round(w.bbox.y0),
      width: Math.round(w.bbox.x1 - w.bbox.x0),
      height: Math.round(w.bbox.y1 - w.bbox.y0),
    },
  }));
}

/**
 * Cria o motor com pool de workers. Devolve `null` quando o pacote nao esta
 * instalado, para o chamador decidir seguir sem OCR.
 */
export function createTesseractEngine(lang = "por+eng"): OcrEngine | null {
  let createWorker: ((l: string) => Promise<TesseractWorker>) | null = null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    createWorker = require("tesseract.js").createWorker;
  } catch {
    log.warn("tesseract.js nao instalado: OCR local desligado");
    return null;
  }
  if (!createWorker) return null;

  const workers: Promise<TesseractWorker>[] = [];
  let proximo = 0;

  const obter = (): Promise<TesseractWorker> => {
    const indice = proximo % POOL_SIZE;
    proximo += 1;
    if (!workers[indice]) {
      workers[indice] = createWorker!(lang).catch((err) => {
        // Worker quebrado sai do pool para a proxima captura tentar outro.
        workers[indice] = undefined as unknown as Promise<TesseractWorker>;
        throw err;
      });
    }
    return workers[indice];
  };

  return {
    recognize: async (buffer, _options) => {
      const worker = await obter();
      const saida = await worker.recognize(buffer);
      return {
        text: saida.data.text ?? "",
        words: toOcrWords(saida.data.words ?? []),
      };
    },
  };
}
