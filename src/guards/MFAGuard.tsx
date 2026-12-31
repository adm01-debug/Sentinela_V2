import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BrandedSplash } from "@/components/ui/LoadingSpinner";
import { MFAVerify } from "@/components/MFAVerify";
import { MFAEnroll } from "@/components/MFAEnroll";
import { useAppConfig } from "@/hooks/useAppConfig";
import { useAuth } from "@/providers/AuthProvider";
import { logger } from "@/lib/logger";

interface MFAGuardProps {
  children: ReactNode;
}

type Gate = "checking" | "open" | "challenge" | "enroll";

/** Prazo para o administrador cadastrar o fator depois de a chave ser ligada (D17). */
const ENROLL_GRACE_DAYS = 7;
const ENROLL_GRACE_MS = ENROLL_GRACE_DAYS * 24 * 60 * 60 * 1000;

type Decision = { gate: Gate; graceExpired: boolean };

/** Decide o que mostrar sem tocar em estado: usado no efeito e ao concluir o cadastro. */
async function decideGate(
  mfaRequired: boolean,
  isAdmin: boolean,
  configUpdatedAt: string | null | undefined
): Promise<Decision> {
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) {
    logger.error("Failed to read assurance level:", error);
    return { gate: "open", graceExpired: true };
  }
  const needsSecondFactor = data?.nextLevel === "aal2" && data?.currentLevel !== "aal2";
  if (needsSecondFactor) return { gate: "challenge", graceExpired: true };

  if (mfaRequired && isAdmin) {
    const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
    if (factorsError) {
      logger.error("Failed to list MFA factors:", factorsError);
      return { gate: "open", graceExpired: true };
    }
    const hasVerifiedFactor = (factors?.totp ?? []).some(
      (f) => f.status === undefined || f.status === "verified"
    );
    if (!hasVerifiedFactor) {
      const updatedAt = configUpdatedAt ? new Date(configUpdatedAt).getTime() : NaN;
      const inGrace = Number.isFinite(updatedAt) && Date.now() - updatedAt < ENROLL_GRACE_MS;
      return { gate: "enroll", graceExpired: !inGrace };
    }
  }
  return { gate: "open", graceExpired: true };
}

/**
 * Exige o segundo fator quando a conta tem MFA cadastrado.
 *
 * `getAuthenticatorAssuranceLevel` devolve `nextLevel: 'aal2'` exatamente quando
 * existe fator verificado na conta e a sessao atual so passou pelo primeiro
 * fator. Sem este guard o fator cadastrado em Configuracoes > Seguranca nao
 * bloqueava nada: qualquer senha valida entrava no sistema.
 *
 * Alem disso, quando o dono liga `app_config.mfa_required` (E046/D17), o
 * administrador sem fator verificado e levado ao cadastro do autenticador.
 * Dentro dos 7 dias seguintes a ligacao (ultima alteracao do app_config) ele ve
 * um aviso com o cadastro e pode cancelar e seguir; depois do prazo o cadastro
 * e obrigatorio e cancelar encerra a sessao. Usuario comum nunca e afetado. A
 * chave nasce desligada.
 *
 * Falha aberta de proposito: se a Auth API nao responder, o usuario segue para o
 * app. Prender todo mundo fora por indisponibilidade do provedor seria pior do
 * que o risco que o guard cobre, e o RLS continua valendo.
 */
export function MFAGuard({ children }: MFAGuardProps) {
  const [gate, setGate] = useState<Gate>("checking");
  const [graceExpired, setGraceExpired] = useState(true);
  const { config, isLoading: configLoading } = useAppConfig();
  const { user, isLoading: authLoading, isRoleLoading } = useAuth();
  const mfaRequired = config?.mfaRequired === true;
  const isAdmin = user?.isAdmin === true;
  const configUpdatedAt = config?.updatedAt ?? null;

  useEffect(() => {
    if (configLoading || authLoading || isRoleLoading) return;
    let cancelled = false;
    (async () => {
      try {
        const decision = await decideGate(mfaRequired, isAdmin, configUpdatedAt);
        if (cancelled) return;
        setGraceExpired(decision.graceExpired);
        setGate(decision.gate);
      } catch (err) {
        if (cancelled) return;
        logger.error("Failed to read assurance level:", err);
        setGate("open");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [configLoading, authLoading, isRoleLoading, mfaRequired, isAdmin, configUpdatedAt]);

  if (gate === "checking") {
    return <BrandedSplash />;
  }

  if (gate === "challenge") {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <MFAVerify onVerified={() => setGate("open")} />
      </div>
    );
  }

  if (gate === "enroll") {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-lg space-y-4">
          {!graceExpired ? (
            <div className="border-warning/50 bg-background rounded-lg border p-4 text-sm">
              <p className="font-medium">Seu acesso de administrador exige a verificacao em duas etapas.</p>
              <p className="text-muted-foreground mt-1">
                Cadastre o aplicativo autenticador agora. Voce tem {ENROLL_GRACE_DAYS} dias para
                concluir; depois disso o cadastro e obrigatorio para entrar.
              </p>
            </div>
          ) : (
            <div className="bg-background rounded-lg border p-4 text-sm">
              <p className="font-medium">Cadastro da verificacao em duas etapas obrigatorio</p>
              <p className="text-muted-foreground mt-1">
                A exigencia foi ligada pelo administrador e o prazo terminou. Cadastre o aplicativo
                autenticador para continuar.
              </p>
            </div>
          )}
          <MFAEnroll
            onEnrolled={async () => {
              setGate("checking");
              const decision = await decideGate(mfaRequired, isAdmin, configUpdatedAt);
              setGraceExpired(decision.graceExpired);
              setGate(decision.gate);
            }}
            onCancel={() => (graceExpired ? supabase.auth.signOut() : setGate("open"))}
          />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
