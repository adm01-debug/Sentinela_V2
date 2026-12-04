import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  allowAll,
  bucketKey,
  consumeTieredRateLimit,
  normalizePlan,
  tieredHeaders,
  toLimitResult,
} from "./rateLimitTiered.ts";

// Plano fora do CHECK caia em 'free' no banco; a mesma regra vale aqui, senao
// uma empresa 'gold' apareceria como 'gold' no painel e no header.
Deno.test("normalizePlan aceita so os quatro planos e cai em free", () => {
  assertEquals(normalizePlan("enterprise"), "enterprise");
  assertEquals(normalizePlan(" PROFESSIONAL "), "professional");
  assertEquals(normalizePlan("gold"), "free");
  assertEquals(normalizePlan(null), "free");
  assertEquals(normalizePlan(undefined), "free");
});

Deno.test("bucketKey separa por tipo e nunca gera chave vazia", () => {
  assertEquals(bucketKey("agent", "abc"), "agent:abc");
  assertEquals(bucketKey("user", ""), "user:anon");
  assertEquals(bucketKey("ip", null), "ip:anon");
  assertEquals(bucketKey("ip", undefined), "ip:anon");
});

Deno.test("allowAll libera e marca degraded quando o banco falhou", () => {
  const ok = allowAll("starter");
  assertEquals(ok.allowed, true);
  assertEquals(ok.plan, "starter");
  assertEquals(ok.degraded, false);
  assertEquals(ok.retryAfter, null);

  const degradado = allowAll("empresa-x", true);
  assertEquals(degradado.allowed, true);
  assertEquals(degradado.degraded, true);
  assertEquals(degradado.plan, "free");
});

Deno.test("toLimitResult traduz a linha do RPC", () => {
  const r = toLimitResult({
    allowed: false,
    hits: 61,
    max_requests: 60,
    remaining: 0,
    reset_at: "2026-12-03T22:00:00.000Z",
    retry_after: 42,
    plan: "enterprise",
    source: "company_override",
  });
  assertEquals(r.allowed, false);
  assertEquals(r.hits, 61);
  assertEquals(r.maxRequests, 60);
  assertEquals(r.retryAfter, 42);
  assertEquals(r.plan, "enterprise");
  assertEquals(r.source, "company_override");
  assertEquals(r.degraded, false);
});

Deno.test("toLimitResult sem linha nao bloqueia ninguem", () => {
  for (const entrada of [null, undefined, {}]) {
    const r = toLimitResult(entrada as Record<string, unknown> | null | undefined);
    assertEquals(r.allowed, true);
  }
});

Deno.test("toLimitResult calcula remaining quando o banco omite", () => {
  const r = toLimitResult({ allowed: true, hits: 10, max_requests: 60 });
  assertEquals(r.remaining, 50);
});

Deno.test("tieredHeaders expoe teto, resto, plano e Retry-After", () => {
  const base = toLimitResult({
    allowed: false,
    hits: 5,
    max_requests: 5,
    remaining: 0,
    retry_after: 30,
    plan: "free",
    reset_at: "2026-12-03T22:00:00.000Z",
  });
  const h = tieredHeaders(base, { "Access-Control-Allow-Origin": "*" });
  assertEquals(h["X-RateLimit-Limit"], "5");
  assertEquals(h["X-RateLimit-Remaining"], "0");
  assertEquals(h["X-RateLimit-Plan"], "free");
  assertEquals(h["Retry-After"], "30");
  assertEquals(h["Access-Control-Allow-Origin"], "*");
});

Deno.test("tieredHeaders nao manda Retry-After quando permitido", () => {
  const h = tieredHeaders(
    toLimitResult({ allowed: true, hits: 1, max_requests: 60, remaining: 59 })
  );
  assertEquals(h["Retry-After"], undefined);
  assertEquals(h["X-RateLimit-Remaining"], "59");
});
// Fail-open testado: se o RPC de limite falha, o collector continua. O custo
// de parar a coleta de um cliente inteiro e maior que o de aceitar alguns
// requests sem controle, e `degraded` fica marcado para o alarme.
Deno.test("consumeTieredRateLimit libera quando o RPC devolve erro", async () => {
  const r = await consumeTieredRateLimit(
    {
      rpc: () => Promise.resolve({ data: null, error: { message: "timeout" } }),
    },
    { endpoint: "agent-collector", kind: "agent", id: "abc" }
  );
  assertEquals(r.allowed, true);
  assertEquals(r.degraded, true);
});

Deno.test("consumeTieredRateLimit bloqueia e registra violacao quando o RPC nega", async () => {
  const chamadas: string[] = [];
  const r = await consumeTieredRateLimit(
    {
      rpc: (fn: string) => {
        chamadas.push(fn);
        if (fn === "consume_rate_limit") {
          return Promise.resolve({
            data: [
              {
                allowed: false,
                hits: 3,
                max_requests: 2,
                remaining: 0,
                retry_after: 60,
                plan: "free",
                source: "plan",
                reset_at: new Date().toISOString(),
              },
            ],
            error: null,
          });
        }
        return Promise.resolve({ data: null, error: null });
      },
    },
    { endpoint: "agent-collector", kind: "agent", id: "abc", logViolation: true }
  );
  assertEquals(r.allowed, false);
  assertEquals(r.retryAfter, 60);
  // A violacao e disparada sem await; o tick deixa o void resolver.
  await new Promise((ok) => setTimeout(ok, 0));
  assertEquals(chamadas.includes("log_rate_limit_violation"), true);
});

Deno.test("consumeTieredRateLimit manda o balde e a empresa esperados", async () => {
  let args: Record<string, unknown> = {};
  await consumeTieredRateLimit(
    {
      rpc: (_fn: string, a?: Record<string, unknown>) => {
        args = a ?? {};
        return Promise.resolve({ data: [{ allowed: true }], error: null });
      },
    },
    { endpoint: "ocr-screenshot", kind: "user", id: "u1", companyId: "c1" }
  );
  assertEquals(args.p_bucket_key, "user:u1");
  assertEquals(args.p_endpoint, "ocr-screenshot");
  assertEquals(args.p_company_id, "c1");
});
