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
import { detectDisplayServer } from "./displayServer";
import { decidirFallbackNuvem, extractTextCloud } from "./ocrCloud";
import { capturarPeloPortal } from "./portalScreenshot";
import { decidirGatePorResposta, type AceiteGate, type DecisaoGate } from "./consentGate";

export class ScreenshotService {
  private dataSender: DataSender;
  private timer: NodeJS.Timeout | null = null;
  private blurSensitive = false;
  private captureIntervalMs = CONFIG.SCREENSHOT_INTERVAL_MS;
  private consentAgentKey: string | null = null;
  // E112: ultima decisao do servidor sobre o aceite de captura. null = ainda
  // nao perguntou; falha de rede/consulta zera para NAO capturar ate confirmar.
  private decisaoAceite: DecisaoGate | null = null;
  private habilitada = true;
  private companyName: string | null = null;
  private employeeName: string | null = null;
  private ocrEngine: OcrEngine | null = null;
  private agentKey: string | null = null;

  /**
   * Motor de OCR (epico DLP F2). Sem ele o agente continua funcionando: o
   * pipeline marca `dlp_unverified` e so a redacao por titulo de janela roda.
   */
  setOcrEngine(engine: OcrEngine | null): void {
    this.ocrEngine = engine;
  }

  /**
   * Chave do agente para o OCR em nuvem (US-F3-03). Sem ela o fallback fica
   * desligado e a captura segue como antes.
   */
  setAgentKey(key: string): void {
    this.agentKey = key;
    this.consentAgentKey = key;
  }

