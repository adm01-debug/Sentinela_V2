import { createContext, useContext, type ReactNode } from "react";
import { useSecurity } from "@/hooks/useSecurity";

type SecurityContextValue = ReturnType<typeof useSecurity>;

const SecurityContext = createContext<SecurityContextValue | null>(null);

/**
 * Instancia `useSecurity` uma unica vez para toda a area autenticada.
 *
 * Cada chamada direta do hook cria um `setInterval` de inatividade proprio,
 * entao `SessionTimeoutGuard` e `SessionTimeoutWarning` rodavam duas copias:
 * no timeout eram dois `signOut()` e dois toasts de "Sessao expirada", e o
 * estado `showIdleWarning` exibido vinha de uma instancia diferente da que
 * controlava o timer.
 */
export function SecurityProvider({ children }: { children: ReactNode }) {
  const security = useSecurity();

  return <SecurityContext.Provider value={security}>{children}</SecurityContext.Provider>;
}

export function useSecurityContext(): SecurityContextValue {
  const context = useContext(SecurityContext);

  if (!context) {
    throw new Error("useSecurityContext deve ser usado dentro de SecurityProvider");
  }

  return context;
}

/**
 * Variante para componentes opcionais (ex.: badge de status no header), que
 * podem ser renderizados fora da area autenticada — em testes ou em telas
 * publicas — sem quebrar a arvore.
 */
export function useOptionalSecurityContext(): SecurityContextValue | null {
  return useContext(SecurityContext);
}
