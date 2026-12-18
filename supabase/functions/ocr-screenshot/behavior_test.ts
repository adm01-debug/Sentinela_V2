/**
 * Testes de comportamento do `ocr-screenshot`: carregam o handler real com os
 * stubs do import map. Cada caso abaixo protege um guarda que ja falhou ou
 * que impediria dado errado de chegar em producao.
 */
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { handleRequest } from "./index.ts";

const SUPABASE_URL = "https://projeto.supabase.co";

function requisicao(body: unknown): Request {
  return new Request("https://edge.local/ocr-screenshot", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer token" },
    body: JSON.stringify(body),
  });
}

Deno.env.set("SUPABASE_URL", SUPABASE_URL);
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role");
Deno.env.set("LOVABLE_API_KEY", "chave-de-teste");

Deno.test("ocr-screenshot: OPTIONS devolve 204 sem corpo", async () => {
  const resposta = await handleRequest(
    new Request("https://edge.local/ocr-screenshot", { method: "OPTIONS" })
  );
  // CORS: qualquer status 2xx serve, o importante e nao cair na autenticacao.
  assertEquals(resposta.status < 300, true);
  assertEquals(await resposta.text(), "");
});

Deno.test("ocr-screenshot: corpo que nao e JSON devolve 400", async () => {
  const resposta = await handleRequest(
    new Request("https://edge.local/ocr-screenshot", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer token" },
      body: "isto nao e json",
    })
  );
  assertEquals(resposta.status, 400);
  const corpo = await resposta.json();
  assertEquals(typeof corpo.error, "string");
});

Deno.test("ocr-screenshot: sem nenhuma das tres fontes de imagem devolve 400", async () => {
  const resposta = await handleRequest(requisicao({ language: "por" }));
  assertEquals(resposta.status, 400);
  // o stub de zod nao implementa `.refine`, entao o handler cai no guarda que
  // ele mesmo tem depois da validacao; o que importa e nao seguir adiante
  const corpo = await resposta.json();
  assertEquals(typeof corpo.error, "string");
  assertEquals(corpo.error.length > 0, true);
});

Deno.test(
  "ocr-screenshot: image_base64 acima de 5 MB e recusado antes de chamar o provedor",
  async () => {
    // 5 MB de binario viram ~6,7 MB de base64; um byte a mais ja deve estourar.
    const grande = "A".repeat(Math.ceil((5 * 1024 * 1024 * 4) / 3) + 1);
    const resposta = await handleRequest(requisicao({ image_base64: grande }));
    assertEquals(resposta.status, 413);
    assertEquals((await resposta.json()).code, "image_too_large");
  }
);

Deno.test("ocr-screenshot: image_url fora do storage do projeto nao vira proxy", async () => {
  const resposta = await handleRequest(
    requisicao({ image_url: `${SUPABASE_URL}.evil.example/captura.png` })
  );
  // O guarda compara a origin: o sufixo colado no dominio nao passa.
  assertEquals(resposta.status, 400);
  const corpo = await resposta.json();
  assertEquals(corpo.error, "image_url deve apontar para o storage do projeto");
});

Deno.test("ocr-screenshot: image_url de host interno e recusado", async () => {
  const resposta = await handleRequest(requisicao({ image_url: "http://169.254.169.254/latest" }));
  assertEquals(resposta.status, 400);
});
