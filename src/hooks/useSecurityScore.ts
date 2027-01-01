import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface SecurityCheck {
  id: string;
  name: string;
  weight: number;
  passed: boolean;
  description?: string;
}

const EMPTY_CHECKS: SecurityCheck[] = [];

/** Fator de 2FA confirmado na conta atual (o mesmo que o desafio MFA exige). */
async function mfaFatoresVerificados(): Promise<boolean> {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) return false;
  const todos = [...(data?.totp ?? []), ...(data?.phone ?? [])];
  return todos.some((f) => f.status === "verified");
}

export function useSecurityScore() {
  const query = useQuery({
    queryKey: ["security-score"],
    queryFn: async (): Promise<SecurityCheck[]> => {
      // Só entra aqui o controle que o agente respeita: RBAC, MFA de verdade
      // (fator verificado na conta — uma tabela de WebAuthn sem uso não contava),
      // política ativa e auditoria. Bloqueio por IP/região saiu: o interruptor
      // não barra nada no login/API.
      const [rlsRoles, mfa, policies, auditLog] = await Promise.all([
        supabase.from("user_roles").select("id", { count: "exact", head: true }),
        mfaFatoresVerificados(),
        supabase
          .from("security_policies")
          .select("id", { count: "exact", head: true })
          .eq("enabled", true),
        supabase.from("settings_audit_log").select("id", { count: "exact", head: true }),
      ]);

      return [
        {
          id: "rbac",
          name: "RBAC Configurado",
          weight: 25,
          passed: (rlsRoles.count ?? 0) > 0,
          description: "Roles e permissões atribuídas",
        },
        {
          id: "mfa",
          name: "MFA Habilitado",
          weight: 30,
          passed: mfa,
          description: "Autenticação multi-fator configurada",
        },
        {
          id: "policies",
          name: "Políticas de Segurança",
          weight: 20,
          passed: (policies.count ?? 0) > 0,
          description: "Políticas ativas configuradas",
        },
        {
          id: "audit",
          name: "Log de Auditoria",
          weight: 25,
          passed: (auditLog.count ?? 0) > 0,
          description: "Ações administrativas registradas",
        },
      ];
    },
    staleTime: 120_000,
  });

  const checks = query.data ?? EMPTY_CHECKS;

  const { score, level } = useMemo(() => {
    const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0);
    const passedWeight = checks.filter((c) => c.passed).reduce((sum, c) => sum + c.weight, 0);
    const score = totalWeight > 0 ? Math.round((passedWeight / totalWeight) * 100) : 0;
    const level =
      score >= 80 ? "excellent" : score >= 60 ? "good" : score >= 40 ? "fair" : "critical";
    return { score, level };
  }, [checks]);

  const passedChecks = useMemo(() => checks.filter((c) => c.passed), [checks]);
  const failedChecks = useMemo(() => checks.filter((c) => !c.passed), [checks]);

  return {
    score,
    level,
    checks,
    passedChecks,
    failedChecks,
    totalChecks: checks.length,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export default useSecurityScore;
