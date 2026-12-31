import { useCallback } from "react";
import { useServiceWorker } from "@/hooks/useServiceWorker";

/**
 * Aviso de versao nova do app. Sem ele, o service worker fica em `waiting` e o
 * usuario continua na versao antiga ate fechar todas as abas; com ele a troca
 * acontece quando o usuario aceita.
 */
export function ServiceWorkerUpdateNotice() {
  const { isUpdateAvailable, skipWaiting } = useServiceWorker();

  const aplicar = useCallback(() => {
    skipWaiting();
    // Recarrega depois de o worker novo assumir o controle da pagina.
    navigator.serviceWorker?.addEventListener("controllerchange", () => window.location.reload(), {
      once: true,
    });
    // Fallback: se o controllerchange nao vier, nao deixa o usuario travado.
    window.setTimeout(() => window.location.reload(), 1500);
  }, [skipWaiting]);

  if (!isUpdateAvailable) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-border bg-card z-overlay fixed inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-md border px-4 py-3 shadow-lg sm:inset-x-auto sm:right-4 sm:bottom-4 sm:max-w-sm"
    >
      <p className="text-foreground text-sm">Nova versão do Sentinela disponível.</p>
      <button
        type="button"
        onClick={aplicar}
        className="bg-primary text-primary-foreground shrink-0 rounded-md px-3 py-1.5 text-sm font-medium"
      >
        Atualizar
      </button>
    </div>
  );
}

export default ServiceWorkerUpdateNotice;
