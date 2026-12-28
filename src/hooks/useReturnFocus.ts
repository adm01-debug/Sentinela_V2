import * as React from "react";

/**
 * Guarda o elemento que tinha o foco quando a janela montou e devolve o foco
 * a ele ao fechar, quando a tela não tratou do assunto.
 */
export function useReturnFocus() {
  const trigger = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    const active = document.activeElement;
    trigger.current =
      active instanceof HTMLElement && active !== document.body ? active : null;
  }, []);

  const restore = React.useCallback((event: Event) => {
    const target = trigger.current;
    if (!target || !target.isConnected) return;
    event.preventDefault();
    target.focus();
  }, []);

  return restore;
}
