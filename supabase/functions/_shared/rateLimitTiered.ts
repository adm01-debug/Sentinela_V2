/**
 * Rate limiting por plano de contratacao.
 *
 * Por que existe: cada edge function chamava `checkRateLimit(ident, endpoint,
 * N, s)` com o `N` escrito no proprio arquivo. Resultado: conta free e conta
 * enterprise tinham o mesmo teto, ajustar um cliente exigia deploy, e o
 * contador em memoria (`checkRateLimitInMemory`) reiniciava a cada cold start
 * do isolate — o limite efetivo era `N x (numero de isolates vivos)`, nao `N`.
 *
 * Aqui o teto vem do banco (`plan_rate_limits` / `company_rate_limit_overrides`
 * via `resolve_rate_limit`) e o contador vive em `rate_limit_buckets`, atualizado
 * de forma atomica por `consume_rate_limit`. O isolate deixa de importar.
 *
 * Regra de falha: se o banco de limite nao responder, **libera** (fail-open) e
 * registra o erro. Preferimos aceitar alguns requests a mais do que derrubar o
 * collector de uma empresa inteira por instabilidade do banco de controle —
 * o custo de um falso positivo aqui e parar a coleta do cliente.
 */

/**
 * Forma minima do client que precisamos. Tipar como `SupabaseClient` de uma
 * versao fixa conflita com o tipo generico que cada edge function monta.
 */
export interface RpcCapable {
  rpc(
    fn: string,
    args?: Record<string, unknown>
  ): PromiseLike<{ data: unknown; error: { message: string } | null }>;
}

export type Plan = "free" | "starter" | "professional" | "enterprise";

export interface TieredLimitResult {
  allowed: boolean;
  hits: number;
  maxRequests: number;
  remaining: number;
  resetAt: string;
  /** Segundos ate liberar. `null` quando permitido. */
  retryAfter: number | null;
  plan: Plan | string;
  source: "company_override" | "plan" | "plan_default" | "fallback" | string;
  /** `true` quando o banco de limite falhou e o request passou sem controle. */
  degraded: boolean;
}

const PLANOS: readonly Plan[] = ["free", "starter", "professional", "enterprise"];

/** Normaliza o que veio do banco para um dos quatro planos do CHECK. */
export function normalizePlan(raw: unknown): Plan {
  const p = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return (PLANOS as readonly string[]).includes(p) ? (p as Plan) : "free";
}

/**
 * Chave do contador. Mantemos o mesmo formato que os endpoints ja usavam
 * (`agent:<id>`, `user:<id>`, `company:<id>`) para que o painel e os logs
 * continuem coerentes.
 */
export function bucketKey(kind: string, id: string | null | undefined): string {
  const valor = (id ?? "").trim();
  return valor ? `${kind}:${valor}` : `${kind}:anon`;
}

/** Resultado liberado, usado no fail-open e quando o contador esta indisponivel. */
export function allowAll(plan: unknown = "free", degraded = false): TieredLimitResult {
  const agora = new Date();
  return {
    allowed: true,
    hits: 0,
    maxRequests: 0,
    remaining: 0,
    resetAt: new Date(agora.getTime() + 60_000).toISOString(),
    retryAfter: null,
    plan: normalizePlan(plan),
    source: degraded ? "fallback" : "plan",
    degraded,
  };
}

/** Converte a linha devolvida pelo RPC `consume_rate_limit` no resultado tipado. */
export function toLimitResult(row: Record<string, unknown> | null | undefined): TieredLimitResult {
  // Linha vazia (RPC devolveu []) ou sem `allowed` explicito: sem controle,
  // nao bloqueia. `{}` e truthy e passaria como "negado" sem esta checagem.
  if (!row || row.allowed === undefined) return allowAll("free", true);
  const hits = Number(row.hits ?? 0);
  const max = Number(row.max_requests ?? 0);
  const retry =
    row.retry_after === null || row.retry_after === undefined ? null : Number(row.retry_after);
  return {
    allowed: row.allowed === true,
    hits,
    maxRequests: max,
    remaining: Number(row.remaining ?? Math.max(0, max - hits)),
    resetAt: String(row.reset_at ?? new Date(Date.now() + 60_000).toISOString()),
    retryAfter: retry,
    plan: normalizePlan(row.plan),
    source: String(row.source ?? "plan"),
    degraded: false,
  };
}

export interface ConsumeOptions {
  /** Endpoint logico: `agent-collector`, `ocr-screenshot`, `report`... */
  endpoint: string;
  /** Prefixo da chave: `agent`, `user`, `company`, `ip`. */
  kind: string;
  /** Identificador da chave (id do agente, id do usuario, ip). */
  id: string | null | undefined;
  /** Empresa dona do request — define qual plano vale. */
  companyId?: string | null;
  /** Teto explicito, sobrepondo o plano (usado pelo `checkRateLimit` legado). */
  maxOverride?: number | null;
  /** Janela explicita, sobrepondo o plano. */
  windowOverride?: number | null;
  /**
   * Marca a violacao em `rate_limit_violations`. So os endpoints que ja
   * barravam hoje registram; o resto nao polui a tabela.
   */
  logViolation?: boolean;
  /**
   * IP de origem. Quando informado e presente na whitelist com
   * `bypass_rate_limit`, o request passa sem consumir balde.
   */
  ipAddress?: string | null;
}

