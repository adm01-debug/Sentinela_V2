import { state } from "./db.ts";

export async function checkRateLimit(key: string) {
  state.rateLimitKeys.push(key);
  return { allowed: state.rateAllowed, remaining: state.rateAllowed ? 19 : 0, resetAt: new Date(Date.now() + 60_000) };
}

export function checkRateLimitInMemory() {
  return { allowed: true, remaining: 19, resetAt: new Date(Date.now() + 60_000) };
}
