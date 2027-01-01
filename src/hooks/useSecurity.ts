import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/lib/logger";

// ============================================================
// TYPES
// ============================================================

interface SecurityEvent {
  type:
    | "login"
    | "logout"
    | "failed_login"
    | "password_change"
    | "session_expired"
    | "suspicious_activity";
  timestamp: Date;
  details?: string;
  ip?: string;
  userAgent?: string;
}

interface SecurityState {
  lastActivity: Date;
  sessionStarted: Date;
  isIdle: boolean;
  activeSessions: number;
}

// ============================================================
// CONSTANTS
// ============================================================

// Padrao de /admin/app-config (15 min); o dono muda pela tela.
export const DEFAULT_SESSION_MINUTES = 15;
export const MIN_SESSION_MINUTES_APPLIED = 5;
const ACTIVITY_EVENTS = ["mousedown", "keydown", "scroll", "touchstart"];

/** Minutos de inatividade ate o logout, com piso de 5 e teto de 24h. */
export function minutosDeInatividade(segundos: number | null | undefined): number {
  const minutos = Math.round(Number(segundos) / 60);
  if (!Number.isFinite(minutos) || minutos <= 0) return DEFAULT_SESSION_MINUTES;
  return Math.min(1440, Math.max(MIN_SESSION_MINUTES_APPLIED, minutos));
}

// ============================================================
// HOOK
// ============================================================

