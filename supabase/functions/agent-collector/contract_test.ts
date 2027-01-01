import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { agentCollectorSchema } from "../_shared/validation.ts";

Deno.test("Agent Collector Contract - Valid Payload", () => {
  const validPayload = {
    employee_id: "550e8400-e29b-41d4-a716-446655440000",
    device_id: "device-123",
    data_type: "activity",
    data: { keystrokes: 10 },
    timestamp: new Date().toISOString(),
  };

  const result = agentCollectorSchema.safeParse(validPayload);
  assertEquals(result.success, true);
});

Deno.test("Agent Collector Contract - Invalid Payload (Missing Field)", () => {
  const invalidPayload = {
    employee_id: "550e8400-e29b-41d4-a716-446655440000",
    // device_id missing
    data_type: "activity",
    data: {},
  };

  const result = agentCollectorSchema.safeParse(invalidPayload);
  assertEquals(result.success, false);
  if (!result.success) {
    const issues = result.error.issues;
    assertEquals(
      issues.some((i) => i.path.includes("device_id")),
      true
    );
  }
});

Deno.test("Agent Collector Contract - Invalid Data Type", () => {
  const invalidPayload = {
    employee_id: "550e8400-e29b-41d4-a716-446655440000",
    device_id: "device-123",
    data_type: "invalid_type",
    data: {},
  };

  const result = agentCollectorSchema.safeParse(invalidPayload);
  assertEquals(result.success, false);
});

/**
 * Contrato estatico: todo `data_type` aceito pelo schema precisa ter `case` no
 * switch.
 *
 * Quatro dos nove tipos eram tratados; os outros cinco caiam num
 * `default: result = { error: null }` e a funcao respondia 200. O agente
 * considerava entregue e digitacao, tempo ocioso e jornada nunca chegavam a
 * tabela nenhuma. Um tipo novo no enum sem `case` volta a cair nesse buraco em
 * silencio — este teste quebra antes.
 */
Deno.test("Agent Collector - todo data_type do schema tem case no switch", async () => {
  const fonte = await Deno.readTextFile(new URL("./index.ts", import.meta.url).pathname);

  const enumBloco = fonte.match(/data_type: z\.enum\(\[([\s\S]*?)\]\)/);
  assertEquals(Boolean(enumBloco), true, "nao achei o enum de data_type");
  // Aspas simples ou duplas: o `prettier` do repo converte o arquivo para
  // aspas duplas, e so casar aspas simples fazia o parser achar 0 tipos.
  // `consent_check` e tratado antes do switch (`if (data_type === ...)`) porque
  // responde com o aceite e nao grava evento; por isso tambem conta como tratado.
  const tipos = [...enumBloco![1].matchAll(/["']([a-z_]+)["']/g)].map((m) => m[1]);
  assertEquals(tipos.length >= 10, true, `enum com ${tipos.length} tipos, esperava 10+`);

  const semCase = tipos.filter(
    (t) =>
      !fonte.includes(`case '${t}':`) &&
      !fonte.includes(`case "${t}":`) &&
      !fonte.includes(`data_type === "${t}"`) &&
      !fonte.includes(`data_type === '${t}'`)
  );
  assertEquals(
    semCase,
    [],
    `data_type sem tratamento (cairia no default respondendo 200): ${semCase.join(", ")}`
  );
});

// O `default` do switch existia para "tipo nao tratado" e devolvia sucesso.
// Com todos os tipos cobertos ele some: tipo fora do enum ja e recusado com 422
// na validacao, antes de chegar ao switch.
Deno.test("Agent Collector - nao existe mais default devolvendo sucesso", async () => {
  const fonte = await Deno.readTextFile(new URL("./index.ts", import.meta.url).pathname);
  assertEquals(fonte.includes("default:\n        result = { error: null };"), false);
});
