import { assertEquals } from "jsr:@std/assert@1";
import {
  blocosDeInsert,
  carimboDaDeteccao,
  codigoDoClassificador,
  contagemDeOcorrencias,
  idUuid,
  normalizarRemessa,
  politicaDoIncidente,
  resumoDaRemessa,
  textoOuNulo,
} from "./incidentRules.ts";

const chave = { company_id: "c1", employee_name: "José", device_name: "PC-1" };
const agora = Date.parse("2026-01-01T12:00:00.000Z");
const uuid = "11111111-2222-3333-4444-555555555555";

Deno.test("uuid so aceita formato valido", () => {
  assertEquals(idUuid(uuid), uuid);
  assertEquals(idUuid("abc"), null);
  assertEquals(idUuid(42), null);
});

Deno.test("texto vazio vira nulo e longo e cortado", () => {
  assertEquals(textoOuNulo("   "), null);
  assertEquals(textoOuNulo(null), null);
  assertEquals(textoOuNulo("a".repeat(600))?.length, 500);
});

Deno.test("classificador objeto nao derruba", () => {
  assertEquals(codigoDoClassificador({ classifiers: [{ code: "CPF" }] }), "CPF");
  assertEquals(codigoDoClassificador({ classifiers: [{ foo: 1 }] }), null);
});

Deno.test("classificador prefere lista de strings", () => {
  assertEquals(codigoDoClassificador({ classifiers: ["EMAIL"] }), "EMAIL");
});

Deno.test("politica ignora id que nao e uuid", () => {
  assertEquals(politicaDoIncidente({ policy_id: "x" }), null);
  assertEquals(politicaDoIncidente({ policy_ids: ["x", uuid] }), uuid);
});

Deno.test("contagem invalida vira 1 e negativa tambem", () => {
  assertEquals(contagemDeOcorrencias("abc"), 1);
  assertEquals(contagemDeOcorrencias(0), 1);
  assertEquals(contagemDeOcorrencias(-7), 1);
});

Deno.test("contagem aceita string numerica e tem teto", () => {
  assertEquals(contagemDeOcorrencias("12"), 12);
  assertEquals(contagemDeOcorrencias(9e12), 1_000_000);
});

Deno.test("data invalida vira agora", () => {
  assertEquals(carimboDaDeteccao("nada", agora), "2026-01-01T12:00:00.000Z");
});

Deno.test("relogio adiantado e corrigido para agora", () => {
  assertEquals(carimboDaDeteccao("2099-01-01T00:00:00.000Z", agora), "2026-01-01T12:00:00.000Z");
});

Deno.test("data passada e mantida", () => {
  assertEquals(carimboDaDeteccao("2025-12-31T00:00:00.000Z", agora), "2025-12-31T00:00:00.000Z");
});

Deno.test("entrada que nao e objeto e descartada, nao derruba", () => {
  const r = normalizarRemessa([null, "x", 42, { source_type: "clipboard" }], chave, agora, null);
  assertEquals(r.linhas.length, 1);
  assertEquals(r.descartados, 3);
});

Deno.test("severidade e normalizada na linha", () => {
  const r = normalizarRemessa([{ severity: "CRITICAL" }], chave, agora, null);
  assertEquals(r.linhas[0].severity, "critical");
});

Deno.test("severidade desconhecida vira medium", () => {
  const r = normalizarRemessa([{ severity: "urgentissimo" }], chave, agora, null);
  assertEquals(r.linhas[0].severity, "medium");
});

Deno.test("chave do agente manda no colaborador e no device", () => {
  const r = normalizarRemessa(
    [{ employee_name: "Outro", device_name: "PC-9" }],
    chave,
    agora,
    null
  );
  assertEquals(r.linhas[0].employee_name, "José");
  assertEquals(r.linhas[0].device_name, "PC-1");
});

Deno.test("empresa vem sempre da chave, nunca do corpo", () => {
  const r = normalizarRemessa([{ company_id: "outra" }], chave, agora, null);
  assertEquals(r.linhas[0].company_id, "c1");
});

Deno.test("lote acima do teto e cortado e contado", () => {
  const entrada = Array.from({ length: 600 }, () => ({}));
  const r = normalizarRemessa(entrada, chave, agora, null);
  assertEquals(r.linhas.length, 500);
  assertEquals(r.descartados, 100);
});

Deno.test("blocos respeitam o tamanho", () => {
  assertEquals(
    blocosDeInsert(Array.from({ length: 450 }, () => 0)).map((b) => b.length),
    [200, 200, 50]
  );
});

Deno.test("tudo certo responde 200", () => {
  const r = resumoDaRemessa({
    gravados: 2,
    descartados: 0,
    alertas: 1,
    erroDeGravacao: false,
    erroDeLog: false,
    erroDeAlerta: false,
  });
  assertEquals(r.http, 200);
  assertEquals(r.body.inserted, 2);
});

Deno.test("nada gravado por erro de banco responde 500", () => {
  const r = resumoDaRemessa({
    gravados: 0,
    descartados: 0,
    alertas: 0,
    erroDeGravacao: true,
    erroDeLog: false,
    erroDeAlerta: false,
  });
  assertEquals(r.http, 500);
});

Deno.test("falha de log de redacao responde 207", () => {
  const r = resumoDaRemessa({
    gravados: 3,
    descartados: 0,
    alertas: 2,
    erroDeGravacao: false,
    erroDeLog: true,
    erroDeAlerta: false,
  });
  assertEquals(r.http, 207);
  assertEquals((r.body.reasons as string[]).includes("redaction_log_failed"), true);
});

Deno.test("entrada descartada aparece na resposta", () => {
  const r = resumoDaRemessa({
    gravados: 1,
    descartados: 2,
    alertas: 0,
    erroDeGravacao: false,
    erroDeLog: false,
    erroDeAlerta: false,
  });
  assertEquals(r.http, 207);
  assertEquals(r.body.discarded, 2);
});