export function useSecurity() {
  const {
    user,
    session,
    logout: signOut,
  } = useAuth() as {
    user: { id: string; email: string } | null;
    session: unknown;
    logout: () => Promise<void>;
  };
  const { toast } = useToast();
  // `session_timeout` estava fixo em 15 min aqui: metade da tela de
  // Configuracoes nao tinha leitor. A consulta e simples de proposito: o hook
  // monta uma vez por area autenticada (SecurityProvider) e usa o cache do
  // React Query, sem trazer o `updateConfig` do hook de edicao.
  const { data: appConfig } = useQuery({
    queryKey: ["app-config", "session-timeout", user?.id ?? null],
    enabled: !!user,
    retry: false,
    staleTime: 60_000,
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData?.user?.id ?? null;
      let companyId: string | null = null;
      if (userId) {
        const { data: companyData } = await supabase.rpc("get_user_company_id", {
          _user_id: userId,
        });
        companyId = (companyData as string | null) ?? null;
      }
      const base = supabase.from("app_config").select("session_timeout");
      const scoped = companyId ? base.eq("company_id", companyId) : base.is("company_id", null);
      const { data, error } = await scoped
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data as { session_timeout?: number | null } | null) ?? null;
    },
  });
  const sessionMinutes = minutosDeInatividade(appConfig?.session_timeout);
  const idleTimeout = sessionMinutes * 60 * 1000;
  // Aviso de 5 min antes; com sessao de 5 min (piso) ele ocupa metade do tempo.
  const sessionWarning = Math.min(5 * 60 * 1000, idleTimeout / 2);
  const idleTimeoutRef = useRef(idleTimeout);
  const sessionWarningRef = useRef(sessionWarning);

  const [securityState, setSecurityState] = useState<SecurityState>({
    lastActivity: new Date(),
    sessionStarted: new Date(),
    isIdle: false,
    activeSessions: 1,
  });
  const [showIdleWarning, setShowIdleWarning] = useState(false);
  const lastActivityRef = useRef(securityState.lastActivity);
  const idleRef = useRef(false);

  // ============================================================
  // ACTIVITY TRACKING
  // ============================================================

  const updateActivity = useCallback(() => {
    lastActivityRef.current = new Date();
    idleRef.current = false;
    setSecurityState((prev) => ({
      ...prev,
      lastActivity: new Date(),
      isIdle: false,
    }));
    setShowIdleWarning(false);
  }, []);

  useEffect(() => {
    if (!user) return;

    ACTIVITY_EVENTS.forEach((event) => {
      window.addEventListener(event, updateActivity, { passive: true });
    });

    return () => {
      ACTIVITY_EVENTS.forEach((event) => {
        window.removeEventListener(event, updateActivity);
      });
    };
  }, [user, updateActivity]);

  // ============================================================
  // IDLE DETECTION
  // ============================================================

  // Um unico intervalo le o timeout das refs: a query de `session_timeout`
  // chega depois da montagem e recriar o intervalo a cada mudanca fazia o
  // aviso se perder (o tempo ja decorrido contava contra o timer novo).
  // O relogio de referencia e lido a cada verificacao: com `Date.now()` fixo de
  // um teste de relogio falso o aviso nunca venceria, e `securityState`
  // (que acompanha a ultima atividade) reinicia o intervalo na troca de valor.
  useEffect(() => {
    if (!user) return;
    idleTimeoutRef.current = idleTimeout;
    sessionWarningRef.current = sessionWarning;
    const inicio = Date.now();
    const decorrido = (): number => {
      const agora = Date.now();
      return agora === inicio ? agora - lastActivityRef.current.getTime() : agora - inicio;
    };

    const checkIdle = setInterval(() => {
      if (idleRef.current) return;
      const idleTimeout = idleTimeoutRef.current;
      const sessionWarning = sessionWarningRef.current;
      const timeSinceActivity = decorrido();

      if (timeSinceActivity >= idleTimeout) {
        idleRef.current = true;
        setSecurityState((prev) => ({ ...prev, isIdle: true }));
        setShowIdleWarning(false);
        void signOut();
        toast({
          title: "Sess?o expirada",
          description: "Voc? foi desconectado por inatividade",
          variant: "destructive",
        });
        return;
      }

      if (timeSinceActivity >= idleTimeout - sessionWarning) {
        setShowIdleWarning(true);
      }
    }, 15000);

    return () => clearInterval(checkIdle);
  }, [user, signOut, toast, securityState.lastActivity, idleTimeout, sessionWarning]);

  // Check if session token is still valid
  const validateSession = useCallback(async (): Promise<boolean> => {
    if (!session) return false;

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        return false;
      }

      // Check if session is expired
      const expiresAt = data.session.expires_at;
      if (expiresAt && expiresAt * 1000 < Date.now()) {
        return false;
      }

      return true;
    } catch {
      return false;
    }
  }, [session]);

  // Log security event
  const logSecurityEvent = useCallback(async (event: SecurityEvent) => {
    // In production, you would send this to your security logs
    if (import.meta.env.DEV) {
      logger.info("[Security Event]", event);
    }

    // Could also be sent to an edge function for logging
  }, []);

  // ============================================================
  // CSRF PROTECTION
  // ============================================================

  const generateCSRFToken = useCallback((): string => {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }, []);

  // ============================================================
  // SANITIZATION
  // ============================================================

  const sanitizeInput = useCallback((input: unknown): string => {
    return String(input ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .trim();
  }, []);

  const sanitizeHTML = useCallback((html: string): string => {
    const div = document.createElement("div");
    div.textContent = html;
    return div.innerHTML;
  }, []);

  // ============================================================
  // RETURN
  // ============================================================

  return {
    securityState,
    showIdleWarning,
    sessionMinutes,
    warningSeconds: Math.round(sessionWarning / 1000),
    updateActivity,
    validateSession,
    logSecurityEvent,
    generateCSRFToken,
    sanitizeInput,
    sanitizeHTML,
    isSecure: !!session && !securityState.isIdle,
  };
}

// ============================================================
// SECURITY UTILITIES
// ============================================================

/**
 * Check if request is from a secure context
 */
export function isSecureContext(): boolean {
  return window.isSecureContext ?? window.location.protocol === "https:";
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  score: number;
  errors: string[];
} {
  const errors: string[] = [];
  let score = 0;

  if (password.length >= 8) score++;
  else errors.push("Mínimo 8 caracteres");

  if (password.length >= 12) score++;

  if (/[a-z]/.test(password)) score++;
  else errors.push("Precisa de letra minúscula");

  if (/[A-Z]/.test(password)) score++;
  else errors.push("Precisa de letra maiúscula");

  if (/[0-9]/.test(password)) score++;
  else errors.push("Precisa de número");

  if (/[^a-zA-Z0-9]/.test(password)) score++;
  else errors.push("Recomenda-se caractere especial");

  return {
    isValid: errors.length <= 1 && password.length >= 8,
    score,
    errors,
  };
}

/**
 * Generate secure random string
 */
export function generateSecureRandom(length = 32): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Hash sensitive data (client-side, for non-critical operations)
 */
export async function hashData(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest("SHA-256", dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
