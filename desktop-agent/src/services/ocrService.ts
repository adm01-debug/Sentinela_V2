/**
 * OCR local do agente desktop (epico DLP F2, docs/ROADMAP_Q1_2026.md).
 *
 * O OCR que roda no servidor descobre o vazamento depois do upload. Este roda
 * na maquina do usuario, antes de a imagem sair, para o `dlpEngine` poder
 * apontar exatamente QUAIS palavras da imagem sao sensiveis.
 *
 * Tesseract nao e importado aqui de proposito: o motor entra por
 * `OcrEngine`, entao o modulo e testavel sem binario/wasm e a troca de motor
 * (Tesseract -> nativo -> cloud) nao mexe no resto do pipeline.
 *
 * Regra de honestidade, igual a `screenRedaction`: quando nao da para ler
 * nada, devolve `ok: false` com o motivo. Nunca inventa match.
 */

import type { RedactionRegion } from "./privacy/imagePrivacy";

/** Palavra reconhecida, em pixels da imagem original. */
export interface OcrWord {
  text: string;
  confidence: number;
  bbox: RedactionRegion;
}

export interface OcrResult {
  /** Texto corrido, na ordem de leitura. */
  text: string;
  words: OcrWord[];
  /** Latencia de parede da extracao, em ms. */
  durationMs: number;
  /** `true` quando o motor conseguiu ler a imagem. */
  ok: boolean;
  /** Motivo da falha quando `ok` e `false`. */
  error?: string;
}

export interface OcrEngine {
  /** Reconhece o buffer. Deve lancar em falha; quem chama trata. */
  recognize(buffer: Buffer, options: { lang: string }): Promise<{ text: string; words: OcrWord[] }>;
}

export interface OcrOptions {
  /** Idiomas do Tesseract, no formato dele (`por+eng`). */
  lang?: string;
  /** Teto de megapixels; acima disso a imagem e recusada. */
  maxImageMegapixels?: number;
  /** Medida da imagem para aplicar o teto, quando conhecida. */
  imageSize?: { width: number; height: number };
}

const DEFAULTS = {
  lang: "por+eng",
  maxImageMegapixels: 4,
} as const;

/**
 * Extrai texto de uma imagem.
 *
 * Nao lanca: falha vira `ok: false` + `error`, para o pipeline conseguir
 * marcar `dlp_unverified=true` e seguir com a captura em vez de derrubar o
 * agente inteiro por causa de um OCR ruim.
 */
export async function extractText(
  buffer: Buffer,
  engine: OcrEngine | null,
  options: OcrOptions = {}
): Promise<OcrResult> {
  const inicio = Date.now();
  const lang = options.lang ?? DEFAULTS.lang;
  const maxMp = options.maxImageMegapixels ?? DEFAULTS.maxImageMegapixels;

  const falha = (error: string): OcrResult => ({
    text: "",
    words: [],
    durationMs: Date.now() - inicio,
    ok: false,
    error,
  });

  if (!engine) return falha("motor de OCR nao configurado");
  if (!buffer || buffer.length === 0) return falha("buffer de imagem vazio");

  if (options.imageSize) {
    const { width, height } = options.imageSize;
    const mp = (width * height) / 1_000_000;
    // Imagem acima do teto trava a maquina do usuario; recusar e melhor que
    // congelar a captura.
    if (mp > maxMp) {
      return falha(`imagem com ${mp.toFixed(1)}MP excede OCR_MAX_IMAGE_MP=${maxMp}`);
    }
  }

  try {
    const saida = await engine.recognize(buffer, { lang });
    return {
      text: saida.text ?? "",
      words: saida.words ?? [],
      durationMs: Date.now() - inicio,
      ok: true,
    };
  } catch (err) {
    const motivo = err instanceof Error ? err.message : String(err);
    return falha(motivo);
  }
}

/**
 * Reduz as palavras para as regioes que o DLP classificou como sensiveis.
 *
 * `scan` recebe o texto de uma palavra e devolve se ela casa com alguma
 * policy. Agrupa por linha (mesma faixa vertical) para o blur nao sair
 * picado em cada palavra e continuar legivel o suficiente para o auditor.
 */
export function sensitiveRegions(
  words: OcrWord[],
  scan: (text: string) => { matched: boolean }
): RedactionRegion[] {
  const casadas = words.filter((w) => w.text.trim() && scan(w.text).matched);
  if (casadas.length === 0) return [];

  const linhas: OcrWord[][] = [];
  for (const palavra of casadas) {
    const alvo = linhas.find(
      (linha) => Math.abs(linha[0].bbox.y - palavra.bbox.y) <= Math.max(4, palavra.bbox.height / 2)
    );
    if (alvo) alvo.push(palavra);
    else linhas.push([palavra]);
  }

  return linhas.map((linha) => {
    const x1 = Math.min(...linha.map((w) => w.bbox.x));
    const y1 = Math.min(...linha.map((w) => w.bbox.y));
    const x2 = Math.max(...linha.map((w) => w.bbox.x + w.bbox.width));
    const y2 = Math.max(...linha.map((w) => w.bbox.y + w.bbox.height));
    return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
  });
}
