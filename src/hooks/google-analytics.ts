// Google Analytics 4 (gtag).
//
// Sem VITE_GA_MEASUREMENT_ID nada e enviado: as chamadas continuam validas e
// simplesmente nao fazem efeito, para nao quebrar ambientes sem a tag.

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

let inicializado = false;

function gtagDisponivel(): boolean {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
}

/** Carrega o script do GA4 uma unica vez. Sem ID configurado, nao faz nada. */
export const initGA = (trackingId: string = MEASUREMENT_ID ?? '') => {
  if (!trackingId || inicializado || typeof document === 'undefined') return;
  inicializado = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(trackingId)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer!.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', trackingId, { send_page_view: false });
};

/** Evento de interacao (clique, envio, erro de fluxo). */
export const trackEvent = (event: string, params?: Record<string, unknown>) => {
  if (!MEASUREMENT_ID || !gtagDisponivel()) return;
  window.gtag!('event', event, params ?? {});
};

/** Visualizacao de pagina do SPA. */
export const trackPageView = (path: string) => {
  if (!MEASUREMENT_ID || !gtagDisponivel()) return;
  window.gtag!('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
};
