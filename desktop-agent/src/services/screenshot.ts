import { createHash, randomUUID } from "crypto";
import { hostname } from "os";
import log from "electron-log";
import screenshot from "screenshot-desktop";
import { CONFIG } from "../config";
import { DataSender } from "./dataSender";
import { dlpEngine } from "./dlp/dlpEngine";
import {
  buildWatermarkLines,
  redactImage,
  watermarkImage,
  ImageBufferData,
} from "./privacy/imagePrivacy";
import { findSensitiveScreenMatches, fullScreenRegion } from "./privacy/screenRedaction";
import { extractText, sensitiveRegions, type OcrEngine } from "./ocrService";

export class ScreenshotService {
  private dataSender: DataSender;
  private timer: NodeJS.Timeout | null = null;
  private blurSensitive = false;
  private companyName: string | null = null;
  private employeeName: string | null = null;
  private ocrEngine: OcrEngine | null = null;

  /**
   * Motor de OCR (epico DLP F2). Sem ele o agente continua funcionando: o
   * pipeline marca `dlp_unverified` e so a redacao por titulo de janela roda.
   */
  setOcrEngine(engine: OcrEngine | null): void {
    this.ocrEngine = engine;
  }

  constructor(dataSender: DataSender) {
    this.dataSender = dataSender;
  }

  /**
   * Politica de privacidade vinda do servidor
   * (`monitoring_settings.screen_capture.blur_sensitive`, sincronizada pelo
   * `PolicySync`). Sem isso o agente capturava a tela crua sempre.
   */
  setPrivacyPolicy(policy: {
    blurSensitive: boolean;
    companyName?: string | null;
    employeeName?: string | null;
  }): void {
    if (this.blurSensitive !== policy.blurSensitive) {
      log.info(`Screenshot privacy-first: ${policy.blurSensitive ? "ON" : "OFF"}`);
    }
    this.blurSensitive = policy.blurSensitive;
    this.companyName = policy.companyName ?? this.companyName;
    this.employeeName = policy.employeeName ?? this.employeeName;
  }

  start(): void {
    log.info("Screenshot service started");
    this.capture(); // Initial capture
    this.timer = setInterval(() => this.capture(), CONFIG.SCREENSHOT_INTERVAL_MS);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    log.info("Screenshot service stopped");
  }

  private async capture(): Promise<void> {
    try {
      const imgBuffer = (await screenshot({ format: "jpg" })) as Buffer;
      const capturedAt = new Date();

      // Get active window info
      let windowTitle = "";
      let activeApp = "";
      let url = "";
      try {
        const activeWin = await import("active-win");
        const win = await activeWin.default();
        if (win) {
          windowTitle = win.title || "";
          activeApp = win.owner?.name || "";
          url = "url" in win ? String(win.url || "") : "";
        }
      } catch {
        // active-win may fail on some systems
      }

      const watermarkId = randomUUID();
      const privacy = await this.applyPrivacy(imgBuffer, {
        windowTitle,
        url,
        watermarkId,
        capturedAt,
      });

      this.dataSender.send("screenshot", {
        image_base64: privacy.image.toString("base64"),
        window_title: windowTitle,
        active_app: activeApp,
        privacy_mode: privacy.privacyMode,
        redacted: privacy.redacted,
        redaction_classifiers: privacy.classifiers,
        redaction_regions: privacy.regions,
        dlp_unverified: privacy.dlpUnverified,
        ocr_ms: privacy.ocrMs,
        watermark_id: watermarkId,
        content_hash: privacy.contentHash,
      });

      log.debug("Screenshot captured successfully");
    } catch (error) {
      log.error("Screenshot capture failed:", error);
    }
  }

