import { assertEquals } from "jsr:@std/assert@1";
import { chaveDaCota, ipDoCliente, normalizarIp } from "./verifyRules.ts";

Deno.test("x-real-ip tem prioridade", () => {
  assertEquals(ipDoCliente({ realIp: "203.0.113.9", forwardedFor: "1.1.1.1" }), "203.0.113.9");
});

Deno.test("cadeia forjada nao vence: vale o ultimo item", () => {
  assertEquals(ipDoCliente({ forwardedFor: "9.9.9.9, 198.51.100.7" }), "198.51.100.7");
});

Deno.test("header ausente vira unknown", () => {
  assertEquals(ipDoCliente({}), "unknown");
});

Deno.test("header vazio vira unknown", () => {
  assertEquals(ipDoCliente({ forwardedFor: "   " }), "unknown");
});

Deno.test("porta do IPv4 e removida", () => {
  assertEquals(normalizarIp("203.0.113.9:44312"), "203.0.113.9");
});

Deno.test("IPv6 entre colchetes com porta e normalizado", () => {
  assertEquals(normalizarIp("[2001:db8::1]:443"), "2001:db8::1");
});

Deno.test("IPv6 mapeado perde o prefixo", () => {
  assertEquals(normalizarIp("::ffff:203.0.113.9"), "203.0.113.9");
});

Deno.test("caixa alta e normalizada", () => {
  assertEquals(normalizarIp("2001:DB8::1"), "2001:db8::1");
});

Deno.test("chave nunca vem vazia", () => {
  assertEquals(chaveDaCota({ realIp: "", forwardedFor: "" }), "unknown");
});

Deno.test("chave usa o ip normalizado", () => {
  assertEquals(chaveDaCota({ forwardedFor: "198.51.100.7:8080" }), "198.51.100.7");
});
