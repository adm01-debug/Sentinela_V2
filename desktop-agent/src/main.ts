import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import * as path from "path";
import * as os from "os";
import {
  app,
  BrowserWindow,
  Tray,
  Menu,
  Notification,
  globalShortcut,
  ipcMain,
  systemPreferences,
  shell,
  type MenuItemConstructorOptions,
} from "electron";
import log from "electron-log";
import Store from "electron-store";
import AutoLaunch from "auto-launch";
import { CONFIG } from "./config";
import { AuthService } from "./services/auth";
import { ScreenshotService } from "./services/screenshot";
import { createTesseractEngine } from "./services/ocrTesseract";
import { KeystrokeService } from "./services/keystroke";
import { AppTrackerService } from "./services/appTracker";
import { UsbBlockerService } from "./services/usbBlocker";
import { PrintScreenBlocker } from "./services/printScreenBlocker";
import { DataSender } from "./services/dataSender";
import { AutoUpdaterService } from "./services/autoUpdater";
import { IdleDetector } from "./services/idleDetector";
import { ClipboardDLP } from "./services/dlp/clipboardDLP";
import { PolicySync } from "./services/dlp/policySync";
import { ViolationNotifier } from "./services/violationNotifier";
import { LiveViewService } from "./services/liveView";
import { FileTransferWatcher } from "./services/fileTransferWatcher";
import { ScreenRecorder } from "./services/screenRecorder";
import {
  isConsentValid,
  buildConsent,
  type ConsentState,
  RECORDING_CONSENT_TERMS,
  RECORDING_CONSENT_VERSION,
} from "./services/recordingConsent";
import { requestPermissions, buildPermissionReport } from "./services/permissions";
import { detectDisplayServer, captureDiagnosis } from "./services/displayServer";
import { pendingPermissionSteps, settingsUrl, describePending } from "./services/onboarding";

// ============================================================
// GLOBALS
// ============================================================
let mainWindow: BrowserWindow | null = null;
let onboardingWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isAuthenticated = false;
let stealthMode = false;
let isInitializing = false;
let isQuitting = false;

interface StoreSchema {
  agentKey: string;
  deviceName: string;
  stealthMode: boolean;
  stealthPassword: string;
}

const store = new Store<StoreSchema>({
  encryptionKey: "sentinela-secure-storage-key",
  schema: {
    agentKey: { type: "string", default: "" },
    deviceName: { type: "string", default: "" },
    stealthMode: { type: "boolean", default: false },
    stealthPassword: { type: "string", default: "" },
  },
});

// Services
let authService: AuthService;
let screenshotService: ScreenshotService;
let keystrokeService: KeystrokeService;
let appTrackerService: AppTrackerService;
let usbBlockerService: UsbBlockerService;
let printScreenBlocker: PrintScreenBlocker;
let dataSender: DataSender;
let autoUpdaterService: AutoUpdaterService;
let idleDetector: IdleDetector;
let clipboardDLP: ClipboardDLP;
let policySync: PolicySync;
let violationNotifier: ViolationNotifier;
let liveView: LiveViewService;
let fileTransferWatcher: FileTransferWatcher;
let screenRecorder: ScreenRecorder | null = null;

// Auto-launch
const autoLauncher = new AutoLaunch({
  name: "Sentinela-Agent",
  isHidden: true,
});

