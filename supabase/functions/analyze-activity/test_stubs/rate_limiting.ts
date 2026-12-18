// Stub de _shared/rateLimiting.ts para os testes offline: mesma semantica do
// rate limiter em memoria do modulo real (janela fixa por chave), sem tocar a
// rede nem o banco. Assim o teste de 429 continua medindo comportamento real.

type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  retryAfter?: number;
};

const loja = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimitInMemory(
  identifier: string,
  maxRequests: number,
  windowMs: number,
): RateLimitResult {
  const agora = Date.now();
  let entrada = loja.get(identifier);
  if (!entrada || entrada.resetAt < agora) {
    entrada = { count: 0, resetAt: agora + windowMs };
    loja.set(identifier, entrada);
  }
  entrada.count++;
  const allowed = entrada.count <= maxRequests;
  return {
    allowed,
    remaining: Math.max(0, maxRequests - entrada.count),
    resetAt: new Date(entrada.resetAt),
    retryAfter: allowed ? undefined : Math.ceil((entrada.resetAt - agora) / 1000),
  };
}

export async function checkRateLimit(
  identifier: string,
  endpoint: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  return checkRateLimitInMemory(`${endpoint}:${identifier}`, maxRequests, windowSeconds * 1000);
}

export function resetRateLimitStore(): void {
  loja.clear();
}