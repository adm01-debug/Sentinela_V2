import { memo, useState, useCallback } from 'react';
import { KeyboardShortcutsDialog } from '@/components/KeyboardShortcutsDialog';
import { useGlobalShortcuts } from '@/hooks/useGlobalShortcuts';

/**
 * Registra os atalhos globais e abre a lista com `Shift+?`.
 *
 * A apresentacao vive em `KeyboardShortcutsDialog`, que consome a mesma lista
 * registrada aqui: um unico modal, com os atalhos que existem de fato.
 */
export const KeyboardShortcutsProvider = memo(function KeyboardShortcutsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const shortcuts = useGlobalShortcuts(toggle);

  return (
    <>
      {children}
      <KeyboardShortcutsDialog open={open} onOpenChange={setOpen} shortcuts={shortcuts} />
    </>
  );
});
