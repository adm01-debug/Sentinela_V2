import { BrowserWindow, desktopCapturer, ipcMain, screen, session } from "electron";
import log from "electron-log";
import * as path from "path";
import { CONFIG } from "../config";
import {
  buildMetricsPayload,
  callAgentEdge,
  mapEndReason,
  parseHandshake,
  shouldAcceptOffer,
  type LiveViewEndReason,
  type LiveViewFetchLike,
  type LiveViewHandshake,
  type LiveViewValidateResponse,
} from "./liveViewProtocol";

const SIGNAL_WINDOW_FILE = "live-view-signal.html";
const CONSENT_WINDOW_FILE = "live-view-consent.html";

type Decision = "granted" | "denied";

interface ConsentRequest {
  session_id: string;
  timeout_ms: number;
}

/**
 * Live View lado-agente: recebe o convite do painel pelo Realtime, confirma a
 * sessao, pede consentimento ao colaborador e mantem a transmissao de tela.
 *
 * O processo principal cuida da autorizacao e da persistencia (a chave do
 * agente nunca vai para o renderer); a janela oculta cuida do Realtime e do
 * WebRTC, que so existem no Chromium.
 */
export class LiveViewService {
  private readonly agentKey: string;
  private readonly apiUrl: string;
  private readonly fetchImpl: LiveViewFetchLike;
  private handshake: LiveViewHandshake | null = null;
  private retryTimer: NodeJS.Timeout | null = null;
  private maxDurationTimer: NodeJS.Timeout | null = null;
  private consentTimer: NodeJS.Timeout | null = null;
  private signalWindow: BrowserWindow | null = null;
  private consentWindow: BrowserWindow | null = null;
  private activeSessionId: string | null = null;
  private pendingConsent: string | null = null;
  private consentResolver: ((decision: Decision) => void) | null = null;
  private running = false;
  private ipcRegistered = false;
  private stateListener: (() => void) | null = null;

  constructor(
    agentKey: string,
    apiUrl: string = CONFIG.API_URL,
    fetchImpl: LiveViewFetchLike = globalThis.fetch as unknown as LiveViewFetchLike
  ) {
    this.agentKey = agentKey;
    this.apiUrl = apiUrl;
    this.fetchImpl = fetchImpl;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.registerIpc();
    this.installMediaPermissions();
    void this.connect();
  }

  isActive(): boolean {
    return this.activeSessionId !== null;
  }

  /** Avisa quem depende do estado (menu do tray) quando a sessao abre ou fecha. */
  onStateChange(listener: () => void): void {
    this.stateListener = listener;
  }

  stopByUser(): void {
    if (this.activeSessionId) this.endSession("user_stopped");
  }

  stop(): void {
    this.running = false;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
    if (this.activeSessionId) {
      this.endSession("agent_shutdown");
    }
    this.closeConsentWindow();
    if (this.signalWindow) {
      try {
        this.signalWindow.destroy();
      } catch {
        /* janela ja destruida */
      }
      this.signalWindow = null;
    }
  }

  private async connect(): Promise<void> {
    if (!this.running) return;
    const body = await callAgentEdge(this.apiUrl, this.agentKey, "handshake", {}, this.fetchImpl);
    const handshake = body ? parseHandshake(body) : null;
    if (!handshake) {
      // O agente nao pode desistir: sem handshake nao existe convite, entao tenta de novo.
      log.warn("liveView: handshake nao retornou contrato valido, tentando de novo");
      this.scheduleReconnect();
      return;
    }
    this.handshake = handshake;
    log.info(`liveView: agente ${handshake.agent_id} inscrito em ${handshake.channel}`);
    if (handshake.open_session) {
      log.info(`liveView: sessao ${handshake.open_session} ja estava aberta, aguardando offer`);
    }
    this.openSignalWindow(handshake);
  }

