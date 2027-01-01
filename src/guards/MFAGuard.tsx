import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BrandedSplash } from "@/components/ui/LoadingSpinner";
import { MFAVerify } from "@/components/MFAVerify";
import { MFAEnroll } from "@/components/MFAEnroll";
import { useAuth } from "@/hooks/useAuth";
import { logger } from "@/lib/logger";

interface MFAGuardProps {
  children: ReactNode;
}

type Gate = "checking" | "open" | "challenge" | "enroll" | "enroll-warning";

/** Prazo de tolerancia para o administrador cadastrar o fator depois que a chave e ligada. */
export const MFA_ENFORCE_GRACE_DAYS = 7;

const MS_POR_DIA = 86_400_000;

/**
 * Validade do aviso de cadastro: conta 7 dias a partir do momento em que o
 * administrador entra sem fator. O Supabase nao guarda "quando a chave foi
 * ligada", entao o inicio da contagem fica no navegador; depois do prazo o
 * cadastro passa a ser obrigatorio e o aviso perde a validade.
 */
function inicioDaGraca(userId: string, now: number): number {
  const chave = `mfa_required_desde:${userId}`;
  try {
    const guardado = Number(localStorage.getItem(chave));
    if (Number.isFinite(guardado) && guardado > 0) return guardado;
    localStorage.setItem(chave, String(now));
  } catch {
    // sem storage: trata como recem-ligado (aviso hoje, cobranca depois)
  }
  return now;
}

function dentroDoPrazo(userId: string, now: number): boolean {
  return now - inicioDaGraca(userId, now) < MFA_ENFORCE_GRACE_DAYS * MS_POR_DIA;
}

/** Interruptor global `app_config.mfa_required` (Configuracoes > Administracao e Seguranca). */
async function lerMfaObrigatorio(): Promise<boolean> {
  const { data, error } = await supabase.from("app_config").select("mfa_required").maybeSingle();
  if (error) throw error;
  return (data as { mfa_required?: boolean | null } | null)?.mfa_required === true;
}

export function MFAGuard({ children }: MFAGuardProps) {
  const [gate, setGate] = useState<Gate>("checking");
  const { user, isLoading: authLoading, isRoleLoading } = useAuth();
  const isAdmin = user?.isAdmin === true || user?.role === "admin";
  const userId = user?.id ?? null;

  useEffect(() => {
    if (authLoading || isRoleLoading) return;
    let cancelled = false;

    (async () => {
      try {
        const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (cancelled) return;
        if (error) {
          logger.error("Failed to read assurance level:", error);
          setGate("open");
          return;
        }
        const needsSecondFactor = data?.nextLevel === "aal2" && data?.currentLevel !== "aal2";
        if (needsSecondFactor) {
          setGate("challenge");
          return;
        }

        // Segundo fator obrigatorio so pesa para administrador sem fator
        // verificado: usuario comum e quem ja tem fator seguem como antes.
        if (!isAdmin || !userId || data?.currentLevel === "aal2") {
          setGate("open");
          return;
        }
        const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors();
        if (cancelled) return;
        if (factorsError) {
          logger.error("Failed to list MFA factors:", factorsError);
          setGate("open");
          return;
        }
        const temFator = (factors?.totp ?? []).some((f) => f.status === "verified");
        if (temFator) {
          setGate("open");
          return;
        }
        const obrigatorio = await lerMfaObrigatorio();
        if (cancelled) return;
        if (!obrigatorio) {
          setGate("open");
          return;
        }
        setGate(dentroDoPrazo(userId, Date.now()) ? "enroll-warning" : "enroll");
      } catch (err) {
        if (cancelled) return;
        logger.error("Failed to read assurance level:", err);
        setGate("open");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isRoleLoading, isAdmin, userId]);

  if (authLoading || isRoleLoading || gate === "checking") {
    return <BrandedSplash />;
  }

  if (gate === "challenge") {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <MFAVerify onVerified={() => setGate("open")} />
      </div>
    );
  }

  if (gate === "enroll-warning") {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <div className="border-warning/40 bg-card w-full max-w-md space-y-3 rounded-lg border p-6">
          <h1 className="text-lg font-semibold">Proteja sua conta de administrador</h1>
          <p className="text-muted-foreground text-sm">
            A empresa exige a verificacao em duas etapas para administradores. Voce tem{" "}
            {MFA_ENFORCE_GRACE_DAYS} dias para cadastrar o aplicativo autenticador; depois desse
            prazo o acesso fica bloqueado ate o cadastro. Perdeu o aparelho? Veja a recuperacao
            em Configuracoes &gt; Seguranca.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm"
              onClick={() => setGate("enroll")}
            >
              Cadastrar agora
            </button>
            <button
              type="button"
              className="rounded-md border px-4 py-2 text-sm"
              onClick={() => setGate("open")}
            >
              Continuar por enquanto
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gate === "enroll") {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <MFAEnroll onEnrolled={() => setGate("open")} onCancel={() => setGate("open")} />
      </div>
    );
  }

  return <>{children}</>;
}
