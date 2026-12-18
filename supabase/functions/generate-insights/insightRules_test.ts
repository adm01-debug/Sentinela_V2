import { assertEquals, assert } from "jsr:@std/assert@1";
import {
  contarSeveridade,
  inativos,
  instanteDaAmostra,
  janelaDeTendencia,
  normalizarTipos,
  nomeNormalizado,
  produtividadeMedia,
  segundos,
  TIPOS_PADRAO,
  textoDeTendencia,
} from "./insightRules.ts";

const HORA = 60 * 60 * 1000;
const AGORA = Date.parse("2026-12-03T12:00:00Z");

function amostra(over: Partial<Record<string, unknown>> = {}) {
  return {
    employee_name: "Ana",
    recorded_at: new Date(AGORA - HORA).toISOString(),
    created_at: new Date(AGORA - HORA).toISOString(),
    active_time_seconds: 60,
    idle_time_seconds: 40,
    ...over,
  } as never;
}

Deno.test("instanteDaAmostra cai para created_at quando recorded_at e invalido", () => {
  const t = instanteDaAmostra(amostra({ recorded_at: "nao-e-data" }));
  assertEquals(t, AGORA - HORA);
});

Deno.test("instanteDaAmostra devolve null quando nada e data", () => {
  assertEquals(instanteDaAmostra(amostra({ recorded_at: null, created_at: "x" })), null);
  assertEquals(instanteDaAmostra(amostra({ recorded_at: null, created_at: undefined })), null);
});

Deno.test("amostra sem data nao entra em nenhuma janela", () => {
  const j = janelaDeTendencia([amostra({ recorded_at: null, created_at: null })], AGORA);
  assertEquals(j.hoje, 0);
  assertEquals(j.ontem, 0);
});

Deno.test("janela separa hoje e ontem", () => {
  const j = janelaDeTendencia(
    [
      amostra({ recorded_at: new Date(AGORA - 1 * HORA).toISOString() }),
      amostra({ recorded_at: new Date(AGORA - 2 * HORA).toISOString() }),
      amostra({ recorded_at: new Date(AGORA - 30 * HORA).toISOString() }),
      amostra({ recorded_at: new Date(AGORA - 36 * HORA).toISOString() }),
      // 60h atras fica fora das duas janelas: nao conta para nenhuma delas.
      amostra({ recorded_at: new Date(AGORA - 60 * HORA).toISOString() }),
    ],
    AGORA
  );
  assertEquals(j.hoje, 2);
  assertEquals(j.ontem, 2);
  assertEquals(j.variacaoPercentual, 0);
});

Deno.test("fronteira de 24h e exata nao vira hoje", () => {
  const j = janelaDeTendencia(
    [amostra({ recorded_at: new Date(AGORA - 24 * HORA).toISOString() })],
    AGORA
  );
  assertEquals(j.hoje, 0);
  assertEquals(j.ontem, 1);
});

Deno.test("amostra do futuro (relogio adiantado) e ignorada", () => {
  const j = janelaDeTendencia(
    [amostra({ recorded_at: new Date(AGORA + HORA).toISOString() })],
    AGORA
  );
  assertEquals(j.hoje, 0);
  assertEquals(j.ontem, 0);
});

Deno.test("sem amostra de ontem nao ha variacao", () => {
  const j = janelaDeTendencia([amostra()], AGORA);
  assertEquals(j.variacaoPercentual, null);
  assertEquals(textoDeTendencia(j), null);
});

Deno.test("variacao pequena nao gera insight", () => {
  const j = { hoje: 11, ontem: 10, variacaoPercentual: 10 };
  assertEquals(textoDeTendencia(j), null);
});

Deno.test("variacao no limite de 20% ainda nao gera insight", () => {
  assertEquals(textoDeTendencia({ hoje: 12, ontem: 10, variacaoPercentual: 20 }), null);
});

Deno.test("queda forte vira high e traz os numeros reais", () => {
  const t = textoDeTendencia({ hoje: 2, ontem: 10, variacaoPercentual: -80 });
  assert(t);
  assertEquals(t.subiu, false);
  assertEquals(t.severidade, "high");
  assert(t.texto.includes("decreased"));
  assert(t.texto.includes("80.0%"));
  assert(t.texto.includes("2 vs 10"));
});

Deno.test("alta entre 20 e 50 e medium", () => {
  const t = textoDeTendencia({ hoje: 15, ontem: 10, variacaoPercentual: 50 });
  assert(t);
  assertEquals(t.severidade, "medium");
});

