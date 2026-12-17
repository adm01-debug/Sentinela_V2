import { assertEquals } from "jsr:@std/assert@1";
import {
  camposDoAlerta,
  inicioDaDedupe,
  mensagemDoAlerta,
  nomeDaIntegracao,
  severidadeDoMttr,
  tituloDoAlerta,
} from "./mttrRules.ts";

Deno.test("p95 abaixo de 30min nao gera alerta", () => {
  assertEquals(severidadeDoMttr(1799), null);
  assertEquals(severidadeDoMttr(0), null);
});

Deno.test("p95 em 30min ou mais vira warning", () => {
  assertEquals(severidadeDoMttr(1800), "warning");
  assertEquals(severidadeDoMttr(3599), "warning");
});

Deno.test("p95 em 60min ou mais vira critical", () => {
  assertEquals(severidadeDoMttr(3600), "critical");
  assertEquals(severidadeDoMttr(99999), "critical");
});

Deno.test("p95 nulo ou invalido nao alerta", () => {
  assertEquals(severidadeDoMttr(null), null);
  assertEquals(severidadeDoMttr(undefined), null);
  assertEquals(severidadeDoMttr("abc"), null);
});

Deno.test("p95 negativo nao alerta", () => {
  assertEquals(severidadeDoMttr(-100), null);
});

Deno.test("janela de dedupe cobre seis horas", () => {
  const agora = new Date("2026-12-03T12:00:00Z");
  assertEquals(inicioDaDedupe(agora), "2026-12-03T06:00:00.000Z");
});

Deno.test("nome nulo cai no id da integracao", () => {
  assertEquals(nomeDaIntegracao(null, "abc-123"), "abc-123");
});

Deno.test("sem nome nem id nao gera texto vazio", () => {
  assertEquals(nomeDaIntegracao(null, null), "integracao sem nome");
});

Deno.test("nome tira quebra de linha", () => {
  assertEquals(nomeDaIntegracao("Slack\nGeral", "x"), "Slack Geral");
});

Deno.test("titulo usa CRITICO em maiuscula sem acento perdido", () => {
  assertEquals(tituloDoAlerta("Geral", "critical"), "MTTR CRITICO - Geral");
  assertEquals(tituloDoAlerta("Geral", "warning"), "MTTR degradado - Geral");
});

Deno.test("mensagem mostra limite de 60min no critico", () => {
  const m = mensagemDoAlerta("critical", 5400);
  assertEquals(m.includes("1h30min"), true);
  assertEquals(m.includes("limite: 1h"), true);
});

Deno.test("mensagem mostra limite de 30min no warning", () => {
  const m = mensagemDoAlerta("warning", 1900);
  assertEquals(m.includes("limite: 30min"), true);
});

Deno.test("1810s aparece como 30min e nao como valor arredondado escondido", () => {
  const m = mensagemDoAlerta("warning", 1810);
  assertEquals(m.includes("30min"), true);
});

Deno.test("campos do alerta formatam todas as metricas", () => {
  const f = camposDoAlerta({
    integration_name: "Slack Geral",
    integration_id: "abc",
    recovery_events: 4,
    mttr_p50_seconds: 120,
    mttr_p95_seconds: 1900,
    mttr_max_seconds: 7200,
  });
  assertEquals(f.integration, "Slack Geral");
  assertEquals(f.eventos_recuperacao, "4");
  assertEquals(f.p50, "2min");
  assertEquals(f.p95, "32min");
  assertEquals(f.max, "2h");
});

Deno.test("campos com valores ausentes nao viram NaN", () => {
  const f = camposDoAlerta({ integration_id: "abc" });
  assertEquals(f.p50, "0s");
  assertEquals(f.p95, "0s");
  assertEquals(f.max, "0s");
  assertEquals(f.eventos_recuperacao, "0");
});
