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
