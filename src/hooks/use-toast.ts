/**
 * Ponte entre a API do antigo `useToast` e o `sonner`.
 *
 * O sistema temia duas filas de aviso independentes: o `sonner` (montado pelo
 * `AppProviders`) e a fila de `@/hooks/use-toast`, renderizada so pelo
 * `ui/toaster`. Agora existe uma so: `toast()` e `useToast().toast` chamam o
 * `sonner` e o `<Toaster />` dele e o unico que desenha. `toasts`/`dismiss`
 * continuam atendendo quem so lia a lista.
 */
import * as React from "react";

import { toast as sonnerToast } from "@/components/ui/sonner";

export type ToastVariant = "default" | "destructive" | "success" | "warning" | "info";

export type ToastActionElement = React.ReactElement<{ altText?: string }>;

export type ToastProps = {
  title?: React.ReactNode;
  description?: React.ReactNode;
  variant?: ToastVariant;
  action?: ToastActionElement;
  duration?: number;
  className?: string;
};

export type ToastResult = {
  id: string | number;
  dismiss: () => void;
  update: (props: Partial<ToastProps>) => void;
};

const textOf = (value: React.ReactNode): string => (typeof value === "string" ? value : "");

export function toast({ title, description, variant = "default", action, duration }: ToastProps): ToastResult {
  const message = textOf(title) || textOf(description);
  const options = { description: textOf(description) && textOf(title) ? textOf(description) : undefined, action, duration };

  const id =
    variant === "destructive"
      ? sonnerToast.error(message, options)
      : variant === "success"
        ? sonnerToast.success(message, options)
        : variant === "warning"
          ? sonnerToast.warning(message, options)
          : variant === "info"
            ? sonnerToast.info(message, options)
            : sonnerToast(message, options);

  return {
    id,
    dismiss: () => sonnerToast.dismiss(id),
    update: (props) => {
      const next = textOf(props.title) || textOf(props.description);
      if (next) sonnerToast(next, { id, description: textOf(props.description) || undefined });
    },
  };
}

/** Mantido para quem so lia a lista; o `sonner` controla o ciclo de vida sozinho. */
export function useToast() {
  return {
    toasts: [] as Array<ToastProps & { id: string | number }>,
    toast,
    dismiss: (toastId?: string | number) => sonnerToast.dismiss(toastId),
  };
}
