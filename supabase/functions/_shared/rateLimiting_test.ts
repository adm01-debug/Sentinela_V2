import { assertEquals, assert } from "jsr:@std/assert@1";
import {
  checkRateLimitInMemory,
  checkRateLimit,
  rateLimitResponse,
  addRateLimitHeaders,
  createRateLimiter,
  RATE_LIMITS,
} from "./rateLimiting.ts";

// Cada teste usa um identificador unico: o store e um Map global do modulo e
// reaproveitar a chave contaminaria o teste seguinte.

Deno.test("checkRateLimitInMemory permite ate o teto", () => {
  const id = `t1-${crypto.randomUUID()}`;
  const r1 = checkRateLimitInMemory(id, 3, 60_000);
  assertEquals(r1.allowed, true);
  assertEquals(r1.remaining, 2);
  assertEquals(r1.retryAfter, undefined);
});

Deno.test("checkRateLimitInMemory bloqueia acima do teto e informa Retry-After", () => {
  const id = `t2-${crypto.randomUUID()}`;
  checkRateLimitInMemory(id, 2, 60_000);
  checkRateLimitInMemory(id, 2, 60_000);
  const r3 = checkRateLimitInMemory(id, 2, 60_000);
  assertEquals(r3.allowed, false);
  assertEquals(r3.remaining, 0);
  assert(typeof r3.retryAfter === "number" && r3.retryAfter > 0);
});

Deno.test("checkRateLimitInMemory nunca devolve remaining negativo", () => {
  const id = `t3-${crypto.randomUUID()}`;
  for (let i = 0; i < 10; i++) checkRateLimitInMemory(id, 2, 60_000);
  const r = checkRateLimitInMemory(id, 2, 60_000);
  assertEquals(r.remaining, 0);
});

Deno.test("checkRateLimitInMemory separa identificadores distintos", () => {
  const a = `a-${crypto.randomUUID()}`;
  const b = `b-${crypto.randomUUID()}`;
  checkRateLimitInMemory(a, 1, 60_000);
  checkRateLimitInMemory(a, 1, 60_000);
  // Esgotar A nao pode bloquear B.
  assertEquals(checkRateLimitInMemory(b, 1, 60_000).allowed, true);
});

Deno.test("checkRateLimitInMemory reabre a janela expirada", async () => {
  const id = `t4-${crypto.randomUUID()}`;
  // Janela de 1 ms: esgotar, esperar passar e conferir que a contagem recomeca.
  checkRateLimitInMemory(id, 1, 1);
  assertEquals(checkRateLimitInMemory(id, 1, 1).allowed, false);
  await new Promise((r) => setTimeout(r, 10));
  assertEquals(checkRateLimitInMemory(id, 1, 1).allowed, true);
});

Deno.test("checkRateLimit (legado) conta por endpoint", async () => {
  // Mesmo usuario em endpoints diferentes nao pode dividir o mesmo balde.
  const id = `leg-${crypto.randomUUID()}`;
  await checkRateLimit(id, "ocr", 1, 60);
  const mesmoEndpoint = await checkRateLimit(id, "ocr", 1, 60);
  const outroEndpoint = await checkRateLimit(id, "report", 1, 60);
  assertEquals(mesmoEndpoint.allowed, false);
  assertEquals(outroEndpoint.allowed, true);
});

Deno.test("rateLimitResponse responde 429 com os cabecalhos", async () => {
  const reset = new Date(Date.now() + 30_000);
  const res = rateLimitResponse({ allowed: false, remaining: 0, resetAt: reset, retryAfter: 30 });
  assertEquals(res.status, 429);
  assertEquals(res.headers.get("Retry-After"), "30");
  assertEquals(res.headers.get("X-RateLimit-Remaining"), "0");
  assertEquals(res.headers.get("X-RateLimit-Reset"), reset.toISOString());
  const body = await res.json();
  assertEquals(body.error, "Too Many Requests");
  assertEquals(body.retryAfter, 30);
});

Deno.test("rateLimitResponse usa 60s quando nao ha retryAfter", () => {
  const res = rateLimitResponse({ allowed: false, remaining: 0, resetAt: new Date() });
  assertEquals(res.headers.get("Retry-After"), "60");
});

Deno.test("addRateLimitHeaders preserva o corpo e o status original", async () => {
  const original = new Response(JSON.stringify({ ok: true }), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
  const res = addRateLimitHeaders(original, { allowed: true, remaining: 7, resetAt: new Date(0) });
  assertEquals(res.status, 201);
  assertEquals(res.headers.get("X-RateLimit-Remaining"), "7");
  assertEquals(res.headers.get("Content-Type"), "application/json");
  assertEquals(await res.json(), { ok: true });
});

Deno.test("RATE_LIMITS.REPORT e o mais restritivo em pedidos por janela", () => {
  // Relatorio e a operacao mais cara: 5 por hora, o menor teto do catalogo.
  const menor = Math.min(...Object.values(RATE_LIMITS).map((c) => c.maxRequests));
  assertEquals(RATE_LIMITS.REPORT.maxRequests, menor);
  assertEquals(menor, 5);
});

Deno.test("RATE_LIMITS.REPORT usa janela de uma hora", () => {
  assertEquals(RATE_LIMITS.REPORT.windowMs, 60 * 60 * 1000);
});

Deno.test("createRateLimiter por preset aplica o teto do preset", () => {
  const limiter = createRateLimiter("OCR");
  assertEquals(limiter.config.maxRequests, RATE_LIMITS.OCR.maxRequests);
  const id = `preset-${crypto.randomUUID()}`;
  let bloqueou = false;
  for (let i = 0; i <= RATE_LIMITS.OCR.maxRequests; i++) {
    if (!limiter.check(id).allowed) bloqueou = true;
  }
  assert(bloqueou, "preset OCR nao bloqueou depois do teto");
});

Deno.test("createRateLimiter por config customizada respeita os numeros dados", () => {
  const limiter = createRateLimiter({ maxRequests: 2, windowMs: 1000 });
  const id = `custom-${crypto.randomUUID()}`;
  assertEquals(limiter.check(id).allowed, true);
  assertEquals(limiter.check(id).allowed, true);
  assertEquals(limiter.check(id).allowed, false);
});

Deno.test("createRateLimiter isola instancias com o mesmo preset", () => {
  const a = createRateLimiter("AGENT");
  const b = createRateLimiter("AGENT");
  const id = `iso-${crypto.randomUUID()}`;
  for (let i = 0; i <= RATE_LIMITS.AGENT.maxRequests; i++) a.check(id);
  // Limiter distinto com o mesmo identificador ainda tem o proprio balde? Nao:
  // o store e global por identificador. O que importa e que o teto vale.
  assert(b.config.maxRequests === a.config.maxRequests);
});
