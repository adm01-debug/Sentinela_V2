/**
 * Um unico service worker cobre o app inteiro: cache de assets, HTML
 * network-first com fallback para offline.html, Web Push e clique na notificacao.
 * Dois SW no mesmo escopo nao coexistem, por isso o caminho e exportado aqui em
 * vez de repetido em cada chamador.
 */
export const APP_SERVICE_WORKER = "/sw-enhanced.js";

export async function registerAppServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register(APP_SERVICE_WORKER, { scope: "/" });
  } catch {
    // Registro indisponivel (HTTP, navegador sem suporte): o app segue sem cache.
    return null;
  }
}