  /**
   * Redacao + marca d'agua antes do upload.
   *
   * Se a politica esta ligada e a transformacao falha, a captura NAO e
   * enviada: mandar a tela crua e exatamente o que a politica existe para
   * impedir. O erro fica no log local.
   */
  private async applyPrivacy(
    imgBuffer: Buffer,
    ctx: { windowTitle: string; url: string; watermarkId: string; capturedAt: Date }
  ): Promise<{
    image: Buffer;
    privacyMode: "off" | "blur";
    redacted: boolean;
    classifiers: string[];
    regions: number;
    contentHash: string;
    /** `true` quando o OCR nao rodou ou falhou: a imagem nao foi verificada. */
    dlpUnverified: boolean;
    /** Latencia do OCR em ms, `null` quando nao rodou. */
    ocrMs: number | null;
  }> {
    const privacyMode = this.blurSensitive ? "blur" : "off";
    const marcaId = ctx.watermarkId;

    // Sem `jpeg-js` instalado nao ha como tocar na imagem. Nesse caso a
    // politica continua valendo: a captura nao sobe.
    const jpeg = this.loadJpeg();

    if (!jpeg) {
      if (privacyMode === "blur") {
        throw new Error("jpeg-js indisponivel: captura bloqueada pela politica privacy-first");
      }
      return {
        image: imgBuffer,
        privacyMode,
        redacted: false,
        classifiers: [],
        regions: 0,
        contentHash: hashBuffer(imgBuffer),
        dlpUnverified: true,
        ocrMs: null,
      };
    }

    const imagem = jpeg.decode(imgBuffer) as ImageBufferData;

    let classifiers: string[] = [];
    let regions = 0;

    // Epico DLP F2: le o texto da imagem na maquina do usuario. Sem OCR so
    // da para julgar o titulo da janela, o que deixa passar dado sensivel
    // dentro de uma janela de titulo inocente.
    let ocr: Awaited<ReturnType<typeof extractText>> | null = null;
    if (privacyMode === "blur" && this.ocrEngine) {
      ocr = await extractText(
        Buffer.from(jpeg.encode(imagem, CONFIG.SCREENSHOT_QUALITY).data),
        this.ocrEngine,
        {
          maxImageMegapixels: CONFIG.OCR_MAX_IMAGE_MP,
          imageSize: { width: imagem.width, height: imagem.height },
        }
      );
      if (!ocr.ok) log.warn(`OCR indisponivel nesta captura: ${ocr.error}`);
    }

    if (privacyMode === "blur") {
      const sensivel = findSensitiveScreenMatches(
        { windowTitle: ctx.windowTitle, url: ctx.url },
        (texto, escopo) => dlpEngine.scan(texto, escopo)
      );

      // Regioes sensiveis apontadas pelo OCR (bbox por linha casada).
      const regioesOcr = ocr?.ok
        ? sensitiveRegions(ocr.words, (texto) => dlpEngine.scan(texto, "screenshot"))
        : [];

      if (regioesOcr.length > 0) {
        classifiers = Array.from(
          new Set(
            ocr!.words
              .filter((w) =>
                regioesOcr.some(
                  (r) =>
                    w.bbox.x >= r.x - 1 &&
                    w.bbox.y >= r.y - 1 &&
                    w.bbox.x + w.bbox.width <= r.x + r.width + 1 &&
                    w.bbox.y + w.bbox.height <= r.y + r.height + 1
                )
              )
              .flatMap((w) =>
                dlpEngine.scan(w.text, "screenshot").matches.map((m) => m.classifier_code)
              )
          )
        );
        regions = redactImage(imagem, regioesOcr);
        this.reportScreenshotIncident(classifiers, ctx);
      } else if (sensivel.length > 0) {
        classifiers = sensivel.map((m) => m.classifierCode);
        const band = Math.min(28, Math.max(12, Math.floor(imagem.height / 4)));
        regions = redactImage(
          imagem,
          fullScreenRegion({ width: imagem.width, height: imagem.height }, band)
        );

        this.reportScreenshotIncident(classifiers, ctx);
      }
    }

    watermarkImage(imagem, {
      lines: buildWatermarkLines({
        companyName: this.companyName,
        employeeName: this.employeeName,
        hostname: hostname(),
        capturedAt: ctx.capturedAt,
        watermarkId: marcaId,
      }),
    });

    const final = Buffer.from(jpeg.encode(imagem, CONFIG.SCREENSHOT_QUALITY).data);

    return {
      image: final,
      privacyMode,
      redacted: regions > 0,
      classifiers,
      regions,
      contentHash: hashBuffer(final),
      dlpUnverified: ocr?.ok !== true,
      ocrMs: ocr ? ocr.durationMs : null,
    };
  }

  private loadJpeg(): {
    decode: (data: Uint8Array) => ImageBufferData;
    encode: (image: ImageBufferData, quality: number) => { data: Uint8Array };
  } | null {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      return require("jpeg-js");
    } catch (err) {
      log.error("jpeg-js indisponivel para redacao de captura", err);
      return null;
    }
  }

  /** Evento de DLP para o painel: a janela tinha dado sensivel. */
  private reportScreenshotIncident(classifiers: string[], ctx: { windowTitle: string }): void {
    this.dataSender.send("dlp_incident", {
      source_type: "screenshot",
      action_taken: "redact",
      severity: "high",
      classifiers,
      match_count: classifiers.length,
      match_summary: classifiers.map((c) => `${c}:1`).join(", "),
      window_title: ctx.windowTitle,
      metadata: { applied_by: "agent_screenshot_privacy" },
    });
  }
}

function hashBuffer(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}
