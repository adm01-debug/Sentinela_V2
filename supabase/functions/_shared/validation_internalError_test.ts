import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { internalErrorResponse } from "./validation.ts";

Deno.test("5xx nao carrega a mensagem do erro do banco", async () => {
  const vazamento = new Error('relation "security_violations" does not exist at 10.0.0.4');
  const r = internalErrorResponse(vazamento, new Request("https://x.test/f"));
  const corpo = await r.text();
  assertEquals(r.status, 500);
  assertEquals(corpo, JSON.stringify({ error: "internal_error" }));
  if (corpo.includes("security_violations")) throw new Error("vazou nome de tabela");
});

Deno.test("codigo saneado e preservado quando e valido", async () => {
  const r = internalErrorResponse(new Error("x"), undefined, "falha_gravar_deteccoes");
  assertEquals(await r.json(), { error: "falha_gravar_deteccoes" });
});

Deno.test("codigo fora do padrao cai no generico", async () => {
  const r = internalErrorResponse(new Error("x"), undefined, "SELECT * FROM users; --");
  assertEquals(await r.json(), { error: "internal_error" });
});

Deno.test("resposta mantem CORS e proibe cache", () => {
  const r = internalErrorResponse(
    new Error("x"),
    new Request("https://x.test/f", {
      headers: { origin: "https://app.test" },
    })
  );
  assertEquals(r.headers.get("Cache-Control"), "no-store");
  assertEquals(r.headers.get("Vary"), "Origin");
  if (!r.headers.get("Content-Type")?.includes("application/json")) throw new Error("content-type");
});

Deno.test("erro que nao e Error tambem e tratado", async () => {
  const r = internalErrorResponse({ corpo: "resposta do banco" });
  assertEquals(r.status, 500);
  assertEquals(await r.json(), { error: "internal_error" });
});
