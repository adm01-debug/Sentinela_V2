export function checkRateLimitInMemory() {
  return { allowed: true, remaining: 19, resetAt: new Date(Date.now() + 60_000) };
}

export async function checkRateLimit() {
  return { allowed: true, remaining: 19, resetAt: new Date(Date.now() + 60_000) };
}
