import * as React from "react";

const FOCUSABLE_SELECTOR = "button, [role='button'], a[href], input, select, textarea, [tabindex]";
const WINDOW_SELECTOR = "[role='dialog'], [role='alertdialog']";
const CAPTURE_EVENTS = ["pointerdown", "mousedown", "click", "keydown"] as const;
const CAPTURE_OPTIONS: AddEventListenerOptions = { capture: true };
/** Tempo entre o clique e a janela montar; acima disso a mudança veio de outro caminho. */
const OPENER_WINDOW_MS = 1000;

let opener: HTMLElement | null = null;
let openerAt = 0;
let listenersInstalled = false;

function rememberOpener(event: Event) {
  const target = event.target;
  if (!(target instanceof HTMLElement) || !target.isConnected) return;
  // Cliques dentro de uma janela aberta (ex.: Esc, botão de fechar) não são gatilho.
  if (target.closest(WINDOW_SELECTOR)) return;
  opener = target;
  openerAt = Date.now();
}

/**
 * Chamado pela raiz da página: guarda qual elemento abriu a janela.
 *
 * O autoFocus da janela roda antes dos efeitos de render dos componentes de
 * conteúdo, então a captura precisa acontecer antes de a janela montar.
 */
export function useOpenerTracking() {
  React.useEffect(() => {
    if (listenersInstalled || typeof document === "undefined") return;
    listenersInstalled = true;
    for (const type of CAPTURE_EVENTS) {
      document.addEventListener(type, rememberOpener, CAPTURE_OPTIONS);
    }
    return () => {
      listenersInstalled = false;
      for (const type of CAPTURE_EVENTS) {
        document.removeEventListener(type, rememberOpener, CAPTURE_OPTIONS);
      }
    };
  }, []);
}

function resolveTrigger() {
  if (!opener || !opener.isConnected) return null;
  if (Date.now() - openerAt > OPENER_WINDOW_MS) return null;
  return opener.closest<HTMLElement>(FOCUSABLE_SELECTOR) ?? opener;
}

/**
 * Devolve o foco ao elemento que abriu a janela quando ela fecha.
 *
 * Use como `onCloseAutoFocus` do conteúdo (Dialog/Sheet/AlertDialog).
 */
export function useReturnFocus() {
  return (event: Event) => {
    const target = resolveTrigger();
    if (!target) return;
    // O focus scope do Radix roda antes deste callback; devolver o foco é nosso.
    event.preventDefault();
    target.focus();
  };
}
