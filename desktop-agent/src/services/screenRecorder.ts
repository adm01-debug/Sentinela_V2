import { createHash } from "crypto";
import path from "path";
import { app, BrowserWindow, desktopCapturer, ipcMain } from "electron";
import log from "electron-log";
import { CONFIG } from "../config";

const RECORDING_WINDOW_FILE = "recording-capture.html";

interface PendingChunk {
  sequence: number;
  startedAt: string;
  durationSeconds: number;
  base64: string;
  sha256: string;
  appName?: string;
  windowTitle?: string;
  retries: number;
}

/** Trecho cru entregue pela janela de captura (sem checksum, calculado aqui). */
interface RawSegment {
  sequence?: number;
  started_at?: string;
  duration_seconds?: number;
  base64?: string;
}

interface RecorderOptions {
  agentKey: string;
  /** Duracao de cada trecho em segundos. */
  segmentSeconds?: number;
  reason?: string;
  consentAcknowledged?: boolean;
  /** Instante e assinante do termo aceito nesta estacao (LGPD). */
  consentAcceptedAt?: string | null;
  consentSignerName?: string | null;
}

/**
 * Grava a tela em trechos curtos e os envia para `upload-recording-chunk`.
 *
 * Decisoes de projeto:
 * - Captura em janela oculta: `getUserMedia`/`MediaRecorder` so existem no
 *   renderer do Electron. O processo principal escolhe a tela, cria a janela
 *   oculta (`recording-capture.html`) e recebe os trechos por IPC — a chave do
 *   agente e o upload continuam no main.
 * - Segmentacao: trechos independentes evitam perder a gravacao inteira se o
 *   agente cair.
 * - Fila com retry: falhas de rede nao descartam evidencia; o backend deduplica
 *   por (sessao, sequencia).
 * - Sessao expirada: `expire-recordings` fecha em `failed` a sessao sem trecho
 *   novo por 15 min (maquina dormiu, rede caiu). O 404/409 do backend descarta
 *   o id local e o trecho seguinte abre uma sessao nova, em vez de ficar preso
 *   numa sessao morta.
 */
export class ScreenRecorder {
  private readonly agentKey: string;
  private readonly segmentSeconds: number;
  private readonly reason?: string;
  private readonly consentAcknowledged: boolean;
  private readonly consentAcceptedAt: string | null;
  private readonly consentSignerName: string | null;

  private captureWindow: BrowserWindow | null = null;
  private sessionId: string | null = null;
  private sequence = 0;
  private queue: PendingChunk[] = [];
  private flushing = false;
  private flushTimer: NodeJS.Timeout | null = null;
  private running = false;
  private ipcRegistered = false;
  private stopResolver: (() => void) | null = null;
  private firstStartedAt: string | null = null;
  private captureDone = false;

  constructor(options: RecorderOptions) {
    this.agentKey = options.agentKey;
    this.segmentSeconds = options.segmentSeconds ?? 60;
    this.reason = options.reason;
    this.consentAcknowledged = options.consentAcknowledged ?? false;
    this.consentAcceptedAt = options.consentAcceptedAt ?? null;
    this.consentSignerName = options.consentSignerName ?? null;
  }

  /** `false` quando nao ha tela capturavel (o chamador avisa o colaborador). */
  async start(): Promise<boolean> {
    if (this.running) return true;
    this.sequence = 0;
    this.registerIpc();

    const sourceId = await this.pickScreenSource();
    if (!sourceId) {
      log.warn("ScreenRecorder: nenhuma tela disponivel para captura");
      return false;
    }

    // O primeiro trecho abre a sessao no servidor, que calcula o `expires_at` a
    // partir da politica de retencao. Por isso `started_at` e o instante real do
    // inicio: a sessao nao pode nascer expirada.
    this.firstStartedAt = new Date().toISOString();

    const win = new BrowserWindow({
      show: false,
      width: 320,
      height: 240,
      skipTaskbar: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false,
        preload: path.join(__dirname, "../preload.js"),
      },
    });
    this.captureWindow = win;