  private scheduleReconnect(): void {
    if (!this.running || this.retryTimer) return;
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      void this.connect();
    }, 8_000);
  }

  private openSignalWindow(handshake: LiveViewHandshake): void {
    if (this.signalWindow && !this.signalWindow.isDestroyed()) return;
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
    this.signalWindow = win;
    win.webContents.on("did-fail-load", (_e, code, desc) => {
      log.warn(`liveView: janela de sinal falhou ao carregar (${code} ${desc})`);
    });
    win.on("closed", () => {
      this.signalWindow = null;
      if (this.running) this.scheduleReconnect();
    });
    void win.loadFile(path.join(__dirname, "../../renderer/" + SIGNAL_WINDOW_FILE), {
      search: new URLSearchParams({ channel: handshake.channel }).toString(),
    });
    win.webContents.once("did-finish-load", () => {
      win.webContents.send("live-view:signal-config", {
        channel: handshake.channel,
        realtime: handshake.realtime,
        ice_servers: handshake.ice_servers,
      });
    });
  }

  private registerIpc(): void {
    if (this.ipcRegistered) return;
    this.ipcRegistered = true;

    ipcMain.handle("live-view:offer", async (_event, raw: unknown) => {
      if (!shouldAcceptOffer(raw)) return { decision: "denied", reason: "invalid_offer" };
      return this.handleOffer(raw.session_id as string);
    });

    ipcMain.handle("live-view:active", async (_event, raw: unknown) => {
      const sessionId = typeof raw === "string" ? raw : "";
      if (!sessionId) return { ok: false };
      const body = await callAgentEdge(
        this.apiUrl,
        this.agentKey,
        "active",
        { session_id: sessionId },
        this.fetchImpl
      );
      if (!body || body.ok !== true) {
        log.warn(`liveView: edge recusou ativar a sessao ${sessionId}`);
        return { ok: false };
      }
      this.activeSessionId = sessionId;
      this.armMaxDuration();
      this.notifyState();
      return { ok: true };
    });

    ipcMain.handle("live-view:metrics", async (_event, raw: unknown) => {
      const sessionId = this.activeSessionId;
      const payload = buildMetricsPayload(raw);
      if (!sessionId || !payload) return { stop: false };
      const body = await callAgentEdge(
        this.apiUrl,
        this.agentKey,
        "metrics",
        { session_id: sessionId, metrics: payload },
        this.fetchImpl
      );
      if (body && body.stop === true) {
        const reason = mapEndReason(body.end_reason);
        log.info(`liveView: backend pediu encerramento (${reason})`);
        this.endSession(reason);
        return { stop: true, reason };
      }
      return { stop: false };
    });

    ipcMain.handle("live-view:ended", async (_event, raw: unknown) => {
      const input = (typeof raw === "object" && raw !== null ? raw : {}) as {
        session_id?: string;
        reason?: string;
      };
      const sessionId = input.session_id || this.activeSessionId;
      if (!sessionId) return { ok: false };
      await this.persistEnded(sessionId, mapEndReason(input.reason));
      this.cleanupSession();
      return { ok: true };
    });

    ipcMain.handle("live-view:screen-source", async () => {
      try {
        const sources = await desktopCapturer.getSources({ types: ["screen"] });
        const preferred = sources.find((s) => s.id.includes("screen:0:0")) ?? sources[0];
        return preferred ? { id: preferred.id, name: preferred.name } : null;
      } catch (e) {
        log.warn("liveView: nao foi possivel listar telas", e);
        return null;
      }
    });

    ipcMain.handle("live-view:decide", (_event, raw: unknown) => {
      const input = (typeof raw === "object" && raw !== null ? raw : {}) as {
        decision?: string;
        reason?: string;
      };
      const decision: Decision = input.decision === "granted" ? "granted" : "denied";
      this.resolveConsent(decision, typeof input.reason === "string" ? input.reason : undefined);
      return { ok: true };
    });

    ipcMain.handle("live-view:stop-by-user", async () => {
      if (!this.activeSessionId) return { ok: false };
      this.endSession("user_stopped");
      return { ok: true };
    });
  }

  /** Captura de tela depende de permissao de midia na janela de sinal — e so nela. */
  private installMediaPermissions(): void {
    const ses = session.defaultSession;
    ses.setPermissionRequestHandler((contents, permission, callback) => {
      const signal = this.signalWindow;
      const allowed =
        permission === "media" &&
        !!signal &&
        !signal.isDestroyed() &&
        contents === signal.webContents;
      callback(allowed);
    });
    ses.setPermissionCheckHandler((contents, permission) => {
      const signal = this.signalWindow;
      return (
        permission === "media" &&
        !!signal &&
        !signal.isDestroyed() &&
        contents === signal.webContents
      );
    });
  }

  private async handleOffer(sessionId: string): Promise<Record<string, unknown>> {
    if (this.activeSessionId && this.activeSessionId !== sessionId) {
      log.warn("liveView: offer recusado, ja existe sessao ativa");
      return { decision: "denied", reason: "session_busy" };
    }
    const validation = await this.validate(sessionId);
    if (!validation.usable) {
      log.warn(`liveView: offer recusado (${validation.reason ?? "sem motivo"})`);
      return { decision: "denied", reason: validation.reason ?? "session_unusable" };
    }
    if (validation.max_duration) {
      await callAgentEdge(
        this.apiUrl,
        this.agentKey,
        "ended",
        { session_id: sessionId, end_reason: "max_duration" },
        this.fetchImpl
      );
      return { decision: "denied", reason: "max_duration" };
    }

    const decision = await this.askConsent({
      session_id: sessionId,
      timeout_ms: this.handshake?.consent_window_ms ?? 45_000,
    });

    if (decision === "denied") {
      await callAgentEdge(
        this.apiUrl,
        this.agentKey,
        "consent",
        { session_id: sessionId, state: "denied", reason: "user_denied" },
        this.fetchImpl
      );
      return { decision: "denied", reason: "user_denied" };
    }

    const body = await callAgentEdge(
      this.apiUrl,
      this.agentKey,
      "consent",
      { session_id: sessionId, state: "granted" },
      this.fetchImpl
    );
    if (!body || body.ok !== true) {
      return { decision: "denied", reason: "consent_not_recorded" };
    }
    this.markOverlayLive(sessionId);
    return {
      decision: "granted",
      ice_servers: this.handshake?.ice_servers ?? [],
      max_session_ms: this.handshake?.max_session_ms ?? 30 * 60_000,
    };
  }

  private async validate(sessionId: string): Promise<LiveViewValidateResponse> {
    const body = await callAgentEdge(
      this.apiUrl,
      this.agentKey,
      "validate",
      { session_id: sessionId },
      this.fetchImpl
    );
    if (!body) return { usable: false, reason: "validate_failed" };
    return {
      usable: body.usable === true,
      reason: typeof body.reason === "string" ? body.reason : undefined,
      session: body.session as LiveViewValidateResponse["session"],
      max_duration: body.max_duration === true,
    };
  }

  private askConsent(request: ConsentRequest): Promise<Decision> {
    this.pendingConsent = request.session_id;
    return new Promise<Decision>((resolve) => {
      this.consentResolver = (decision) => {
        this.consentResolver = null;
        this.pendingConsent = null;
        if (this.consentTimer) clearTimeout(this.consentTimer);
        this.consentTimer = null;
        // Negado: a janela some. Concedido: ela continua e vira o selo AO VIVO
        // obrigatorio durante a sessao, com o botao de encerrar.
        if (decision === "denied") this.closeConsentWindow();
        resolve(decision);
      };
      this.openConsentWindow(request);
      this.consentTimer = setTimeout(() => {
        log.info("liveView: consentimento expirou sem resposta");
        this.consentResolver?.("denied");
      }, request.timeout_ms);
    });
  }

  private markOverlayLive(sessionId: string): void {
    const win = this.consentWindow;
    if (!win || win.isDestroyed()) return;
    const area = screen.getPrimaryDisplay().workArea;
    try {
      win.setSize(360, 132);
      win.setPosition(area.x + area.width - 380, area.y + area.height - 152);
    } catch (e) {
      log.warn("liveView: nao foi possivel reposicionar o selo AO VIVO", e);
    }
    win.webContents.send("live-view:overlay-state", {
      state: "live",
      session_id: sessionId,
      max_session_ms: this.handshake?.max_session_ms ?? 30 * 60_000,
    });
  }

  private resolveConsent(decision: Decision, reason?: string): void {
    if (reason) log.info(`liveView: colaborador decidiu ${decision} (${reason})`);
    this.consentResolver?.(decision);
  }

  private openConsentWindow(request: ConsentRequest): void {
    this.closeConsentWindow();
    const win = new BrowserWindow({
      width: 480,
      height: 520,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      alwaysOnTop: true,
      frame: false,
      skipTaskbar: false,
      title: "Sentinela — Sessao ao vivo",
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        preload: path.join(__dirname, "../preload.js"),
      },
    });
    win.setAlwaysOnTop(true, "screen-saver");
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    win.on("close", (e) => {
      if (this.pendingConsent || this.activeSessionId) {
        e.preventDefault();
        win.focus();
      }
    });
    win.on("closed", () => {
      if (this.consentWindow === win) this.consentWindow = null;
    });
    this.consentWindow = win;
    void win.loadFile(path.join(__dirname, "../../renderer/" + CONSENT_WINDOW_FILE), {
      search: new URLSearchParams({
        session: request.session_id,
        timeout: String(Math.round(request.timeout_ms / 1000)),
      }).toString(),
    });
  }

  private closeConsentWindow(): void {
    const win = this.consentWindow;
    this.consentWindow = null;
    this.pendingConsent = null;
    if (!win || win.isDestroyed()) return;
    try {
      win.destroy();
    } catch {
      /* janela ja destruida */
    }
  }

  private armMaxDuration(): void {
    if (this.maxDurationTimer) clearTimeout(this.maxDurationTimer);
    const limit = this.handshake?.max_session_ms ?? 30 * 60_000;
    this.maxDurationTimer = setTimeout(() => {
      log.info("liveView: teto de duracao atingido");
      this.endSession("max_duration");
    }, limit);
  }

  private endSession(reason: LiveViewEndReason): void {
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    if (this.signalWindow && !this.signalWindow.isDestroyed()) {
      this.signalWindow.webContents.send("live-view:end", { session_id: sessionId, reason });
    }
    void this.persistEnded(sessionId, reason);
    this.cleanupSession();
  }

  private async persistEnded(sessionId: string, reason: LiveViewEndReason): Promise<void> {
    await callAgentEdge(
      this.apiUrl,
      this.agentKey,
      "ended",
      { session_id: sessionId, end_reason: reason },
      this.fetchImpl
    );
  }

  private cleanupSession(): void {
    const wasActive = this.activeSessionId !== null;
    this.activeSessionId = null;
    if (this.maxDurationTimer) clearTimeout(this.maxDurationTimer);
    this.maxDurationTimer = null;
    this.closeConsentWindow();
    if (wasActive) this.notifyState();
  }

  private notifyState(): void {
    try {
      this.stateListener?.();
    } catch (e) {
      log.warn("liveView: listener de estado falhou", e);
    }
  }
}
