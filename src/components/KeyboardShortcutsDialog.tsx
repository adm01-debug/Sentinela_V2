import { memo } from 'react';
import { Keyboard } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  formatShortcutKey,
  groupShortcuts,
  type KeyboardShortcut,
} from '@/hooks/useGlobalShortcuts';

interface KeyboardShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shortcuts: KeyboardShortcut[];
}

/**
 * Lista os atalhos registrados por `useGlobalShortcuts`.
 *
 * Antes tinha uma lista propria, com atalhos que nao existiam (`Cmd+K` para uma
 * paleta de comandos sem atalho e `Cmd+B` para recolher a sidebar, que nao tem
 * handler) e sem os atalhos reais de navegacao (`Alt+D/E/A/R/S`). Tambem
 * registrava seu proprio listener de `Shift+?`, entao o modal do
 * `KeyboardShortcutsProvider` e este abriam juntos.
 */
export const KeyboardShortcutsDialog = memo(function KeyboardShortcutsDialog({
  open,
  onOpenChange,
  shortcuts,
}: KeyboardShortcutsDialogProps) {
  const grouped = groupShortcuts(shortcuts);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Keyboard className="text-primary h-5 w-5" />
            Atalhos do Teclado
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-muted-foreground mb-2.5 text-xs font-semibold uppercase tracking-wider">
                {category}
              </h4>
              <div className="space-y-2">
                {items.map((shortcut) => (
                  <div
                    key={formatShortcutKey(shortcut)}
                    className="flex items-center justify-between py-1.5"
                  >
                    <span className="text-foreground text-sm">{shortcut.description}</span>
                    <kbd className="bg-muted text-muted-foreground inline-flex h-6 min-w-[24px] items-center justify-center rounded border px-1.5 text-[11px] font-medium">
                      {formatShortcutKey(shortcut)}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground border-t pt-2 text-center text-xs">
          Pressione{' '}
          <kbd className="bg-muted text-muted-foreground mx-0.5 inline-flex h-5 items-center rounded border px-1 text-[10px] font-medium">
            Shift
          </kbd>
          <kbd className="bg-muted text-muted-foreground mx-0.5 inline-flex h-5 items-center rounded border px-1 text-[10px] font-medium">
            ?
          </kbd>{' '}
          para abrir/fechar
        </p>
      </DialogContent>
    </Dialog>
  );
});

export default KeyboardShortcutsDialog;
