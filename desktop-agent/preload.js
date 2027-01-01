"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("sentinelaAPI", {
  getStatus: () => electron.ipcRenderer.invoke("get-status"),
  setAgentKey: (key) => electron.ipcRenderer.invoke("set-agent-key", key),
  toggleStealth: () => electron.ipcRenderer.invoke("toggle-stealth"),
  verifyStealthPassword: (password) => electron.ipcRenderer.invoke("verify-stealth-password", password),
  setStealthPassword: (password) => electron.ipcRenderer.invoke("set-stealth-password", password),
  acknowledgeViolation: (id, reason) => electron.ipcRenderer.invoke("violation:acknowledge", { id, reason }),
  // US-MAC-02: onboarding guiado das permissoes do macOS
  sentinelaOnboarding: {
    pending: () => electron.ipcRenderer.invoke("onboarding:pending"),
    openSettings: (kind) => electron.ipcRenderer.invoke("onboarding:open-settings", kind),
    request: (kind) => electron.ipcRenderer.invoke("onboarding:request", kind),
    close: () => electron.ipcRenderer.invoke("onboarding:close")
  },
  // Live View: o processo principal autoriza e persiste, a janela oculta sinaliza
  sentinelaLiveView: {
    onSignalConfig: (callback) => {
      electron.ipcRenderer.on("live-view:signal-config", (_event, config) => callback(config));
    },
    offer: (payload) => electron.ipcRenderer.invoke("live-view:offer", payload),
    screenSource: () => electron.ipcRenderer.invoke("live-view:screen-source"),
    active: (sessionId) => electron.ipcRenderer.invoke("live-view:active", sessionId),
    metrics: (metrics) => electron.ipcRenderer.invoke("live-view:metrics", metrics),
    ended: (payload) => electron.ipcRenderer.invoke("live-view:ended", payload),
    decide: (decision, reason) => electron.ipcRenderer.invoke("live-view:decide", { decision, reason }),
    stopByUser: () => electron.ipcRenderer.invoke("live-view:stop-by-user"),
    onOverlayState: (callback) => {
      electron.ipcRenderer.on("live-view:overlay-state", (_event, state) => callback(state));
    },
    onEnd: (callback) => {
      electron.ipcRenderer.on("live-view:end", (_event, payload) => callback(payload));
    }
  },
  // Gravacao de tela: a janela oculta (recording-capture.html) captura e o
  // processo principal faz checksum, fila de retry e upload.
  sentinelaRecorder: {
    onConfig: (callback) => {
      electron.ipcRenderer.on("recorder:config", (_event, config) => callback(config));
    },
    onStop: (callback) => {
      electron.ipcRenderer.on("recorder:stop", () => callback());
    },
    chunk: (payload) => electron.ipcRenderer.send("recorder:chunk", payload),
    stopped: () => electron.ipcRenderer.send("recorder:stopped"),
    failed: (reason) => electron.ipcRenderer.send("recorder:failed", reason)
  },
  // Termo de ciencia da gravacao continua de tela (LGPD): o texto exibido sai
  // daqui para a janela, para que o que a pessoa leu seja o mesmo que o hash
  // gravado no aceite.
  sentinelaConsent: {
    accept: (payload) => electron.ipcRenderer.invoke("recording-consent:accept", payload),
    terms: () => electron.ipcRenderer.invoke("recording-consent:terms"),
    onRequired: (callback) => {
      electron.ipcRenderer.on("recording-consent-required", () => callback());
    }
  },
  // Event listeners
  onAuthSuccess: (callback) => {
    electron.ipcRenderer.on("auth-success", (_event, data) => callback(data));
  },
  onAuthError: (callback) => {
    electron.ipcRenderer.on("auth-error", (_event, error) => callback(error));
  },
  onRequestStealthPassword: (callback) => {
    electron.ipcRenderer.on("request-stealth-password", () => callback());
  },
  onUpdateAvailable: (callback) => {
    electron.ipcRenderer.on("update-available", (_event, info) => callback(info));
  }
});
