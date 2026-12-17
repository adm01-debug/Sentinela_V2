// Subconjunto de `_shared/rateLimiting.ts`. O comportamento da cota (limite,
// janela e chave) fica em teste unitario proprio; aqui o objetivo e provar o
// efeito do handler, entao a cota sempre libera.

export function resetJanela() {
  // Mantido para os casos declararem explicitamente que a cota esta zerada.
}

export function debugJanela(_key: string) {
  return { usados: 0 };
}

export function checkRateLimitInMemory() {
  return { allowed: true, remaining: 19, resetAt: new Date(Date.now() + 60_000), retryAfter: 0 };
}

export async function checkRateLimit() {
  return checkRateLimitInMemory();
}

export function rateLimitResponse() {
  return new Response(JSON.stringify({ error: "Rate limit exceeded" }), { status: 429 });
}