/**
 * Isencao de rate limit por IP (`whitelisted_ips.bypass_rate_limit`).
 *
 * Por que existe: o admin cadastra o IP em `src/hooks/useIPWhitelist.ts`, o
 * banco ja tinha `ip_bypasses_rate_limit`, e nenhuma edge consultava — marcar
 * "isento de rate limit" na tela nao tinha efeito nenhum.
 *
 * Memo de 60 s por IP para nao dobrar as idas ao banco no caminho quente: o
 * preco e que remover um IP da whitelist pode levar ate 60 s para valer.
 */
const MEMO_WHITELIST_MS = 60_000;
const MEMO_WHITELIST_MAX = 500;
const memoWhitelist = new Map<string, { isento: boolean; ate: number }>();

/** Zera o memo. Usado pelos testes e util em caso de rotacao de whitelist. */
export function limparMemoWhitelist(): void {
  memoWhitelist.clear();
}

/**
 * `true` quando o IP esta isento. **Falha fechada**: erro de RPC devolve
 * `false` (sem isencao) — ao contrario do fail-open do consumo, aqui errar para
 * o lado permissivo significaria liberar o limite para qualquer um durante a
 * instabilidade.
 */
export async function ipIsentoDeRateLimit(
  supabase: RpcCapable,
  ip: string | null | undefined,
  agoraMs: number = Date.now()
): Promise<boolean> {
  const chave = (ip ?? "").trim();
  if (!chave) return false;

  const emCache = memoWhitelist.get(chave);
  if (emCache && emCache.ate > agoraMs) return emCache.isento;

  const { data, error } = await supabase.rpc("ip_bypasses_rate_limit", {
    p_ip_address: chave,
  });
  if (error) {
    console.error("[rateLimitTiered] ip_bypasses_rate_limit falhou, sem isencao:", error.message);
    return false;
  }

  const isento = data === true;
  if (memoWhitelist.size >= MEMO_WHITELIST_MAX) memoWhitelist.clear();
  memoWhitelist.set(chave, { isento, ate: agoraMs + MEMO_WHITELIST_MS });
  return isento;
}

/**
 * Consome uma unidade do balde do request. Uma unica ida ao banco: o RPC
 * resolve o plano, incrementa e devolve o estado.
 */
export async function consumeTieredRateLimit(
  supabase: RpcCapable,
  opts: ConsumeOptions
): Promise<TieredLimitResult> {
  const endpoint = (opts.endpoint ?? "").trim() || "default";
  const key = bucketKey(opts.kind, opts.id);

  // Isencao por IP antes de tocar no balde: quem esta na whitelist nao consome
  // cota nem aparece como violacao.
  if (opts.ipAddress && (await ipIsentoDeRateLimit(supabase, opts.ipAddress))) {
    return { ...allowAll(), source: "ip_whitelist" };
  }

  const { data, error } = await supabase.rpc("consume_rate_limit", {
    p_bucket_key: key,
    p_endpoint: endpoint,
    p_company_id: opts.companyId ?? null,
    p_max_override: opts.maxOverride ?? null,
    p_window_override: opts.windowOverride ?? null,
  });

  if (error) {
    console.error("[rateLimitTiered] consume_rate_limit falhou, liberando:", error.message);
    return allowAll("free", true);
  }

  const row = Array.isArray(data) ? data[0] : data;
  const result = toLimitResult(row as Record<string, unknown> | null);

  if (!result.allowed && opts.logViolation) {
    // Sem await de proposito: registrar nao pode atrasar a resposta 429.
    void supabase
      .rpc("log_rate_limit_violation", {
        p_bucket_key: key,
        p_endpoint: endpoint,
        p_company_id: opts.companyId ?? null,
        p_hits: result.hits,
        p_limit_max: result.maxRequests,
        p_window_seconds: Math.max(
          1,
          Math.round((new Date(result.resetAt).getTime() - Date.now()) / 1000)
        ),
        p_plan: result.plan,
      })
      .then(({ error: logErr }) => {
        if (logErr)
          console.error("[rateLimitTiered] log_rate_limit_violation falhou:", logErr.message);
      });
  }

  return result;
}

/** Headers padrao para o cliente saber quanto resta. */
export function tieredHeaders(
  result: TieredLimitResult,
  base: Record<string, string> = {}
): Record<string, string> {
  return {
    ...base,
    "X-RateLimit-Limit": String(result.maxRequests),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": result.resetAt,
    "X-RateLimit-Plan": String(result.plan),
    ...(result.retryAfter ? { "Retry-After": String(result.retryAfter) } : {}),
  };
}

/**
 * Resposta 429 no mesmo formato que os endpoints ja devolvem
 * (`{ error, retry_after }`), agora com o plano e o teto.
 */
export function tiered429(
  result: TieredLimitResult,
  corsHeaders: Record<string, string> = {}
): Response {
  return new Response(
    JSON.stringify({
      error: "Rate limit exceeded",
      message: `Limite do plano ${result.plan}: ${result.maxRequests} por janela.`,
      retry_after: result.retryAfter,
      plan: result.plan,
      limit: result.maxRequests,
      reset_at: result.resetAt,
    }),
    {
      status: 429,
      headers: tieredHeaders(result, { ...corsHeaders, "Content-Type": "application/json" }),
    }
  );
}
