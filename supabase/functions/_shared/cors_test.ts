import { assertEquals } from "jsr:@std/assert@1";
import { corsHeaders, handleCors } from "./cors.ts";

Deno.test("handleCors devolve resposta para preflight OPTIONS", () => {
  const res = handleCors(new Request("https://x/f", { method: "OPTIONS" }));
  assertEquals(res?.status, 200);
  assertEquals(res?.headers.get("Access-Control-Allow-Origin"), "*");
});

Deno.test("handleCors nao intercepta metodo real", () => {
  // Se interceptasse POST, a edge nunca rodaria.
  assertEquals(handleCors(new Request("https://x/f", { method: "POST" })), null);
  assertEquals(handleCors(new Request("https://x/f", { method: "GET" })), null);
});

Deno.test("corsHeaders permite o cabecalho apikey", () => {
  // Sem apikey liberado, o navegador bloqueia toda chamada de edge.
  const allowed = corsHeaders["Access-Control-Allow-Headers"] ?? "";
  for (const h of ["authorization", "apikey", "content-type"]) {
    if (!allowed.includes(h)) throw new Error(`faltou liberar ${h}`);
  }
});

Deno.test("corsHeaders permite os verbos que as edges usam", () => {
  const methods = corsHeaders["Access-Control-Allow-Methods"] ?? "";
  for (const m of ["GET", "POST", "PUT", "DELETE", "OPTIONS"]) {
    if (!methods.includes(m)) throw new Error(`faltou liberar ${m}`);
  }
});