  /** E112: pergunta ao servidor se ha politica publicada e aceite vigente. */
  private async confirmarAceite(): Promise<AceiteGate | null> {
    if (!this.consentAgentKey) return null;
    try {
      const resp = await fetch(`${CONFIG.API_URL}/agent-collector`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-agent-key": this.consentAgentKey },
        body: JSON.stringify({ data_type: "consent_check", data: {} }),
      });
      let corpo: unknown = null;
      try {
        corpo = await resp.json();
      } catch {
        corpo = null;
      }
      const decisao = decidirGatePorResposta(resp.status, corpo);
      this.decisaoAceite = decisao;
      return decisao.permite ? decisao.aceite : null;
    } catch (e) {
      this.decisaoAceite = { permite: false, motivo: "falha_consulta" };
      log.warn("Aceite de captura nao confirmado:", e instanceof Error ? e.message : e);
      return null;
    }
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
    enabled?: boolean;
    blurSensitive: boolean;
    intervalMinutes?: number | null;
    companyName?: string | null;
    employeeName?: string | null;
  }): void {
    if (this.blurSensitive !== policy.blurSensitive) {
      log.info(`Screenshot privacy-first: ${policy.blurSensitive ? "ON" : "OFF"}`);
    }
    this.blurSensitive = policy.blurSensitive;
    this.companyName = policy.companyName ?? this.companyName;
    this.employeeName = policy.employeeName ?? this.employeeName;
    this.aplicarIntervalo(policy.intervalMinutes);
    // `enabled` ausente (agente/servidor antigo) mantem o que ja estava: nao
    // pode desligar a captura por falta de informacao.
    if (typeof policy.enabled === "boolean") this.aplicarHabilitada(policy.enabled);
  }

  /**
   * Liga/desliga a captura sem reiniciar o agente.
   *
   * O interruptor de `/admin/screen-capture-privacy` so existia no banco: a
   * edge nem mandava o campo e o servico continuava capturando.
   */
  private aplicarHabilitada(habilitada: boolean): void {
    if (habilitada === this.habilitada) return;
    this.habilitada = habilitada;
    if (habilitada) {
      log.info("Screenshot captures resumed by server policy");
      this.start();
    } else {
      log.info("Screenshot captures paused by server policy");
      this.stop();
    }
  }

  /**
   * `interval_minutes` cadastrado em `/admin/screen-capture-privacy`. Sem isso
   * o admin salvava o intervalo e o agente continuava no valor do build.
   */
  private aplicarIntervalo(intervalMinutes: number | null | undefined): void {
    if (typeof intervalMinutes !== "number" || !Number.isFinite(intervalMinutes)) return;
    // Piso de 1 min (captura em rajada derruba o `agent-collector`) e teto de
    // 24 h (valor absurdo nunca desliga a coleta de evidência por engano).
    const minutos = Math.min(1440, Math.max(1, Math.round(intervalMinutes)));
    const alvo = minutos * 60 * 1000;
    if (alvo === this.captureIntervalMs) return;
    this.captureIntervalMs = alvo;
    log.info(`Screenshot interval: ${minutos} min`);
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = setInterval(() => this.capture(), this.captureIntervalMs);
    }
  }

  /**
   * Intervalo vindo do handshake de autenticacao (`validate-agent-key` ->
   * `config.screenshotInterval`, em segundos). O `policySync` so chega depois,
   * entao sem isso o agente usava o valor do build na primeira captura.
   * `0` significa captura desligada pela politica.
   */
  setCaptureIntervalSeconds(segundos: number | null | undefined): void {
    if (typeof segundos !== "number" || !Number.isFinite(segundos)) return;
    if (segundos <= 0) {
      this.habilitada = false;
      return;
    }
    this.aplicarIntervalo(segundos / 60);
  }

  start(): void {
    if (!this.habilitada) {
      log.info("Screenshot service started but captures are disabled by policy");
      return;
    }
    log.info("Screenshot service started");
    this.capture(); // Initial capture
    this.timer = setInterval(() => this.capture(), this.captureIntervalMs);
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    log.info("Screenshot service stopped");
  }

  /**
   * Captura o frame. Em Wayland o framebuffer nao e acessivel ao processo:
   * `screenshot-desktop` so entende X11 e devolveria tela preta sem erro
   * (US-LIN-02), por isso a captura passa pelo xdg-desktop-portal.
   */
  private async capturarTela(): Promise<Buffer> {
    const display = detectDisplayServer(process.platform, process.env);
    if (display === "wayland") {
      const { execFile } = await import("child_process");
      const resultado = await capturarPeloPortal(
        display,
        (args) =>
          new Promise((resolve, reject) => {
            execFile(args[0], args.slice(1), { timeout: 60_000 }, (err, stdout, stderr) => {
              if (err) reject(err);
              else resolve({ stdout: String(stdout), stderr: String(stderr) });
            });
          })
      );
      if (!resultado.ok) {
        throw new Error(`captura Wayland falhou: ${resultado.motivo}`);
      }
      const { readFile, unlink } = await import("fs/promises");
      try {
        return await readFile(resultado.uri);
      } finally {
        // O portal grava num arquivo temporario; sem apagar, a pasta /tmp do
        // usuario cresce a cada captura.
        void unlink(resultado.uri).catch(() => undefined);
      }
    }
    return (await screenshot({ format: "jpg" })) as Buffer;
  }

  private async capture(): Promise<void> {
    try {
      // E112: sem aceite vigente e politica publicada nao captura nem envia.
      const aceite = await this.confirmarAceite();
      if (!aceite) {
        const d = this.decisaoAceite;
        log.debug(
          `Captura bloqueada sem aceite vigente (${d && !d.permite ? d.motivo : "sem_aceite"})`
        );
        return;
      }
      const imgBuffer = await this.capturarTela();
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
        ocr_cloud_ms: privacy.ocrCloudMs,
        ocr_cloud_reason: privacy.ocrCloudReason,
        watermark_id: watermarkId,
        content_hash: privacy.contentHash,
        original_hash: privacy.originalHash,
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
    /** SHA-256 da imagem antes de redacao e marca d'agua (US-F2-03). */
    originalHash: string;
    /** `true` quando o OCR nao rodou ou falhou: a imagem nao foi verificada. */
    dlpUnverified: boolean;
    /** Latencia do OCR em nuvem, ou `null` quando nem foi chamado. */
    ocrCloudMs: number | null;
    /** Por que a nuvem foi acionada (US-F3-03). */
    ocrCloudReason: string | null;
    /** Latencia do OCR em ms, `null` quando nao rodou. */
    ocrMs: number | null;
  }> {
    const privacyMode = this.blurSensitive ? "blur" : "off";
    const marcaId = ctx.watermarkId;
    // Hash calculado antes de qualquer pixel mudar: depois da redacao e da
    // marca d'agua a imagem ja e outra, e nao prova qual tela foi capturada.
    const originalHash = hashBuffer(imgBuffer);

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
        originalHash,
        dlpUnverified: true,
        ocrMs: null,
        ocrCloudMs: null,
        ocrCloudReason: null,
      };
    }

    const imagem = jpeg.decode(imgBuffer) as ImageBufferData;

    let classifiers: string[] = [];
    let regions = 0;

    // Epico DLP F2: le o texto da imagem na maquina do usuario. Sem OCR so
    // da para julgar o titulo da janela, o que deixa passar dado sensivel
    // dentro de uma janela de titulo inocente.
    let ocr: Awaited<ReturnType<typeof extractText>> | null = null;
    let ocrNuvem: { ok: boolean; text: string; durationMs: number; error?: string } | null = null;
    let motivoNuvem: string | null = null;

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

    // US-F3-03: quando o local nao leu (pacote ausente, imagem acima do teto)
    // ou leu sem confianca, a imagem grande e densa — exatamente a que mais
    // interessa — ficava `dlp_unverified`. Aqui ela passa pelo Gemini Vision.
    if (privacyMode === "blur" && CONFIG.OCR_CLOUD_FALLBACK && this.agentKey) {
      const decisao = decidirFallbackNuvem({
        ocrEnabled: CONFIG.OCR_CLOUD_FALLBACK,
        temMotorLocal: this.ocrEngine !== null,
        megapixels: (imagem.width * imagem.height) / 1_000_000,
        maxMegapixels: CONFIG.OCR_MAX_IMAGE_MP,
        confiancaLocal: ocr?.ok ? confiancaOcr(ocr) : null,
        minMegapixelsCloud: CONFIG.OCR_CLOUD_MIN_MP,
        minConfidenceLocal: CONFIG.OCR_CLOUD_MIN_CONFIDENCE,
      });

      if (decisao.usar) {
        motivoNuvem = decisao.reason ?? null;
        ocrNuvem = await extractTextCloud(
          Buffer.from(jpeg.encode(imagem, CONFIG.SCREENSHOT_QUALITY).data),
          {
            apiUrl: CONFIG.API_URL,
            agentKey: this.agentKey,
            timeoutMs: CONFIG.OCR_CLOUD_TIMEOUT_MS,
          }
        );
        if (!ocrNuvem.ok) {
          log.warn(`OCR em nuvem falhou (${motivoNuvem}): ${ocrNuvem.error}`);
        }
      }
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

      // O Gemini devolve texto sem coordenada: da para achar o dado e abrir
      // incidente, nao para pintar retangulo. Complementa o bbox local.
      const textoNuvem = ocrNuvem?.ok && ocrNuvem.text ? ocrNuvem.text : "";
      const classificadoresNuvem = textoNuvem
        ? dlpEngine.scan(textoNuvem, "screenshot").matches.map((m) => m.classifier_code)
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
      } else if (sensivel.length > 0 || classificadoresNuvem.length > 0) {
        classifiers = Array.from(
          new Set([...sensivel.map((m) => m.classifierCode), ...classificadoresNuvem])
        );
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
      originalHash,
      // A nuvem tambem verifica: so fica "nao verificado" quando nenhuma das
      // duas vias conseguiu ler.
      dlpUnverified: ocr?.ok !== true && ocrNuvem?.ok !== true,
      ocrMs: ocr ? ocr.durationMs : null,
      ocrCloudMs: ocrNuvem ? ocrNuvem.durationMs : null,
      ocrCloudReason: motivoNuvem,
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

/**
 * Confianca media das palavras lidas, em 0..100.
 *
 * O Tesseract ja devolve 0..100 por palavra. Imagem sem nenhuma palavra conta
 * como 0: "leu e nao achou nada" numa captura de tela inteira quase sempre e
 * falha de leitura, e vale a segunda tentativa.
 */
function confiancaOcr(resultado: { words: Array<{ confidence: number }> }): number {
  if (resultado.words.length === 0) return 0;
  const soma = resultado.words.reduce((acc, w) => acc + (w.confidence || 0), 0);
  return soma / resultado.words.length;
}