    win.webContents.on("did-fail-load", (_e, code, desc) => {
      log.warn(`ScreenRecorder: janela de captura falhou ao carregar (${code} ${desc})`);
    });
    win.on("closed", () => {
      this.captureWindow = null;
    });
    win.webContents.once("did-finish-load", () => {
      win.webContents.send("recorder:config", {
        source_id: sourceId,
        segment_seconds: this.segmentSeconds,
        mime_type: "video/webm;codecs=vp8",
        bitrate: 800_000,
      });
    });

    void win.loadFile(path.join(__dirname, "../renderer/" + RECORDING_WINDOW_FILE));

    this.running = true;
    this.startFlushTimer();
    log.info("ScreenRecorder iniciado");
    return true;
  }

  isActive(): boolean {
    return this.running;
  }

  async stop(): Promise<void> {
    if (!this.running) return;
    this.running = false;

    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }

    const win = this.captureWindow;
    this.captureWindow = null;
    if (win && !win.isDestroyed()) {
      // Espera o trecho pendente sair do MediaRecorder antes de fechar a janela,
      // senao o ultimo trecho da sessao se perde e a sessao fica sem `final`.
      const finalSegment = this.waitForStop(3_000);
      win.webContents.send("recorder:stop");
      await finalSegment;
      if (!win.isDestroyed()) win.destroy();
      // Janela destruida antes do ultimo IPC chegar (3 s estourados) significaria
      // subir sem `final` e deixar a sessao como `recording` ate o cron.
      if (!this.captureDone) log.warn("ScreenRecorder: janela de captura nao confirmou a parada");
    }

    await this.flush(true);
    log.info("ScreenRecorder parado");
  }

  private async pickScreenSource(): Promise<string | null> {
    try {
      const sources = await desktopCapturer.getSources({ types: ["screen"] });
      const preferred = sources.find((s) => s.id.includes("screen:0:0")) ?? sources[0];
      return preferred?.id ?? null;
    } catch (error) {
      log.warn("ScreenRecorder: nao foi possivel listar as telas", error);
      return null;
    }
  }

  private registerIpc(): void {
    if (this.ipcRegistered) return;
    this.ipcRegistered = true;

    ipcMain.on("recorder:chunk", (_event, raw: unknown) => {
      void this.handleSegment(raw);
    });
    ipcMain.on("recorder:stopped", () => {
      this.captureDone = true;
      this.resolveStop();
    });
    ipcMain.on("recorder:failed", (_event, reason: unknown) => {
      log.error(`ScreenRecorder: falha na janela de captura - ${String(reason)}`);
      this.captureDone = true;
      this.resolveStop();
    });
  }

  private waitForStop(timeoutMs: number): Promise<void> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => this.resolveStop(), timeoutMs);
      this.stopResolver = () => {
        clearTimeout(timer);
        this.stopResolver = null;
        resolve();
      };
    });
  }

  private resolveStop(): void {
    this.stopResolver?.();
  }

  private async handleSegment(raw: unknown): Promise<void> {
    const segment = (typeof raw === "object" && raw !== null ? raw : {}) as RawSegment;
    if (typeof segment.base64 !== "string" || segment.base64.length === 0) return;

    try {
      const bytes = Buffer.from(segment.base64, "base64");
      if (bytes.byteLength === 0) return;

      const sha256 = createHash("sha256").update(bytes).digest("hex");

      let appName: string | undefined;
      let windowTitle: string | undefined;
      try {
        const activeWin = await import("active-win");
        const win = await activeWin.default();
        appName = win?.owner?.name;
        windowTitle = win?.title;
      } catch {
        // active-win pode falhar em alguns sistemas; metadados sao opcionais
      }

      this.queue.push({
        sequence: typeof segment.sequence === "number" ? segment.sequence : this.sequence++,
        startedAt: segment.started_at ?? new Date().toISOString(),
        durationSeconds: segment.duration_seconds ?? this.segmentSeconds,
        base64: segment.base64,
        sha256,
        appName,
        windowTitle,
        retries: 0,
      });

      // Limita o cache local para nao crescer sem controle em quedas longas de rede
      if (this.queue.length > 60) {
        this.queue = this.queue.slice(-60);
        log.warn("ScreenRecorder: fila de trechos truncada por limite local");
      }

      void this.flush(false);
    } catch (error) {
      log.error("ScreenRecorder: falha ao processar trecho", error);
    }
  }

  private startFlushTimer(): void {
    this.flushTimer = setInterval(() => {
      void this.flush(false);
    }, CONFIG.BATCH_SEND_INTERVAL_MS);
  }

  private async flush(finalize: boolean): Promise<void> {
    if (this.flushing) return;
    if (this.queue.length === 0 && !finalize) return;

    this.flushing = true;
    const failed: PendingChunk[] = [];

    while (this.queue.length > 0) {
      const chunk = this.queue.shift()!;
      const isLast = finalize && this.queue.length === 0;

      try {
        const response = await fetch(`${CONFIG.API_URL}/upload-recording-chunk`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-agent-key": this.agentKey,
          },
          body: JSON.stringify({
            // Ao abrir sessao nova manda o inicio real; nos trechos seguintes o do proprio trecho.
            session_id: this.sessionId ?? undefined,
            started_at: this.sessionId ? chunk.startedAt : (this.firstStartedAt ?? chunk.startedAt),
            sequence: chunk.sequence,
            duration_seconds: chunk.durationSeconds,
            mime_type: "video/webm",
            app_name: chunk.appName,
            window_title: chunk.windowTitle,
            sha256: chunk.sha256,
            chunk_base64: chunk.base64,
            reason: this.reason,
            consent_acknowledged: this.consentAcknowledged,
            consent_accepted_at: this.consentAcceptedAt,
            consent_signer_name: this.consentSignerName,
            device: app.getName(),
            final: isLast,
          }),
        });

        if (response.ok) {
          const body = (await response.json()) as { session_id?: string };
          if (body.session_id) this.sessionId = body.session_id;
          continue;
        }

        const errorText = await response.text();

        // Sessao morta (expirou por inatividade ou ja foi concluida): descarta o
        // id local e reenvia este trecho, que abre uma sessao nova no backend.
        if (response.status === 404 || response.status === 409) {
          log.warn(
            `ScreenRecorder: sessao encerrada no servidor (${response.status}), abrindo nova`
          );
          this.sessionId = null;
          // A nova sessao nasce agora, nao no inicio da anterior.
          this.firstStartedAt = new Date().toISOString();
          // Reenviado uma vez: o backend deduplica por (sessao, sequencia), mas a
          // sessao nova nao tem os trechos antigos, entao reinserir aqui e seguro.
          if (chunk.retries < CONFIG.MAX_RETRIES) {
            chunk.retries++;
            if (chunk.sequence >= this.sequence) this.sequence = chunk.sequence + 1;
            failed.push(chunk);
          }
          continue;
        }

        log.warn(`ScreenRecorder: upload falhou (${response.status}) - ${errorText}`);

        // 4xx de validacao nao se resolve com retry; so reagenda erros transitorios
        const retriable = response.status === 429 || response.status >= 500;
        if (retriable && chunk.retries < CONFIG.MAX_RETRIES) {
          chunk.retries++;
          failed.push(chunk);
        }
      } catch (error) {
        log.error("ScreenRecorder: erro de rede no upload", error);
        if (chunk.retries < CONFIG.MAX_RETRIES) {
          chunk.retries++;
          failed.push(chunk);
        }
      }
    }

    this.queue.unshift(...failed);
    this.flushing = false;
  }
}
