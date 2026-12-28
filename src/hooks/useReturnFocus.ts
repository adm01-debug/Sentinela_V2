import * as React from "react";

const FOCUSABLE =
  "button, [role='button'], a[href], input, select, textarea, [tabindex]";
const CAPTURE_EVENTS = ["pointerdown", "mousedown", "click", "keydown"] as const;
const captureOptions: AddEventListenerOptions = { capture: true };

let opener: HTMLElement | null = null;
let listening = false;

function rememberOpener(event: Event) {
  const target = event.target;
  if (!(target instanceof HTMLElement) || !target.isConnected) return;
  opener = target.closest<HTMLElement>(FOCUSABLE) ?? target;
  console.log("CAPTURE", event.type, opener.tagName);
}

/** Chamado pela raiz da página: os cliques dela abrem as janelas. */
export function useOpenerTracking() {
  React.useEffect(() => {
    if (listening || typeof document === "undefined") return;
    listening = true;
    for (const type of CAPTURE_EVENTS) {
      document.addEventListener(type, rememberOpener, captureOptions);
    }
    return () => {
      listening = false;
      for (const type of CAPTURE_EVENTS) {
        document.removeEventListener(type, rememberOpener, captureOptions);
      }
    };
  }, []);
}

/**
 * Guarda o elemento que abriu a janela e devolve o foco a ele ao fechar.
 *
 * O autoFocus da janela roda antes dos efeitos de render, então a captura vem de
 * useOpenerTracking na raiz; o efeito cobre a janela aberta sem clique.
 */
export function useReturnFocus() {
  const trigger = React.useRef<HTMLElement | null>(null);

  React.useLayoutEffect(() => {
    const active = document.activeElement;
    console.log("LAYOUT", opener?.tagName, active.tagName);
    trigger.current =
      opener && opener.isConnected
        ? opener
        : active instanceof HTMLElement && active !== document.body
          ? active
          : null;
  }, []);

  return React.useCallback((event: Event) => {
    const target = trigger.current;
    console.log("RESTORE", target?.tagName, target?.isConnected);
    if (!target || !target.isConnected) return;
    event.preventDefault();
    target.focus();
  }, []);
}
