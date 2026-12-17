import {
  contarAplicativos,
  contarPorSeveridade,
  distribuicaoPorHora,
  horasDoPeriodo,
  nomeParaFiltrar,
  picoDeHoras,
  pontuacaoDeProdutividade,
  type KeystrokeLike,
} from "./summaryRules.ts";

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}
function eq<T>(actual: T, esperado: T, msg: string) {
  if (JSON.stringify(actual) !== JSON.stringify(esperado)) {
    throw new Error(`${msg}: esperado ${JSON.stringify(esperado)}, veio ${JSON.stringify(actual)}`);
  }
}

function linha(over: Partial<KeystrokeLike>): KeystrokeLike {
  return {
    employee_name: "Maria",
    app_name: "Chrome",
    active_time_seconds: 0,
    idle_time_seconds: 0,
    recorded_at: null,
    created_at: "2026-01-01T10:00:00.000Z",
    ...over,
  };
}

Deno.test("nomeParaFiltrar aceita nome do funcionario", () => {
  eq(nomeParaFiltrar("Maria Silva"), "Maria Silva", "nome");
  eq(nomeParaFiltrar("  Maria Silva  "), "Maria Silva", "trim");
  eq(nomeParaFiltrar("João d'Ávila"), "João d'Ávila", "acento e apostrofo");
});

Deno.test("o bug: UUID enviado como employeeId nao vira filtro morto", () => {
  eq(nomeParaFiltrar("11111111-1111-1111-1111-111111111111"), null, "uuid descartado");
  eq(nomeParaFiltrar("00000000-0000-0000-0000-000000000000"), null, "uuid zero");
});

Deno.test("nomeParaFiltrar descarta vazio e nao-string", () => {
  eq(nomeParaFiltrar(""), null, "vazio");
  eq(nomeParaFiltrar("   "), null, "so espaco");
  eq(nomeParaFiltrar(null), null, "null");
  eq(nomeParaFiltrar(undefined), null, "undefined");
  eq(nomeParaFiltrar(42), null, "numero");
});

Deno.test("nome que apenas parece UUID continua valendo", () => {
  eq(
    nomeParaFiltrar("11111111-1111-1111-1111-11111111111x"),
    "11111111-1111-1111-1111-11111111111x",
    "12o caractere invalido"
  );
});

Deno.test("horasDoPeriodo cobre os tres periodos e cai em 24h", () => {
  eq(horasDoPeriodo("day"), 24, "day");
  eq(horasDoPeriodo("week"), 168, "week");
  eq(horasDoPeriodo("month"), 720, "month");
  eq(horasDoPeriodo("ano"), 24, "desconhecido");
  eq(horasDoPeriodo(undefined), 24, "undefined");
});

Deno.test("contarAplicativos ignora app nulo no denominador", () => {
  const apps = contarAplicativos([
    linha({ app_name: "Chrome" }),
    linha({ app_name: "Chrome" }),
    linha({ app_name: "Slack" }),
    linha({ app_name: null }),
    linha({ app_name: null }),
  ]);
  eq(apps[0], { nome: "Chrome", count: 2, percentage: 67 }, "chrome");
  eq(apps[1], { nome: "Slack", count: 1, percentage: 33 }, "slack");
});

Deno.test("contarAplicativos: sem app nenhum devolve lista vazia", () => {
  eq(contarAplicativos([linha({ app_name: null })]), [], "vazio");
  eq(contarAplicativos([]), [], "sem linhas");
});

Deno.test("contarAplicativos devolve no maximo 5 e ordena por uso", () => {
  const linhas: KeystrokeLike[] = [];
  for (const app of ["A", "B", "C", "D", "E", "F"]) linhas.push(linha({ app_name: app }));
  for (let i = 0; i < 3; i++) linhas.push(linha({ app_name: "F" }));
  const apps = contarAplicativos(linhas);
  eq(apps.length, 5, "limite");
  eq(apps[0].nome, "F", "mais usado primeiro");
});

Deno.test("pontuacaoDeProdutividade e ativo sobre o total", () => {
  eq(
    pontuacaoDeProdutividade([linha({ active_time_seconds: 70, idle_time_seconds: 30 })]),
    70,
    "70%"
  );
});

Deno.test("pontuacaoDeProdutividade sem tempo registrado e 0, nao NaN", () => {
  eq(pontuacaoDeProdutividade([]), 0, "vazio");
  eq(
    pontuacaoDeProdutividade([linha({ active_time_seconds: 0, idle_time_seconds: 0 })]),
    0,
    "zero"
  );
  eq(
    pontuacaoDeProdutividade([linha({ active_time_seconds: null, idle_time_seconds: null })]),
    0,
    "null"
  );
});

Deno.test("pontuacaoDeProdutividade soma todas as linhas", () => {
  eq(
    pontuacaoDeProdutividade([
      linha({ active_time_seconds: 60, idle_time_seconds: 0 }),
      linha({ active_time_seconds: 0, idle_time_seconds: 60 }),
    ]),
    50,
    "metade"
  );
});

Deno.test("distribuicaoPorHora sempre tem 24 baldes", () => {
  const { distribuicao } = distribuicaoPorHora([linha({})], () => 9);
  eq(distribuicao.length, 24, "24 horas");
  eq(distribuicao[9].count, 1, "hora 9");
  eq(distribuicao[0].count, 0, "hora 0 vazia");
});

Deno.test("distribuicaoPorHora ignora hora invalida", () => {
  const { distribuicao } = distribuicaoPorHora([linha({})], () => null);
  assert(
    distribuicao.every((d) => d.count === 0),
    "nada contado"
  );
  const { distribuicao: d2 } = distribuicaoPorHora([linha({})], () => 24);
  eq(
    d2.reduce((s, d) => s + d.count, 0),
    0,
    "hora 24 descartada"
  );
});

Deno.test("picoDeHoras devolve as 3 maiores, empate pela hora menor", () => {
  const pico = picoDeHoras({ 9: 5, 14: 9, 10: 5, 16: 1 });
  eq(pico[0], { hour: 14, count: 9 }, "primeiro");
  eq(pico[1], { hour: 9, count: 5 }, "empate resolve por hora");
  eq(pico[2], { hour: 10, count: 5 }, "terceiro");
});

Deno.test("contarPorSeveridade agrupa e trata severidade ausente", () => {
  const r = contarPorSeveridade([
    { severity: "high" },
    { severity: "high" },
    { severity: "low" },
    { severity: null },
    {},
  ]);
  eq(r, { high: 2, low: 1, unknown: 2 }, "agrupado");
});
