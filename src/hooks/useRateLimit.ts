import { useCallback, useMemo, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";

/**
 * Limitador de front do Sentinela.
 *
 * Por que existe: `useRateLimitByIP.ts` era o protótipo antigo — chamava
 * `check_rate_limit`/`is_ip_blocked` (revogadas de `anon` e `authenticated` em
 * `supabase/migrations/20260715184443_*.sql`, então sempre davam 42501 e caíam
 * no `catch` liberando tudo) e descobria o identificador em `api.ipify.org`,
 * mandando o IP do usuário para um terceiro.
 *
 * Este hook usa o contrato que o servidor realmente aplica: `consume_rate_limit`
 * resolve o teto por plano/empresa (`resolve_rate_limit`), incrementa o balde e
 * devolve o estado numa única ida ao banco. A chave é o usuário logado, nunca o
 * IP — o navegador não precisa falar com serviço externo nenhum.
 */

export interface RateLimitState {
  allowed: boolean;
  hits: number;
  maxRequests: number;
  remaining: number;
  resetAt: string;
  retryAfter: number | null;
  plan: string;
  source: string;
  /** `true` quando o banco de limite falhou e a chamada passou sem controle. */
  degraded: boolean;
}

export interface ConsumeRateLimitOptions {
  /** Endpoint lógico, o mesmo nome que o servidor usa (`ocr-screenshot`, `report`...). */
  endpoint: string;
  /** Empresa dona da chamada. Sem ela o servidor resolve o plano `free`. */
  companyId?: string | null;
}

/** Resultado liberado — usado no fail-open, igual ao `_shared/rateLimitTiered.ts`. */
export function liberado(degraded = false): RateLimitState {
  return {
    allowed: true,
    hits: 0,
    maxRequests: 0,
    remaining: 0,
    resetAt: new Date(Date.now() + 60_000).toISOString(),
    retryAfter: null,
    plan: "free",
    source: degraded ? "fallback" : "plan",
    degraded,
  };
}

/** Converte a linha devolvida por `consume_rate_limit` no estado tipado. */
export function toRateLimitState(bruto: unknown): RateLimitState {
  // A RPC devolve TABLE(...), então o PostgREST entrega array. Linha vazia ou
  // sem `allowed` significa "sem controle": não bloqueia.
  const row = (Array.isArray(bruto) ? bruto[0] : bruto) as Record<string, unknown> | null;
  if (!row || row.allowed === undefined) return liberado(true);

  const maxRequests = Number(row.max_requests ?? 0);
  const hits = Number(row.hits ?? 0);
  const retryAfter =
    row.retry_after === null || row.retry_after === undefined ? null : Number(row.retry_after);

  return {
    allowed: row.allowed === true,
    hits,
    maxRequests,
    remaining: Number(row.remaining ?? Math.max(0, maxRequests - hits)),
    resetAt: String(row.reset_at ?? new Date(Date.now() + 60_000).toISOString()),
    retryAfter,
    plan: typeof row.plan === "string" ? row.plan : "free",
    source: typeof row.source === "string" ? row.source : "plan",
    degraded: false,
  };
}

interface Identidade {
  userId: string | null;
  companyId: string | null;
}

export function useRateLimit() {
  // `get_user_company_id` custa um round-trip e a identidade não muda durante a
  // sessão do componente: guardamos por instância.
  const identidadeRef = useRef<Identidade | null>(null);

  const resolverIdentidade = useCallback(async (): Promise<Identidade> => {
    if (identidadeRef.current) return identidadeRef.current;

    let userId: string | null = null;
    try {
      const { data } = await supabase.auth.getSession();
      userId = data.session?.user?.id ?? null;
    } catch (error) {
      logger.error("Falha ao ler a sessão para o rate limit:", error);
    }

    let companyId: string | null = null;
    if (userId) {
      try {
        const { data, error } = await supabase.rpc("get_user_company_id", { _user_id: userId });
        if (error) logger.error("Falha ao resolver a empresa do usuário:", error);
        companyId = typeof data === "string" && data ? data : null;
      } catch (error) {
        logger.error("Falha ao resolver a empresa do usuário:", error);
      }
    }

    const identidade = { userId, companyId };
    identidadeRef.current = identidade;
    return identidade;
  }, []);

  /**
   * Consome uma unidade do balde. Fail-open: se o banco de limite não responder,
   * a chamada passa (`degraded: true`) e o erro vai para o log — travar a UI por
   * instabilidade do controle de cota é pior que aceitar alguns requests a mais.
   */
  const consume = useCallback(
    async (opts: ConsumeRateLimitOptions): Promise<RateLimitState> => {
      const endpoint = (opts.endpoint ?? "").trim();
      if (!endpoint) {
        logger.error("consume_rate_limit chamado sem endpoint");
        return liberado(true);
      }

      const { userId, companyId } = await resolverIdentidade();

      try {
        const { data, error } = await supabase.rpc("consume_rate_limit", {
          p_bucket_key: `user:${userId ?? "anon"}`,
          p_endpoint: endpoint,
          p_company_id: opts.companyId ?? companyId ?? undefined,
          p_max_override: undefined,
          p_window_override: undefined,
        });

        if (error) {
          logger.error("consume_rate_limit falhou, liberando:", error);
          return liberado(true);
        }

        return toRateLimitState(data);
      } catch (error) {
        logger.error("consume_rate_limit falhou, liberando:", error);
        return liberado(true);
      }
    },
    [resolverIdentidade]
  );

  return useMemo(() => ({ consume }), [consume]);
}
