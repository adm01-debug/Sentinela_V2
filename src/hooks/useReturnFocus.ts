import * as React from "react";

const FOCUSABLE =
  "button, [role='button'], a[href], input, select, textarea, [tabindex]";

function getActiveElement(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const active = document.activeElement;
  return active instanceof HTMLElement && active !== document.body ? active : null;
}

/**
 * Guarda o elemento que abriu a janela e devolve o foco a ele ao fechar.
 *
 * O autoFocus da janela roda antes dos efeitos de layout, então o foco precisa
 * ser lido no clique anterior; o efeito cobre a janela aberta sem clique.
 */
export function useReturnFocus() {
  const trigger = React.useRef<HTMLElement | null>(null);

  React.useLayoutEffect(() => {
    if (trigger.current) return;
    trigger.current = getActiveElement();
  }, []);

  React.useEffect(() => {
    const capture = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const clickable = target.closest<HTMLElement>(FOCUSABLE);
      if (clickable && clickable.isConnected) trigger.current = clickable;
    };
    document.addEventListener("pointerdown", capture, true);
    document.addEventListener("click", capture, true);
    document.addEventListener("keydown", capture, true);
    return () => {
      document.removeEventListener("pointerdown", capture, true);
      document.removeEventListener("click", capture, true);
      document.removeEventListener("keydown", capture, true);
    };
  }, []);

  const restore = React.useCallback((event: Event) => {
    const target = trigger.current;
    if (!target || !target.isConnected) return;
    event.preventDefault();
    target.focus();
  }, []);

  return restore;
}
