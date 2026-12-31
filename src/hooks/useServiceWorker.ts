import { useCallback, useEffect, useState } from "react";
import { APP_SERVICE_WORKER, registerAppServiceWorker } from "@/lib/serviceWorker";

export interface UseServiceWorkerReturn {
  isSupported: boolean;
  isRegistered: boolean;
  isUpdateAvailable: boolean;
  registration: ServiceWorkerRegistration | null;
  register: () => Promise<void>;
  unregister: () => Promise<void>;
  update: () => Promise<void>;
  skipWaiting: () => void;
}

/**
 * Ciclo de vida do service worker unico do app. O registro vive em
 * `src/lib/serviceWorker.ts` (usado tambem por `main.tsx` e pelo push); aqui
 * fica so o que precisa de estado de componente: saber que existe atualizacao
 * esperando e aplicar quando o usuario aceitar.
 */
export function useServiceWorker(swUrl = APP_SERVICE_WORKER): UseServiceWorkerReturn {
  const [isSupported] = useState(
    () => typeof navigator !== "undefined" && "serviceWorker" in navigator
  );
  const [isRegistered, setIsRegistered] = useState(false);
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    if (!isSupported) return;
    let cancelled = false;

    const observar = (reg: ServiceWorkerRegistration) => {
      if (cancelled) return;
      setRegistration(reg);
      setIsRegistered(Boolean(reg.active));
      if (reg.waiting && navigator.serviceWorker.controller) setIsUpdateAvailable(true);

      const aoInstalar = () => {
        const novo = reg.installing;
        if (!novo) return;
        novo.addEventListener("statechange", () => {
          if (novo.state === "installed" && navigator.serviceWorker.controller) {
            setIsUpdateAvailable(true);
          }
        });
      };
      reg.addEventListener("updatefound", aoInstalar);
    };

    navigator.serviceWorker
      .getRegistration()
      .then((existente) => (existente ? observar(existente) : undefined))
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [isSupported]);

  const register = useCallback(async () => {
    const reg = await registerAppServiceWorker();
    if (!reg) return;
    setRegistration(reg);
    setIsRegistered(true);
  }, []);

  const unregister = useCallback(async () => {
    if (!registration) return;
    await registration.unregister();
    setRegistration(null);
    setIsRegistered(false);
    setIsUpdateAvailable(false);
  }, [registration]);

  const update = useCallback(async () => {
    if (registration) await registration.update();
  }, [registration]);

  const skipWaiting = useCallback(() => {
    registration?.waiting?.postMessage({ type: "SKIP_WAITING" });
  }, [registration]);

  // `swUrl` fica no contrato por compatibilidade; o registro sempre usa o
  // caminho unico, porque dois service workers no mesmo escopo nao coexistem.
  void swUrl;

  return {
    isSupported,
    isRegistered,
    isUpdateAvailable,
    registration,
    register,
    unregister,
    update,
    skipWaiting,
  };
}

export default useServiceWorker;
