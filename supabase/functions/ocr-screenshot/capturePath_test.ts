import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { resolveStoragePath } from "./capturePath.ts";

// Formato real escrito por agent-collector/index.ts:
//   const fileName = `${employeeId}/${agentKeyId}/${Date.now()}.jpg`;
// TRÊS segmentos. A heurística antiga (`slice(-2)`) descartava o primeiro.
Deno.test("caminho do agent-collector (3 segmentos) usa o caminho inteiro, sem cortar", () => {
  assertEquals(
    resolveStoragePath("11111111-1111-1111-1111-111111111111/chave-agente-1/1733184000000.jpg"),
    "11111111-1111-1111-1111-111111111111/chave-agente-1/1733184000000.jpg"
  );
});

Deno.test("employeeId 'unknown' (agente sem id resolvido) também não é cortado", () => {
  assertEquals(
    resolveStoragePath("unknown/chave-agente-2/1733184000000.jpg"),
    "unknown/chave-agente-2/1733184000000.jpg"
  );
});

// URL completa antiga: extrai tudo depois de "/violation-screenshots/",
// qualquer que seja o host ou quantos segmentos vierem antes.
Deno.test("URL publica antiga extrai o caminho depois do nome do bucket", () => {
  assertEquals(
    resolveStoragePath(
      "https://jgnmwvzephsozsqmcpzb.supabase.co/storage/v1/object/public/violation-screenshots/maria/chave-1/123.jpg"
    ),
    "maria/chave-1/123.jpg"
  );
});

Deno.test("URL assinada antiga (com querystring) extrai o caminho sem o token", () => {
  assertEquals(
    resolveStoragePath(
      "https://jgnmwvzephsozsqmcpzb.supabase.co/storage/v1/object/sign/violation-screenshots/maria/chave-1/123.jpg?token=abc"
    ),
    "maria/chave-1/123.jpg"
  );
});

Deno.test("URL sem o nome do bucket cai no fallback antigo (ultimos 2 segmentos)", () => {
  assertEquals(
    resolveStoragePath("https://exemplo.test/outro-formato/arquivo.jpg"),
    "outro-formato/arquivo.jpg"
  );
});

Deno.test("espaco em branco nas pontas nao afeta a resolucao", () => {
  assertEquals(resolveStoragePath("  maria/chave-1/123.jpg  "), "maria/chave-1/123.jpg");
});

Deno.test("HTTPS em caixa alta ainda e reconhecido como URL", () => {
  assertEquals(
    resolveStoragePath("HTTPS://exemplo.test/violation-screenshots/maria/x.jpg"),
    "maria/x.jpg"
  );
});
