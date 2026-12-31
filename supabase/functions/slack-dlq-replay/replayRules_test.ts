import { assertEquals } from "jsr:@std/assert@1";
import { destinoPermitido, respostaDoReplay, statusDoLog } from "./replayRules.ts";

Deno.test("entrega feita responde 200 e delivered true", () => {
  const r = respostaDoReplay({ entregue: true, status: 200 });
  assertEquals(r.statusHttp, 200);
  assertEquals(r.delivered, true);
  assertEquals(r.ok, true);
});

Deno.test("falha de entrega responde 2xx com delivered false e motivo", () => {
  const r = respostaDoReplay({ entregue: false, status: 404, erro: "HTTP 404 not_found" });
  assertEquals(r.statusHttp, 200);
  assertEquals(r.delivered, false);
  assertEquals(r.ok, false);
  assertEquals(r.motivo, "delivery_failed");
  assertEquals(r.detalhe, "HTTP 404 not_found");
});

Deno.test("timeout sem status tambem responde 2xx legivel", () => {
  const r = respostaDoReplay({ entregue: false, status: null, erro: "timeout: 5s" });
  assertEquals(r.statusHttp, 200);
  assertEquals(r.detalhe, "timeout: 5s");
});

Deno.test("recusa antes de tentar continua 409", () => {
  const r = respostaDoReplay({ entregue: false, motivo: "integration_inactive" });
  assertEquals(r.statusHttp, 409);
  assertEquals(r.motivo, "integration_inactive");
});

Deno.test("motivo vence entrega (guarda contra corpo contraditorio)", () => {
  const r = respostaDoReplay({ entregue: true, motivo: "already_replayed" });
  assertEquals(r.statusHttp, 409);
  assertEquals(r.delivered, false);
});

Deno.test("log usa status do webhook", () => {
  assertEquals(statusDoLog({ entregue: false, status: 429 }), 429);
  assertEquals(statusDoLog({ entregue: true, status: 204 }), 200);
});

Deno.test("log sem status do webhook usa 502", () => {
  assertEquals(statusDoLog({ entregue: false, status: null }), 502);
});

Deno.test("destino de outra empresa e recusado", () => {
  assertEquals(destinoPermitido("c1", "c2"), false);
});

Deno.test("destino da mesma empresa e aceito", () => {
  assertEquals(destinoPermitido("c1", "c1"), true);
});

Deno.test("mensagem e destino globais (sem empresa) casam", () => {
  assertEquals(destinoPermitido(null, null), true);
});

Deno.test("mensagem global nao pode ir para empresa especifica", () => {
  assertEquals(destinoPermitido(null, "c1"), false);
});
