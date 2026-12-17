// Subconjunto de `send-push-notification/pushRules.ts` usado para a chave da
// cota. O real importa `../_shared/webPush.ts` (npm), o que puxaria a rede.

export function identificadorDeLimite(
  userId: string | null | undefined,
  forwardedFor: string | null | Headers
): string {
  if (userId) return `user:${userId}`;
  if (forwardedFor instanceof Headers) {
    const ip = (forwardedFor.get("x-real-ip") ?? "").trim();
    return `ip:${ip || "unknown"}`;
  }
  return `ip:${(forwardedFor ?? "").trim() || "unknown"}`;
}
