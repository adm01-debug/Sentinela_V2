import { useSecurityContext } from "@/providers/SecurityProvider";
import { SessionTimeoutWarning } from "@/components/security/SessionTimeoutWarning";
import { useAuth } from "@/hooks/useAuth";

const WARNING_SECONDS = 5 * 60;

/**
 * Monta o aviso de inatividade e o auto-logout em toda a area autenticada.
 * Sem este componente o hook `useSecurity` nunca rodava e ninguem era
 * desconectado por inatividade, apesar de o `session_timeout` existir no banco.
 */
export function SessionTimeoutGuard() {
  const { isAuthenticated } = useAuth();
  const { updateActivity } = useSecurityContext();

  if (!isAuthenticated) return null;

  return <SessionTimeoutWarning countdownSeconds={WARNING_SECONDS} onExtend={updateActivity} />;
}