// ============================================================
// WINDOW CREATION
// ============================================================
function abrirOnboardingPermissoes(): void {
  if (onboardingWindow && !onboardingWindow.isDestroyed()) {
    onboardingWindow.show();
    onboardingWindow.focus();
    return;
  }
  onboardingWindow = new BrowserWindow({
    width: 680,
    height: 640,
    resizable: false,
    minimizable: false,
    maximizable: false,
    title: "Sentinela — permissoes",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  onboardingWindow.loadFile(path.join(__dirname, "../renderer/permission-onboarding.html"));
  onboardingWindow.once("ready-to-show", () => onboardingWindow?.show());
  onboardingWindow.on("closed", () => {
    onboardingWindow = null;
  });
}

function fecharOnboardingPermissoes(): void {
  if (onboardingWindow && !onboardingWindow.isDestroyed()) onboardingWindow.close();
  onboardingWindow = null;
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 600,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    frame: false,
    show: false,
    skipTaskbar: stealthMode,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));

  mainWindow.on("close", (event) => {
    if (stealthMode && store.get("stealthMode")) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on("ready-to-show", () => {
    if (!stealthMode) {
      mainWindow?.show();
    }
  });
}

// ============================================================
// TRAY
// ============================================================
function createTray(): void {
  const iconPath = path.join(__dirname, "../resources/tray-icon.png");
  tray = new Tray(iconPath);

  updateTrayMenu();

  tray.on("double-click", () => {
    if (!stealthMode) {
      mainWindow?.show();
    }
  });
}

function updateTrayMenu(): void {
  if (!tray) return;

  if (stealthMode) {
    tray.setContextMenu(Menu.buildFromTemplate([])); // Empty menu in stealth
    tray.setToolTip(isAuthenticated ? "Sentinela - Conectado" : "Sentinela - Desconectado");
    return;
  }

  const template: MenuItemConstructorOptions[] = [
    {
      label: `Sentinela-Agent v${app.getVersion()}`,
      enabled: false,
    },
    { type: "separator" },
    {
      label: isAuthenticated ? "🟢 Conectado" : "🔴 Desconectado",
      enabled: false,
    },
    { type: "separator" },
    {
      label: "Abrir Painel",
      click: () => mainWindow?.show(),
    },
    {
      label: "Verificar Atualizações",
      click: () => autoUpdaterService?.checkForUpdates(),
    },
    { type: "separator" },
    {
      label: "Sair",
      click: () => {
        app.quit();
      },
    },
  ];

  // Transparencia da sessao ao vivo: o colaborador precisa de um jeito de parar
  // a transmissao sem depender do painel.
  if (liveView?.isActive()) {
    template.splice(
      4,
      0,
      {
        label: "🔴 AO VIVO — Encerrar transmissão",
        click: () => liveView.stopByUser(),
      },
      { type: "separator" }
    );
  }

  tray.setContextMenu(Menu.buildFromTemplate(template));
  tray.setToolTip(
    liveView?.isActive()
      ? "Sentinela - AO VIVO (tela compartilhada)"
      : isAuthenticated
        ? screenRecorder?.isActive()
          ? "Sentinela - Conectado (tela gravada)"
          : "Sentinela - Conectado"
        : screenRecorder?.isActive()
          ? "Sentinela - Desconectado (tela gravada)"
          : "Sentinela - Desconectado"
  );
}

/**
 * Aviso imediato de que a tela esta sendo gravada. Nao bloqueia o agente: a
 * gravacao continua e politica da empresa, mas o colaborador tem de ver o
 * aviso — e o tray mantem o indicador enquanto durar.
 */
function notifyRecording(recording: boolean): void {
  if (!recording) {
    log.warn("Gravacao de tela nao iniciou: nenhuma tela capturavel");
    return;
  }
  log.info("Gravacao de tela ativa (retencao de 7 dias)");
  if (!Notification.isSupported()) return;
  new Notification({
    title: "Sentinela-Agent",
    body: "Esta estacao esta com a tela sendo gravada. As gravacoes ficam disponiveis por 7 dias.",
  }).show();
}

/**
 * Aviso de que a gravacao esta parada esperando o aceite do termo. Diferente de
 * `notifyRecording`, aqui a janela e trazida para frente: sem o aceite a
 * funcionalidade de gravacao nao existe para a empresa.
 */
function notifyRecordingConsentPending(): void {
  if (Notification.isSupported()) {
    new Notification({
      title: "Sentinela-Agent",
      body: "A gravacao de tela esta bloqueada ate voce ler e aceitar o termo de ciencia.",
    }).show();
  }
  mainWindow?.show();
  mainWindow?.webContents.send("recording-consent-required");
}

/**
 * Grava o aceite assinado nesta estacao e sobe o estado para a tela. Devolve
 * `false` quando o nome nao foi informado ou o aceite nao foi marcado.
 */
function acceptRecordingConsent(signerName: string | undefined, accepted: boolean): boolean {
  const consent = buildConsent(signerName, accepted);
  if (!consent) {
    log.warn("Aceite da gravacao recusado: nome ausente ou termo nao marcado");
    return false;
  }
  store.set("recordingConsent", consent);
  log.info(`Termo de gravacao aceito por ${consent.signerName} (${consent.acceptedAt})`);
  return true;
}

// ============================================================
// STEALTH MODE
// ============================================================
const PASSCONFIG_VERSION = 1;

interface PassConfig {
  version: number;
  salt: string;
  hash: string;
}

function hashPassphrase(passphrase: string, salt: Buffer): Buffer {
  return scryptSync(passphrase, salt, 64);
}

function storePassphrase(passphrase: string): void {
  const salt = randomBytes(16);
  const config: PassConfig = {
    version: PASSCONFIG_VERSION,
    salt: salt.toString("hex"),
    hash: hashPassphrase(passphrase, salt).toString("hex"),
  };
  store.set("stealthPassword", JSON.stringify(config));
}

function verifyStoredPassphrase(passphrase: string): boolean {
  const stored = store.get("stealthPassword");
  if (!stored) return false;

  // Migra registro legado (texto puro) para scrypt na primeira verificacao.
  if (!stored.startsWith('{"version"')) {
    const plainA = Buffer.from(stored);
    const plainB = Buffer.from(passphrase);
    const legacyOk = plainA.length === plainB.length && timingSafeEqual(plainA, plainB);
    if (legacyOk) storePassphrase(passphrase);
    return legacyOk;
  }

  try {
    const config = JSON.parse(stored) as PassConfig;
    if (config.version !== PASSCONFIG_VERSION) return false;
    const expected = Buffer.from(config.hash, "hex");
    const actual = hashPassphrase(passphrase, Buffer.from(config.salt, "hex"));
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function hasStoredPassphrase(): boolean {
  return Boolean(store.get("stealthPassword"));
}

function toggleStealthMode(): void {
  if (stealthMode) {
    // Exiting stealth - require password
    if (hasStoredPassphrase()) {
      mainWindow?.webContents.send("request-stealth-password");
    } else {
      disableStealth();
    }
  } else {
    enableStealth();
  }
}

function enableStealth(): void {
  stealthMode = true;
  store.set("stealthMode", true);
  mainWindow?.hide();
  mainWindow?.setSkipTaskbar(true);

  if (tray) {
    tray.destroy();
    tray = null;
  }

  log.info("Stealth mode enabled");
}

function disableStealth(): void {
  stealthMode = false;
  store.set("stealthMode", false);
  mainWindow?.setSkipTaskbar(false);
  mainWindow?.show();
  createTray();

  log.info("Stealth mode disabled");
}

// ============================================================
// SERVICES INITIALIZATION
// ============================================================
async function initializeServices(): Promise<void> {
  if (isInitializing) return;
  isInitializing = true;
  try {
    await _initializeServicesImpl();
  } finally {
    isInitializing = false;
  }
}

async function _initializeServicesImpl(): Promise<void> {
  const agentKey = store.get("agentKey");

  if (!agentKey) {
    log.info("No agent key configured, showing setup window");
    mainWindow?.show();
    return;
  }

  // Auth
  authService = new AuthService(agentKey);
  const authResult = await authService.validate();

  if (!authResult.valid) {
    log.error("Agent key validation failed:", authResult.error);
    mainWindow?.webContents.send("auth-error", authResult.error);
    mainWindow?.show();
    return;
  }

  isAuthenticated = true;
  updateTrayMenu();
  mainWindow?.webContents.send("auth-success", authResult);
  log.info("Agent authenticated successfully");

  // Data sender (must be first - other services depend on it)
  dataSender = new DataSender(agentKey);

  // Screenshot service
  screenshotService = new ScreenshotService(dataSender);
  // OCR em nuvem (US-F3-03) precisa da chave do agente para falar com a edge.
  screenshotService.setAgentKey(agentKey);
  // Intervalo definido pela empresa (`screen_capture.interval_minutes`). 0
  // significa captura desligada pela politica.
  screenshotService.setCaptureIntervalSeconds(authResult.config?.screenshotInterval);
  // Epico DLP F2: OCR local antes do upload. Sem o pacote o motor vem null e
  // a captura sobe marcada `dlp_unverified`, sem derrubar o agente.
  if (CONFIG.OCR_ENABLED) {
    screenshotService.setOcrEngine(createTesseractEngine());
  }
  // A primeira captura so sai depois de `policySync.start()` (abaixo): antes
  // disso o agente nao sabia o modo de privacidade e mandava a tela crua.

  // Keystroke service. A edge devolve a politica da empresa em `config`; sem
  // consultar `keystrokeLogging` o agente capturava teclado mesmo com o
  // monitoramento desligado no painel.
  if (authResult.config?.keystrokeLogging === true) {
    keystrokeService = new KeystrokeService(dataSender);
    keystrokeService.start();
  } else {
    log.info("Keystroke monitoring disabled by policy");
  }

  // App tracker
  appTrackerService = new AppTrackerService(dataSender);
  appTrackerService.start();

  // USB blocker
  usbBlockerService = new UsbBlockerService(dataSender);
  usbBlockerService.start();

  // Print screen blocker
  printScreenBlocker = new PrintScreenBlocker(dataSender);
  printScreenBlocker.start();

  // Idle detector
  idleDetector = new IdleDetector(dataSender);
  idleDetector.start();

  // DLP — policy sync + clipboard interceptor
  policySync = new PolicySync(agentKey);
  await policySync.start();
  // A politica de privacidade da captura e aplicada ANTES da proxima captura:
  // sem isso o `blur_sensitive` do servidor nunca chegava ao agente.
  policySync.onScreenCapturePolicy((policy) => {
    screenshotService?.setPrivacyPolicy(policy);
  });
  screenshotService.start();
  clipboardDLP = new ClipboardDLP(agentKey);
  clipboardDLP.start();

  // Violation notifier — LGPD real-time awareness overlay
  violationNotifier = new ViolationNotifier(agentKey, os.hostname());
  violationNotifier.start();

  // Live View: o painel so conseguia pedir a sessao (live-view-authorize), o
  // agente nunca respondia — a funcionalidade vendida nao existia do lado da
  // maquina do colaborador. Aqui ele passa a receber o convite, pedir
  // consentimento e transmitir a tela.
  liveView = new LiveViewService(agentKey);
  liveView.onStateChange(() => updateTrayMenu());
  liveView.start();

  // Vigia de transferencia de arquivo (DLP) — existia pronto, com edge
  // (ingest-file-transfer) e tabela (file_transfers) do lado do servidor,
  // nunca importado aqui. Mesmo gate de consentimento que as demais coletas
  // (keystroke, app tracker etc.): nao tem overlay propria porque o aviso
  // geral de monitoramento (TOS do funcionario) ja cobre a transferencia de
  // arquivo, igual cobre digitacao e apps usados.
  fileTransferWatcher = new FileTransferWatcher(agentKey);
  fileTransferWatcher.start();

  // Gravacao continua de tela (opcao B aprovada). A captura roda em janela
  // oculta porque getUserMedia/MediaRecorder nao existem no processo principal;
  // aqui ficam o checksum, a fila de retry e o upload. O aviso ao colaborador e
  // exibido antes de gravar e o tray passa a indicar que a tela esta gravada.
  //
  // LGPD: a gravacao so comeca depois que a pessoa le e assina o termo nesta
  // estacao (recordingConsent.ts). Antes disso o agente rodava a captura com
  // `consentAcknowledged: true` fixo, o que registrava no banco um consentimento
  // que nunca foi colhido. Sem aceite, a gravacao fica bloqueada e a janela
  // abre pedindo o aceite.
  if (CONFIG.RECORDING_ENABLED) {
    const consent = store.get("recordingConsent") as Partial<ConsentState> | undefined;
    if (!consent) {
      log.warn("Gravacao de tela bloqueada: termo de ciencia ainda nao aceito nesta estacao");
      notifyRecordingConsentPending();
    } else if (!isConsentValid(consent)) {
      log.warn("Gravacao de tela bloqueada: termo de ciencia ainda nao aceito nesta estacao");
      notifyRecordingConsentPending();
    } else {
      const recorder = new ScreenRecorder({
        agentKey,
        segmentSeconds: CONFIG.RECORDING_SEGMENT_SECONDS,
        reason: "continuous_monitoring",
        consentAcknowledged: consent.accepted === true,
        consentAcceptedAt: consent.acceptedAt ?? null,
        consentSignerName: consent.signerName ?? null,
      });
      screenRecorder = recorder;
      notifyRecording(await recorder.start());
      updateTrayMenu();
    }
  }

  // Auto-updater
  autoUpdaterService = new AutoUpdaterService();
  autoUpdaterService.start();

  // Send login event
  dataSender.send("login", { timestamp: new Date().toISOString(), local_date: localDate() });

  log.info("All monitoring services started");
}

/**
 * Data civil LOCAL da estacao (YYYY-MM-DD).
 *
 * O backend grava a jornada em `attendance_records.date`. Enviar so o
 * `timestamp`, que e sempre UTC, faria o turno da noite cair no dia seguinte
 * (as 21:00 em Brasilia a data UTC ja virou). O campo e novo e opcional: agente
 * antigo segue funcionando com a data UTC no servidor.
 */
function localDate(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

async function stopServices(): Promise<void> {
  screenshotService?.stop();
  keystrokeService?.stop();
  appTrackerService?.stop();
  await usbBlockerService?.stop();
  printScreenBlocker?.stop();
  idleDetector?.stop();
  clipboardDLP?.stop();
  policySync?.stop();
  violationNotifier?.stop();
  liveView?.stop();
  fileTransferWatcher?.stop();
  await screenRecorder?.stop();

  if (isAuthenticated) {
    dataSender?.send("logout", {
      timestamp: new Date().toISOString(),
      local_date: localDate(),
    });
    await dataSender?.flush();
  }
}

// ============================================================
// IPC HANDLERS
// ============================================================
const stealthPasswordAttempts = { count: 0, lockedUntil: 0 };
const MAX_PASSWORD_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60_000;

function setupIPC(): void {
  // US-MAC-02: onboarding guiado das permissoes do macOS
  ipcMain.handle("onboarding:pending", () =>
    pendingPermissionSteps(buildPermissionReport(process.platform, systemPreferences))
  );

  ipcMain.handle("onboarding:open-settings", async (_event, kind: string) => {
    if (kind !== "screen" && kind !== "accessibility") return false;
    try {
      await shell.openExternal(settingsUrl(kind));
      return true;
    } catch (err) {
      log.warn(`nao foi possivel abrir os Ajustes do Sistema: ${String(err)}`);
      return false;
    }
  });

  ipcMain.handle("onboarding:request", (_event, kind: string) => {
    if (kind !== "screen" && kind !== "accessibility") return false;
    // Acessibilidade tem pedido programatico; captura de tela o macOS so
    // pergunta na primeira tentativa de captura, entao levamos ao painel.
    if (kind === "accessibility") {
      systemPreferences.isTrustedAccessibilityClient(true);
    } else {
      void shell.openExternal(settingsUrl("screen"));
    }
    const report = buildPermissionReport(process.platform, systemPreferences);
    log.info(describePending(report));
    if (report.ready) fecharOnboardingPermissoes();
    return report;
  });

  ipcMain.handle("onboarding:close", () => {
    fecharOnboardingPermissoes();
    return true;
  });

  ipcMain.handle("get-status", () => ({
    authenticated: isAuthenticated,
    stealthMode,
    version: app.getVersion(),
    agentKey: store.get("agentKey") ? "****" + store.get("agentKey").slice(-4) : "",
    recordingConsent: isConsentValid(store.get("recordingConsent")),
  }));

  ipcMain.handle("set-agent-key", async (_event, key: string) => {
    store.set("agentKey", key);
    await initializeServices();
    return { success: isAuthenticated };
  });

  // Termo de ciencia da gravacao continua de tela (LGPD). A janela de setup
  // mostra o texto antes de o agente comecar a gravar; o aceite fica local e e
  // o que autoriza o ScreenRecorder a iniciar nesta estacao.
  ipcMain.handle("recording-consent:terms", () => ({
    version: RECORDING_CONSENT_VERSION,
    terms: RECORDING_CONSENT_TERMS,
  }));

  ipcMain.handle(
    "recording-consent:accept",
    async (_event, payload: { signerName?: string; accepted?: boolean }) => {
      const ok = acceptRecordingConsent(payload?.signerName, payload?.accepted === true);
      if (ok && CONFIG.RECORDING_ENABLED && !screenRecorder) {
        await initializeServices();
      }
      return { success: ok, consent: store.get("recordingConsent") ?? null };
    }
  );

  ipcMain.handle("toggle-stealth", () => {
    toggleStealthMode();
    return { stealthMode };
  });

  ipcMain.handle("verify-stealth-password", (_event, password: string) => {
    const now = Date.now();
    if (stealthPasswordAttempts.lockedUntil > now) {
      const remaining = Math.ceil((stealthPasswordAttempts.lockedUntil - now) / 1000);
      log.warn(`Stealth password locked out for ${remaining}s`);
      return { success: false, lockedOut: true, remainingSeconds: remaining };
    }

    if (verifyStoredPassphrase(password)) {
      stealthPasswordAttempts.count = 0;
      disableStealth();
      return { success: true };
    }

    stealthPasswordAttempts.count += 1;
    if (stealthPasswordAttempts.count >= MAX_PASSWORD_ATTEMPTS) {
      stealthPasswordAttempts.lockedUntil = now + LOCKOUT_DURATION_MS;
      stealthPasswordAttempts.count = 0;
      log.warn("Stealth password: too many failed attempts, locking out for 60s");
    }
    return { success: false };
  });

  ipcMain.handle("set-stealth-password", (_event, password: string) => {
    if (!password) return { success: false, error: "Senha vazia" };
    storePassphrase(password);
    return { success: true };
  });
}

// ============================================================
// APP LIFECYCLE
// ============================================================
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    log.info(`Sentinela-Agent v${app.getVersion()} starting...`);

    // macOS: sem estas permissoes o agente captura tela preta e teclado vazio
    // sem erro. Pedir aqui e a unica chance de o usuario ver o dialogo.
    const perms = requestPermissions(process.platform, systemPreferences);
    if (!perms.ready) {
      log.warn(
        `permissoes pendentes no macOS (screen=${perms.screen}, accessibility=${perms.accessibility}) — ` +
          `captura de tela e teclado nao vao funcionar ate o usuario autorizar em Ajustes do Sistema`
      );
    } else if (perms.platform === "darwin") {
      log.info("permissoes de tela e acessibilidade concedidas");
    }
    // O dialogo do TCC aparece uma vez so. Depois disso o usuario precisa de
    // instrucao do que abrir e onde — senao o agente fica mudo.
    if (pendingPermissionSteps(perms).length > 0) {
      log.info(describePending(perms));
      setTimeout(() => abrirOnboardingPermissoes(), 1500);
    }

    // Linux: em Wayland a captura depende do xdg-desktop-portal. Avisar no log
    // evita suporte investigando "agente sem screenshot" que nunca ia funcionar.
    const display = detectDisplayServer(process.platform, process.env);
    const portalHint = Boolean(
      process.env.XDG_DESKTOP_PORTAL_DIR || process.env.DBUS_SESSION_BUS_ADDRESS
    );
    const diagnosis = captureDiagnosis(display, portalHint);
    if (diagnosis) log.warn(diagnosis);
    else if (display !== "not-linux") log.info(`display server: ${display}`);

    // Setup auto-launch
    try {
      const isEnabled = await autoLauncher.isEnabled();
      if (!isEnabled) {
        await autoLauncher.enable();
      }
    } catch (err) {
      log.error("Auto-launch setup failed:", err);
    }

    // Stealth mode from store
    stealthMode = store.get("stealthMode");

    createWindow();

    if (!stealthMode) {
      createTray();
    }

    setupIPC();

    // Register stealth shortcut
    globalShortcut.register(CONFIG.STEALTH_SHORTCUT, toggleStealthMode);

    // Initialize monitoring
    await initializeServices();
  });

  app.on("will-quit", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      isQuitting = true;
      stopServices().finally(() => {
        globalShortcut.unregisterAll();
        app.quit();
      });
    }
  });

  app.on("window-all-closed", (e: Event) => {
    e.preventDefault(); // Keep running in tray
  });
}