Deno.test("variacao nao finita nao gera insight", () => {
  assertEquals(textoDeTendencia({ hoje: 1, ontem: 0, variacaoPercentual: Infinity }), null);
  assertEquals(textoDeTendencia({ hoje: 1, ontem: 0, variacaoPercentual: NaN }), null);
});

Deno.test("nomeNormalizado ignora acento, caixa e espaco sobrando", () => {
  assertEquals(nomeNormalizado("  JOSÉ   da Silva "), "jose da silva");
  assertEquals(nomeNormalizado(null), "");
  assertEquals(nomeNormalizado(undefined), "");
});

Deno.test("colaborador com acento nao aparece como inativo", () => {
  const r = inativos([amostra({ employee_name: "jose da silva" })], [{ name: "José da Silva" }]);
  assertEquals(r.length, 0);
});

Deno.test("espaco sobrando na amostra nao some com o colaborador", () => {
  const r = inativos([amostra({ employee_name: " Ana  " })], [{ name: "Ana" }]);
  assertEquals(r.length, 0);
});

Deno.test("colaborador sem nome nao conta como inativo", () => {
  const r = inativos([], [{ name: null }, { name: "   " }]);
  assertEquals(r.length, 0);
});

Deno.test("colaborador realmente parado e listado", () => {
  const r = inativos([amostra({ employee_name: "Ana" })], [{ name: "Ana" }, { name: "Bruno" }]);
  assertEquals(r.length, 1);
  assertEquals(r[0].name, "Bruno");
});

Deno.test("segundos descarta nulo, negativo e texto", () => {
  assertEquals(segundos(null), 0);
  assertEquals(segundos(-5), 0);
  assertEquals(segundos("abc"), 0);
  assertEquals(segundos("12.9"), 12);
  assertEquals(segundos(Infinity), 0);
});

Deno.test("produtividade ignora amostra sem base em vez de contar zero", () => {
  const r = produtividadeMedia([
    amostra({ active_time_seconds: 80, idle_time_seconds: 20 }),
    amostra({ active_time_seconds: null, idle_time_seconds: null }),
    amostra({ active_time_seconds: 0, idle_time_seconds: 0 }),
  ]);
  assertEquals(r, 80);
});

Deno.test("produtividade negativa nao passa de 100", () => {
  const r = produtividadeMedia([amostra({ active_time_seconds: 100, idle_time_seconds: -50 })]);
  assertEquals(r, 100);
});

Deno.test("produtividade sem nenhuma base e null", () => {
  assertEquals(
    produtividadeMedia([amostra({ active_time_seconds: 0, idle_time_seconds: 0 })]),
    null
  );
  assertEquals(produtividadeMedia([]), null);
});

Deno.test("produtividade mistura amostras com pesos iguais", () => {
  const r = produtividadeMedia([
    amostra({ active_time_seconds: 10, idle_time_seconds: 90 }),
    amostra({ active_time_seconds: 90, idle_time_seconds: 10 }),
  ]);
  assertEquals(r, 50);
});

Deno.test("contarSeveridade ignora caixa e espaco e conta alta separado", () => {
  const r = contarSeveridade([
    { severity: " Critical " },
    { severity: "critical" },
    { severity: "HIGH" },
    { severity: "low" },
    { severity: null },
    {},
  ]);
  assertEquals(r.critica, 2);
  assertEquals(r.alta, 1);
  assertEquals(r.total, 6);
});

Deno.test("tipos ausentes viram o padrao", () => {
  assertEquals(normalizarTipos(undefined), [...TIPOS_PADRAO]);
  assertEquals(normalizarTipos(null), [...TIPOS_PADRAO]);
});

Deno.test("string solta e aceita como um tipo unico", () => {
  assertEquals(normalizarTipos("trend"), ["trend"]);
});

Deno.test("tipo desconhecido nao derruba a chamada", () => {
  assertEquals(normalizarTipos(["trend", "hack", 42, null]), ["trend"]);
});

Deno.test("tipo repetido aparece uma vez", () => {
  assertEquals(normalizarTipos(["trend", "TREND", " trend "]), ["trend"]);
});

Deno.test("tipo que o servidor ainda nao produz e descartado", () => {
  assertEquals(normalizarTipos(["prediction"]), []);
});

Deno.test("corpo sem forma de lista devolve vazio", () => {
  assertEquals(normalizarTipos({ a: 1 }), []);
});
