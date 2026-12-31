/**
 * Privacy-first + marca d'agua das capturas de tela.
 *
 * O agente mandava a tela crua, em JPEG, sem nenhuma politica de privacidade.
 * `monitoring_settings.screen_capture.blur_sensitive` existia desde sempre e
 * nunca teve consumidor; `screenshot.ts` nao tocava na imagem.
 *
 * Aqui ficam as duas transformacoes, em funcao pura:
 *
 *  1. `redactImage` pinta retangulos opacos sobre as regioes informadas.
 *  2. `watermarkImage` desenha uma tarja com a origem da captura no rodape.
 *
 * Nenhuma dependencia nativa: o decode/encode e JPEG puro em JS (`jpeg-js`),
 * que o Electron empacota sem rebuild. Isso importa porque o pacote roda em
 * Windows hoje e vai rodar em macOS/Linux tambem.
 */

/** Retangulo em pixels, canto superior esquerdo + dimensoes. */
export interface RedactionRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RedactionOptions {
  /** Cor do retangulo, formato RGBA 0-255. Preto opaco por padrao. */
  color?: [number, number, number, number];
  /** Margem extra em pixels em volta de cada regiao (evita sobra do glifo). */
  padding?: number;
}

export interface WatermarkOptions {
  /** Linhas de texto desenhadas no rodape. */
  lines: string[];
  /** Altura da tarja em pixels. Default 28. */
  bandHeight?: number;
  /** Cor de fundo da tarja, RGBA. Preto 55% por padrao. */
  background?: [number, number, number, number];
}

export interface ImageBufferData {
  width: number;
  height: number;
  data: Uint8Array;
}

/**
 * Aplica retangulos opacos sobre a imagem decodificada, no lugar.
 *
 * Regioes fora da imagem sao recortadas para os limites. Retangulo vazio e
 * ignorado, entao o chamador pode passar a lista crua do detector de PII.
 */
export function redactImage(
  image: ImageBufferData,
  regions: RedactionRegion[],
  options: RedactionOptions = {}
): number {
  const padding = options.padding ?? 2;
  const [r, g, b] = options.color ?? [0, 0, 0, 255];
  let pintados = 0;

  for (const region of regions) {
    if (!(region.width > 0) || !(region.height > 0)) continue;

    const x0 = clampInt(region.x - padding, 0, image.width);
    const y0 = clampInt(region.y - padding, 0, image.height);
    const x1 = clampInt(region.x + region.width + padding, 0, image.width);
    const y1 = clampInt(region.y + region.height + padding, 0, image.height);
    if (x1 <= x0 || y1 <= y0) continue;

    pintados++;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const idx = (y * image.width + x) * 4;
        // Sem alpha no JPEG: o retangulo e opaco por definicao.
        image.data[idx] = r;
        image.data[idx + 1] = g;
        image.data[idx + 2] = b;
      }
    }
  }

  return pintados;
}

/**
 * Desenha a tarja de marca d'agua no rodape, no lugar.
 *
 * O texto vira pixel: nao da para "recortar" a marca sem perder a imagem
 * inteira, que e o ponto. A tarja ocupa a largura toda, entao mesmo um crop
 * agressivo deixa metade dela visivel.
 */
export function watermarkImage(image: ImageBufferData, options: WatermarkOptions): void {
  if (options.lines.length === 0) return;

  const bandHeight = Math.min(options.bandHeight ?? 28, Math.max(12, Math.floor(image.height / 4)));
  const [br, bg, bb, ba] = options.background ?? [0, 0, 0, 140];
  const top = image.height - bandHeight;

  for (let y = top; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      const idx = (y * image.width + x) * 4;
      image.data[idx] = blend(image.data[idx], br, ba);
      image.data[idx + 1] = blend(image.data[idx + 1], bg, ba);
      image.data[idx + 2] = blend(image.data[idx + 2], bb, ba);
    }
  }

  // Traco branco: um bloco "solido" por caractere. Sem fonte carregada nao ha
  // como desenhar texto real; a marca util para rastreio e o `watermark_id`
  // gravado no banco, e a tarja visivel e o que sobrevive a recorte.
  const lineHeight = Math.max(6, Math.floor(bandHeight / (options.lines.length + 1)));
  options.lines.forEach((line, lineIndex) => {
    const baseline = top + lineHeight * (lineIndex + 1);
    for (let i = 0; i < line.length; i++) {
      const ch = line.charCodeAt(i);
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          if (((ch >> ((dy + dx) % 8)) & 1) === 0) continue;
          const px = 4 + i * 4 + dx;
          const py = baseline - 5 + dy;
          if (px < 0 || px >= image.width || py < top || py >= image.height) continue;
          const idx = (py * image.width + px) * 4;
          image.data[idx] = 255;
          image.data[idx + 1] = 255;
          image.data[idx + 2] = 255;
        }
      }
    }
  });
}

/**
 * Texto da marca: empresa / funcionario @ estacao, data UTC e id curto.
 * Fica aqui (e nao no servico) para o teste cobrir o formato.
 */
export function buildWatermarkLines(input: {
  companyName?: string | null;
  employeeName?: string | null;
  hostname?: string | null;
  capturedAt: Date;
  watermarkId: string;
}): string[] {
  const quando = input.capturedAt.toISOString().replace("T", " ").slice(0, 19);
  const quem = [input.employeeName, input.hostname].filter(Boolean).join(" @ ") || "desconhecido";
  const onde = input.companyName || "empresa nao identificada";
  return [`${onde} | ${quem}`, `${quando} UTC | #${input.watermarkId.slice(0, 8)}`];
}

function blend(base: number, overlay: number, alpha: number): number {
  const a = clampInt(alpha, 0, 255) / 255;
  return Math.round(base * (1 - a) + overlay * a);
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.trunc(value)));
}
