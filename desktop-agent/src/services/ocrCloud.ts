/**
 * OCR em nuvem como segunda tentativa (US-F3-03, docs/ROADMAP_Q1_2026.md).
 *
 * O OCR local (`ocrService` + `ocrTesseract`) roda na maquina do usuario, nao
 * custa nada e nao manda pixel para fora. Mas ele tem dois buracos honestos:
 *
 *  - `tesseract.js` nao instalado / wasm indisponivel -> motor `null`;
 *  - imagem acima de `OCR_MAX_IMAGE_MP` -> recusada de proposito, para nao
 *    travar a maquina.
 *
 * Nos dois casos a captura subia marcada `dlp_unverified`, ou seja: o DLP
 * ficava cego justamente nas capturas mais densas. Este modulo manda a imagem
 * para a edge function `ocr-screenshot` (Gemini Vision) nesses dois casos e
 * tambem quando o resultado local sai sem confianca suficiente.
 *
 * Regra de honestidade igual ao resto do pipeline: falha aqui NAO derruba a
 * captura. Devolve `ok: false` com o motivo e o chamador mantem
 * `dlp_unverified=true`. Nunca inventa texto.
 */

export interface CloudOcrWord {
  text: string;
  confidence: number;
  bbox: { x: number; y: number; width: number; height: number };
}

export interface CloudOcrResult {
  ok: boolean;
  text: string;
  /** 0..1, como a edge function devolve. */
  confidence: number;
  /** Latencia de parede da chamada, em ms. */
  durationMs: number;
  error?: string;
}

export interface CloudOcrOptions {
  apiUrl: string;
  agentKey: string;
  timeoutMs?: number;
  /** Injecao para teste; default `fetch` global. */
  fetchImpl?: typeof fetch;
}

const DEFAULTS = {
  timeoutMs: 20_000,
} as const;

interface EdgeOcrResponse {
  success?: boolean;
  text?: string;
  confidence?: number;
  error?: string;
}

/**
 * Motivo pelo qual vale gastar uma chamada de nuvem.
 *
 * Mantido explicito (em vez de um booleano solto) para o log e o incidente
 * dizerem POR QUE o local foi descartado — `confidence` baixa e imagem grande
 * sao problemas diferentes para o admin resolver.
 */
export type CloudFallbackReason = "sem_motor_local" | "imagem_grande" | "confianca_baixa";

export interface CloudFallbackDecision {
  usar: boolean;
  reason?: CloudFallbackReason;
}

export function decidirFallbackNuvem(input: {
  ocrEnabled: boolean;
  temMotorLocal: boolean;
  megapixels: number;
  maxMegapixels: number;
  /** `null` quando o local nem chegou a rodar. */
  confiancaLocal: number | null;
  minMegapixelsCloud: number;
  minConfidenceLocal: number;
}): CloudFallbackDecision {
  if (!input.ocrEnabled) return { usar: false };
  if (input.megapixels >= input.minMegapixelsCloud) {
    return { usar: true, reason: "imagem_grande" };
  }
  if (input.megapixels > input.maxMegapixels) {
    return { usar: true, reason: "imagem_grande" };
  }
  if (!input.temMotorLocal) return { usar: true, reason: "sem_motor_local" };
  if (
    input.confiancaLocal !== null &&
    input.confiancaLocal < input.minConfidenceLocal
  ) {
    return { usar: true, reason: "confianca_baixa" };
  }
  return { usar: false };
}

/**
 * Chama a edge function `ocr-screenshot` e devolve o texto reconhecido.
 *
 * Nao lanca: qualquer falha vira `ok: false` + `error`. O timeout existe
 * porque essa chamada acontece no meio da captura — um servidor pendurado
 * nao pode segurar o pipeline de screenshot para sempre.
 */
export async function extractTextCloud(
  image: Buffer,
  options: CloudOcrOptions
): Promise<CloudOcrResult> {
  const inicio = Date.now();
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULTS.timeoutMs;

  if (!image || image.length === 0) {
    return { ok: false, text: "", confidence: 0, durationMs: 0, error: "imagem vazia" };
  }
  if (!options.apiUrl || !options.agentKey) {
    return {
      ok: false,
      text: "",
      confidence: 0,
      durationMs: 0,
      error: "API_URL ou agent key ausente",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`${options.apiUrl}/ocr-screenshot`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-agent-key": options.agentKey,
      },
      body: JSON.stringify({ image_base64: image.toString("base64"), language: "por" }),
      signal: controller.signal,
    });

    const duracao = () => Date.now() - inicio;
    const corpo = (await response.json().catch(() => ({}))) as EdgeOcrResponse;

    if (!response.ok || corpo.success === false) {
      return {
        ok: false,
        text: "",
        confidence: 0,
        durationMs: duracao(),
        error: corpo.error ?? `HTTP ${response.status}`,
      };
    }

    const texto = typeof corpo.text === "string" ? corpo.text : "";
    // A edge devolve o placeholder dela para imagem sem texto; para o pipeline
    // isso e "leu e nao achou nada", nao falha.
    if (!texto || texto === "[NO TEXT DETECTED]") {
      return { ok: true, text: "", confidence: 1, durationMs: duracao() };
    }

    const confianca = typeof corpo.confidence === "number" ? corpo.confidence : 0.9;
    return { ok: true, text: texto, confidence: confianca, durationMs: duracao() };
  } catch (error) {
    const motivo =
      error instanceof Error
        ? error.name === "AbortError"
          ? `timeout apos ${timeoutMs}ms`
          : error.message
        : "erro desconhecido";
    return { ok: false, text: "", confidence: 0, durationMs: Date.now() - inicio, error: motivo };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Quebra o texto corrido em "palavras" sem bbox.
 *
 * O Gemini devolve so o texto; sem coordenadas nao da para redigir retangulo
 * nenhum. O consumidor usa isso para rodar o `dlpEngine` sobre o conteudo e
 * registrar o incidente, ciente de que a redacao por bbox fica para o
 * servidor. Inventar bbox seria pior: pintar o lugar errado da imagem.
 */
export function palavrasSemBbox(texto: string): CloudOcrWord[] {
  const vistos = new Set<string>();
  const saida: CloudOcrWord[] = [];
  for (const bruta of texto.split(/\s+/)) {
    const limpa = bruta.trim();
    if (!limpa || vistos.has(limpa)) continue;
    vistos.add(limpa);
    saida.push({ text: limpa, confidence: 0.9, bbox: { x: 0, y: 0, width: 0, height: 0 } });
  }
  return saida;
}
