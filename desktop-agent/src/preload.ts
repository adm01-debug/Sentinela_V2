import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("sentinelaAPI", {
  getStatus: () => ipcRenderer.invoke("get-status"),
  setAgentKey: (key: string) => ipcRenderer.invoke("set-agent-key", key),
  toggleStealth: () => ipcRenderer.invoke("toggle-stealth"),
  verifyStealthPassword: (password: string) =>
    ipcRenderer.invoke("verify-stealth-password", password),
  setStealthPassword: (password: string) => ipcRenderer.invoke("set-stealth-password", password),
  acknowledgeViolation: (id: string, reason?: string) =>
    ipcRenderer.invoke("violation:acknowledge", { id, reason }),

  // US-MAC-02: onboarding guiado das permissoes do macOS
  sentinelaOnboarding: {
    pending: () => ipcRenderer.invoke("onboarding:pending"),
    openSettings: (kind: string) => ipcRenderer.invoke("onboarding:open-settings", kind),
    request: (kind: string) => ipcRenderer.invoke("onboarding:request", kind),
    close: () => ipcRenderer.invoke("onboarding:close"),
  },

  // Live View: o processo principal autoriza e persiste, a janela oculta sinaliza
  sentinelaLiveView: {
    onSignalConfig: (callback: (config: unknown) => void) => {
      ipcRenderer.on("live-view:signal-config", (_event, config) => callback(config));
    },
    offer: (payload: unknown) => ipcRenderer.invoke("live-view:offer", payload),
    screenSource: () => ipcRenderer.invoke("live-view:screen-source"),
    active: (sessionId: string) => ipcRenderer.invoke("live-view:active", sessionId),
    metrics: (metrics: unknown) => ipcRenderer.invoke("live-view:metrics", metrics),
    ended: (payload: unknown) => ipcRenderer.invoke("live-view:ended", payload),
    decide: (decision: string, reason?: string) =>
      ipcRenderer.invoke("live-view:decide", { decision, reason }),
    stopByUser: () => ipcRenderer.invoke("live-view:stop-by-user"),
    onOverlayState: (callback: (state: unknown) => void) => {
      ipcRenderer.on("live-view:overlay-state", (_event, state) => callback(state));
    },
    onEnd: (callback: (payload: unknown) => void) => {
      ipcRenderer.on("live-view:end", (_event, payload) => callback(payload));
    },
  },

  // Gravacao de tela: a janela oculta (recording-capture.html) captura e o
  // processo principal faz checksum, fila de retry e upload.
  sentinelaRecorder: {
    onConfig: (callback: (config: unknown) => void) => {
      ipcRenderer.on("recorder:config", (_event, config) => callback(config));
    },
    onStop: (callback: () => void) => {
      ipcRenderer.on("recorder:stop", () => callback());
    },
    chunk: (payload: unknown) => ipcRenderer.send("recorder:chunk", payload),
    stopped: () => ipcRenderer.send("recorder:stopped"),
    failed: (reason: string) => ipcRenderer.send("recorder:failed", reason),
  },

  // Termo de ciencia da gravacao continua de tela (LGPD): o texto exibido sai
  // daqui para a janela, para que o que a pessoa leu seja o mesmo que o hash
  // gravado no aceite.
  sentinelaConsent: {
    accept: (payload: { signerName: string; accepted: boolean }) =>
      ipcRenderer.invoke("recording-consent:accept", payload),
    terms: () => ipcRenderer.invoke("recording-consent:terms"),
    onRequired: (callback: () => void) => {
      ipcRenderer.on("recording-consent-required", () => callback());
    },
  },

  // Event listeners
  onAuthSuccess: (callback: (data: unknown) => void) => {
    ipcRenderer.on("auth-success", (_event, data) => callback(data));
  },
  onAuthError: (callback: (error: string) => void) => {
    ipcRenderer.on("auth-error", (_event, error) => callback(error));
  },
  onRequestStealthPassword: (callback: () => void) => {
    ipcRenderer.on("request-stealth-password", () => callback());
  },
  onUpdateAvailable: (callback: (info: unknown) => void) => {
    ipcRenderer.on("update-available", (_event, info) => callback(info));
  },
});
