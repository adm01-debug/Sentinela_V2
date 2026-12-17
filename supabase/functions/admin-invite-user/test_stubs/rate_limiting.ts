// Subconjunto de `_shared/rateLimiting.ts`. O comportamento da cota (limite,
// janela e chave) fica em teste unitario proprio; aqui o objetivo e provar o
// efeito do handler, entao a cota sempre libera.

export function resetJanela() {
  // Mantido para os casos declararem explicitamente que a cota esta zerada.
}

export function debugJanela(_key: string) {
  return { usados: 0 };
}

export function checkRateLimitInMemory(_key = "", _edge = "", _max = 5, _windowSeconds = 60) {
  return { allowed: true, remaining: 19, resetAt: new Date(Date.now() + 60_000), retryAfter: 0 };
}

export async function checkRateLimit(key = "", edge = "", max = 5, windowSeconds = 60) {
  return checkRateLimitInMemory(key, edge, max, windowSeconds);
}

export function rateLimitResponse(_result?: unknown) {
  return new Response(JSON.stringify({ error: "Rate limit exceeded" }), { status: 429 });
}
