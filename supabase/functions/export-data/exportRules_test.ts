import { assert, assertEquals, assertFalse } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  COLUNAS_FILTRAVEIS,
  csvEscape,
  contentTypeDe,
  filtrosPermitidos,
  formatoValido,
  recursoValido,
  toCsv,
} from "./exportRules.ts";

Deno.test("recurso fora da whitelist e recusado", () => {
  for (const r of ["users", "auth", "companies", "profiles", "", null, 12, {}]) {
    assertFalse(recursoValido(r), `deveria recusar ${JSON.stringify(r)}`);
  }
});

Deno.test("recursos da whitelist passam", () => {
  for (const r of [
    "employees",
    "activities",
    "violations",
    "devices",
    "keystroke_logs",
    "click_logs",
  ]) {
    assert(recursoValido(r), `deveria aceitar ${r}`);
  }
});

Deno.test("formato: so json e csv", () => {
  assert(formatoValido("csv"));
  assert(formatoValido("json"));
  assertFalse(formatoValido("xlsx"));
  assertFalse(formatoValido("pdf"));
  assertFalse(formatoValido(undefined));
});

Deno.test("company_id no filtro NAO vira filtro: escopo de tenant fica de pe", () => {
  // O ataque: mandar filters.company_id da empresa alvo para anular o escopo.
  const f = filtrosPermitidos({ company_id: "empresa-alvo", device_id: "dev-1" });
  assertEquals(f, [{ coluna: "device_id", valor: "dev-1" }]);
  assertFalse(COLUNAS_FILTRAVEIS.includes("company_id" as never));
});

Deno.test("colunas fora da whitelist sao ignoradas sem quebrar o resto", () => {
  const f = filtrosPermitidos({ id: "a", agent_id: "b", password: "x", token: "y" });
  assertEquals(
    f.map((x) => x.coluna),
    ["id", "agent_id"]
  );
});

Deno.test("valor nao escalar e descartado", () => {
  const f = filtrosPermitidos({
    id: { $ne: "x" },
    agent_id: ["a", "b"],
    device_id: "ok",
    status: null,
  });
  assertEquals(f, [{ coluna: "device_id", valor: "ok" }]);
});

Deno.test("filtros ausentes ou invalidos devolvem lista vazia", () => {
  for (const v of [undefined, null, "texto", 42, []]) {
    assertEquals(filtrosPermitidos(v), []);
  }
});

Deno.test("csvEscape nao deixa virgula deslocar coluna", () => {
  assertEquals(csvEscape("Silva, Joao"), '"Silva, Joao"');
});

Deno.test("csvEscape dobra aspas", () => {
  assertEquals(csvEscape('ele disse "oi"'), '"ele disse ""oi"""');
});

Deno.test("csvEscape protege quebra de linha", () => {
  assertEquals(csvEscape("linha1\nlinha2"), '"linha1\nlinha2"');
  assertEquals(csvEscape("a\r\nb"), '"a\r\nb"');
});

Deno.test("csvEscape cobre o separador ; usado no Excel pt-BR", () => {
  assertEquals(csvEscape("a;b"), '"a;b"');
});

Deno.test("csvEscape: nulo vira vazio, objeto vira JSON", () => {
  assertEquals(csvEscape(null), "");
  assertEquals(csvEscape(undefined), "");
  assertEquals(csvEscape({ a: 1 }), '"{""a"":1}"');
  assertEquals(csvEscape(0), "0");
  assertEquals(csvEscape(false), "false");
});

Deno.test("toCsv usa colunas do primeiro registro e respeita a ordem", () => {
  const csv = toCsv([
    { b: 1, a: 2 },
    { a: 3, b: 4 },
  ]);
  assertEquals(csv, "b,a\n1,2\n4,3");
});

Deno.test("toCsv nao perde coluna ausente no meio", () => {
  assertEquals(toCsv([{ a: "x", b: "y" }, { a: "z" }]), "a,b\nx,y\nz,");
});

Deno.test("toCsv com lista vazia nao inventa cabecalho", () => {
  assertEquals(toCsv([]), "");
  assertEquals(toCsv(null), "");
  assertEquals(toCsv(undefined), "");
});

Deno.test("toCsv aplica o escape em cada celula", () => {
  assertEquals(
    toCsv([{ nome: "Silva, Joao", obs: 'diz "ok"' }]),
    'nome,obs\n"Silva, Joao","diz ""ok"""'
  );
});

Deno.test("contentType diz o charset para o download nao sair com acento trocado", () => {
  assertEquals(contentTypeDe("csv"), "text/csv; charset=utf-8");
  assertEquals(contentTypeDe("json"), "application/json");
});
