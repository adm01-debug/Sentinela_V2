import * as React from "react";

const FOCUSABLE =
  "button, [role='button'], a[href], input, select, textarea, [tabindex]";

const captureOptions: AddEventListenerOptions = { capture: true };

function rememberOpener(event: Event) {
  // O gatilho registrado só é reescrito por um evento que o leva a abrir a janela.
  if (event.target === null) return;
  const target = event.target as HTMLElement;
  if (!(target instanceof HTMLElement) || !target.isConnected) return;
  const opener = target.closest<HTMLElement>(FOCUSABLE) ?? target;
  openerDataset(opener);
}

function openerDataset(opener: HTMLElement) {
  windowRef.opener = opener;
}

const windowRef: { opener: HTMLElement | null } = { opener: null };

let listening = false;

function startListening() {
  if (listening || typeof document === "undefined") return;
  listening = true;
  document.addEventListener("pointerdown", rememberOpener, captureOptions);
  document.addEventListener("click", rememberOpener, captureOptions);
  document.addEventListener("keydown", rememberOpener, captureOptions);
}

function stopListening() {
  if (!listening || typeof document === "undefined") return;
  listening = false;
  document.removeEventListener("pointerdown", rememberOpener, captureOptions);
  document.removeEventListener("click", rememberOpener, captureOptions);
  document.removeEventListener("keydown", rememberOpener, captureOptions);
}

let openCount = 0;

/**
 * Guarda o elemento que abriu a janela e devolve o foco a ele ao fechar.
 *
 * O autoFocus da janela roda antes dos efeitos de layout, então o foco é lido no
 * clique ou na tecla que abriu; o efeito cobre a janela aberta por outro caminho.
 */
export function useReturnFocus() {
  const trigger = React.useRef<HTMLElement | null>(null);

  React.useLayoutEffect(() => {
    openCount += 1;
    windowRef.snapshot = windowRef.opener ?? (document.activeElement as HTMLElement | null);
    startListening();
    return () => {
      openCount -= 1;
      if (openCount === 0) {
        stopListening();
        windowRef.opener = null;
        windowRef.snapshot = null;
      }
    };
  }, []);

  return React.useCallback((event: Event) => {
    const target = windowRef.snapshot ?? trigger.current;
    if (!target || !target.isConnected) return;
    event.preventDefault();
    target.focus();
  }, []);
}
