// Browser utilities

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textArea);
    }
  }
}

/**
 * Download file from blob or URL
 */
export function downloadFile(content: Blob | string, filename: string): void {
  const blob = typeof content === 'string' 
    ? new Blob([content], { type: 'text/plain' })
    : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Get URL query params as object
 */
export function getQueryParams(): Record<string, string> {
  const params = new URLSearchParams(window.location.search);
  const result: Record<string, string> = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

/**
 * Falso no servidor (SSR/testes sem window).
 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Verdadeiro em runtime sem window.
 */
export function isServer(): boolean {
  return !isBrowser();
}

/**
 * Tamanho da janela; zeros fora do navegador.
 */
export function getViewport(): { width: number; height: number } {
  if (!isBrowser()) return { width: 0, height: 0 };
  return { width: window.innerWidth, height: window.innerHeight };
}

/**
 * Posicao de rolagem atual.
 */
export function getScrollPosition(): { x: number; y: number } {
  if (!isBrowser()) return { x: 0, y: 0 };
  return { x: window.scrollX, y: window.scrollY };
}

/**
 * Conectividade do navegador; assume online fora dele.
 */
export function isOnline(): boolean {
  if (!isBrowser() || typeof navigator === 'undefined') return true;
  return navigator.onLine;
}

/**
 * Idioma configurado no navegador.
 */
export function getLanguage(): string {
  if (typeof navigator === 'undefined') return 'pt-BR';
  return navigator.language;
}

/**
 * Abre a URL em aba nova com noopener/noreferrer.
 */
export function openInNewTab(url: string): void {
  if (!isBrowser()) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Baixa uma URL remota sem sair da pagina.
 */
export function downloadUrl(url: string, filename?: string): void {
  if (!isBrowser()) return;
  const link = document.createElement('a');
  link.href = url;
  if (filename) link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export interface BrowserInfo {
  name: string;
  version: string;
  os: string;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

/**
 * Navegador, versao, sistema e formato do dispositivo pelo user agent.
 */
export function getBrowserInfo(): BrowserInfo {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  let name = 'Unknown';
  let version = '';

  if (ua.includes('Firefox/')) {
    name = 'Firefox';
    version = ua.match(/Firefox\/(\d+\.\d+)/)?.[1] || '';
  } else if (ua.includes('Edg/')) {
    name = 'Edge';
    version = ua.match(/Edg\/(\d+\.\d+)/)?.[1] || '';
  } else if (ua.includes('Chrome/')) {
    name = 'Chrome';
    version = ua.match(/Chrome\/(\d+\.\d+)/)?.[1] || '';
  } else if (ua.includes('Safari/') && !ua.includes('Chrome')) {
    name = 'Safari';
    version = ua.match(/Version\/(\d+\.\d+)/)?.[1] || '';
  } else if (ua.includes('MSIE') || ua.includes('Trident/')) {
    name = 'Internet Explorer';
    version = ua.match(/(?:MSIE |rv:)(\d+\.\d+)/)?.[1] || '';
  }

  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isTablet = /iPad|Android(?!.*Mobile)/i.test(ua);

  let os = 'Unknown';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Linux')) os = 'Linux';
  else if (ua.includes('Android')) os = 'Android';
  else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';

  return { name, version, os, isMobile, isTablet, isDesktop: !isMobile && !isTablet };
}

/**
 * Recursos de plataforma disponiveis neste navegador.
 *
 * `unknown` devolve false em vez de estourar fora do navegador.
 */
export function supportsFeature(feature: string): boolean {
  if (!isBrowser()) return false;

  const features: Record<string, () => boolean> = {
    webgl: () => !!document.createElement('canvas').getContext('webgl'),
    webgl2: () => !!document.createElement('canvas').getContext('webgl2'),
    webp: () => document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp'),
    serviceworker: () => 'serviceWorker' in navigator,
    push: () => 'PushManager' in window,
    notification: () => 'Notification' in window,
    geolocation: () => 'geolocation' in navigator,
    websocket: () => 'WebSocket' in window,
    indexeddb: () => 'indexedDB' in window,
    localstorage: () => { try { return !!localStorage; } catch { return false; } },
    sessionstorage: () => { try { return !!sessionStorage; } catch { return false; } },
    clipboard: () => 'clipboard' in navigator,
    share: () => 'share' in navigator,
    vibration: () => 'vibrate' in navigator,
    bluetooth: () => 'bluetooth' in navigator,
    usb: () => 'usb' in navigator,
    mediadevices: () => 'mediaDevices' in navigator,
    speechrecognition: () => 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window,
    touchevents: () => 'ontouchstart' in window,
    pointerevents: () => 'PointerEvent' in window,
  };

  return features[feature]?.() ?? false;
}

/**
 * Rola a pagina suavemente; opcoes extras permitem ir direto a um ponto.
 */
export function scrollTo(options: ScrollToOptions): void {
  if (!isBrowser()) return;
  window.scrollTo({ behavior: 'smooth', ...options });
}

/**
 * Volta ao topo.
 */
export function scrollToTop(): void {
  scrollTo({ top: 0 });
}

/**
 * Rola ate o elemento, respeitando um deslocamento (cabecalho fixo).
 */
export function scrollToElement(element: HTMLElement, offset = 0): void {
  if (!isBrowser()) return;
  const rect = element.getBoundingClientRect();
  scrollTo({ top: rect.top + getScrollPosition().y - offset });
}
