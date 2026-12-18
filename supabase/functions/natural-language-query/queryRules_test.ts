import { assertEquals, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  MAX_PALAVRAS,
  TABELAS_BUSCAVEIS,
  TETO_RESULTADOS,
  TETO_RESULTADOS_PADRAO,
  extrairPalavras,
  filtroIlike,
  mensagemErroPublica,
  normalizar,
  normalizarLimite,
  normalizarTabelas,
  pontuar,
  ranquear,
  termoSeguro,
  termosSeguros,
} from "./queryRules.ts";

Deno.test("normalizar remove acento e caixa", () => {
  assertEquals(normalizar("Informação"), "informacao");
  assertEquals(normalizar("JOSÉ"), "jose");
  assertEquals(normalizar(null), "");
  assertEquals(normalizar(42), "42");
});

Deno.test("extrairPalavras acha palavra acentuada digitada sem acento", () => {
  assertEquals(extrairPalavras("informacao"), ["informacao"]);
  assertEquals(extrairPalavras("informação"), ["informacao"]);
});

Deno.test("extrairPalavras nao parte a palavra no acento", () => {
  // O regex antigo rodava depois de toLowerCase e sem NFD: "ação" virava
  // "a" + "o" e a palavra sumia do filtro.
  const r = extrairPalavras("violação");
  assertEquals(r, ["violacao"]);
});

Deno.test("extrairPalavras descarta palavras vazias em portugues", () => {
  const r = extrairPalavras("mostrar todos os funcionarios do departamento");
  assertEquals(r, ["funcionarios", "departamento"]);
});

Deno.test("extrairPalavras descarta palavras vazias em ingles", () => {
  assertEquals(extrairPalavras("show all the employees from sales"), ["employees", "sales"]);
});

Deno.test("extrairPalavras remove repeticao preservando a ordem", () => {
  assertEquals(extrairPalavras("jose jose silva"), ["jose", "silva"]);
});

Deno.test("extrairPalavras limita a quantidade de termos", () => {
  const r = extrairPalavras(
    "alfa beta gama delta epsilon zeta eta theta iota kappa lambda mu nu xi"
  );
  assertEquals(r.length, MAX_PALAVRAS);
});

Deno.test("extrairPalavras devolve vazio para pergunta sem conteudo", () => {
  assertEquals(extrairPalavras(""), []);
  assertEquals(extrairPalavras("a ou e"), []);
  assertEquals(extrairPalavras("!!!"), []);
});

Deno.test("termoSeguro neutraliza virgula (injecao de clausula)", () => {
  assertEquals(termoSeguro("x,name.ilike.%a%"), "x name ilike a");
  assert(!termoSeguro("a,b").includes(","));
});

Deno.test("termoSeguro neutraliza parenteses e barra", () => {
  assert(!termoSeguro("a)(b").includes("("));
  assert(!termoSeguro("a)(b").includes(")"));
  assert(!termoSeguro("a/b").includes("/"));
});

Deno.test("termoSeguro remove curingas do ilike", () => {
  assert(!termoSeguro("100%").includes("%"));
  assert(!termoSeguro("a*b").includes("*"));
});

Deno.test("termoSeguro mantem letras, numero, hifen e underline", () => {
  assertEquals(termoSeguro("maria-silva"), "maria-silva");
  assertEquals(termoSeguro("pessoa_fisica"), "pessoa_fisica");
  assertEquals(termoSeguro("turno 3"), "turno 3");
});

Deno.test("termosSeguros remove vazio e repetido", () => {
  assertEquals(termosSeguros(["jose", "JOSE", "  ", "!!", "silva"]), ["jose", "silva"]);
});

Deno.test("filtroIlike monta um padrao por coluna", () => {
  const f = filtroIlike(["name", "email"], ["jose"]);
  assertEquals(f, "name.ilike.%jose%,email.ilike.%jose%");
});

Deno.test("filtroIlike cruza todas as colunas com todos os termos", () => {
  const f = filtroIlike(["a", "b"], ["x", "y"]);
  assertEquals(f?.split(",").length, 4);
});

Deno.test("filtroIlike devolve null sem termo utilizavel", () => {
  assertEquals(filtroIlike(["name"], []), null);
  assertEquals(filtroIlike(["name"], ["", "!!"]), null);
  assertEquals(filtroIlike([], ["jose"]), null);
});

Deno.test("filtroIlike aceita o operador imatch", () => {
  assertEquals(filtroIlike(["name"], ["jose"], "imatch"), "name.imatch.%jose%");
});

Deno.test("filtroIlike nao deixa virgula do usuario virar clausula nova", () => {
  const f = filtroIlike(["name"], ["a,email.eq.x"]);
  assertEquals(f?.split(",").length, 1);
  assert(!f?.includes("email.eq"));
});

Deno.test("normalizarTabelas aceita array valido", () => {
  assertEquals(normalizarTabelas(["employees", "violations"]), ["employees", "violations"]);
});

Deno.test("normalizarTabelas cai no padrao quando nada e valido", () => {
  assertEquals(normalizarTabelas(undefined), [...TABELAS_BUSCAVEIS]);
  assertEquals(normalizarTabelas([]), [...TABELAS_BUSCAVEIS]);
  assertEquals(normalizarTabelas(["inventada"]), [...TABELAS_BUSCAVEIS]);
});

Deno.test("normalizarTabelas aceita string solta e remove repeticao", () => {
  assertEquals(normalizarTabelas("employees"), ["employees"]);
  assertEquals(normalizarTabelas(["activities", "activities"]), ["activities"]);
});

Deno.test("normalizarTabelas ignora item que nao e texto", () => {
  assertEquals(normalizarTabelas(["employees", 7, null]), ["employees"]);
});

Deno.test("normalizarLimite aplica padrao, piso e teto", () => {
  assertEquals(normalizarLimite(undefined), TETO_RESULTADOS_PADRAO);
  assertEquals(normalizarLimite(0), TETO_RESULTADOS_PADRAO);
  assertEquals(normalizarLimite(-3), TETO_RESULTADOS_PADRAO);
  assertEquals(normalizarLimite("abc"), TETO_RESULTADOS_PADRAO);
  assertEquals(normalizarLimite(5), 5);
  assertEquals(normalizarLimite("7"), 7);
  assertEquals(normalizarLimite(1e9), TETO_RESULTADOS);
});

Deno.test("normalizarLimite nunca devolve NaN (derrubava o .limit)", () => {
  assert(Number.isFinite(normalizarLimite("x")));
  assert(Number.isFinite(normalizarLimite(NaN)));
});

Deno.test("pontuar valoriza casamento exato acima de parcial", () => {
  const exato = pontuar([{ texto: "jose", peso: 1 }], ["jose"]);
  const parcial = pontuar([{ texto: "jose silva", peso: 1 }], ["jose"]);
  assert(exato > parcial, `${exato} deveria ser > ${parcial}`);
});

Deno.test("pontuar compara sem acento", () => {
  const s = pontuar(
    [{ texto: "Informação" }].map((c) => ({ ...c, peso: 1 })),
    ["informacao"]
  );
  assert(s > 0);
});

Deno.test("pontuar zera quando nada casa", () => {
  assertEquals(pontuar([{ texto: "jose", peso: 1 }], ["maria"]), 0);
});

Deno.test("pontuar nao empata resultados diferentes em 1.0", () => {
  const a = pontuar(
    [
      { texto: "jose", peso: 1 },
      { texto: "jose", peso: 1 },
      { texto: "jose", peso: 1 },
    ],
    ["jose"]
  );
  const b = pontuar([{ texto: "jose maria", peso: 1 }], ["jose"]);
  assert(a > b, `${a} deveria ser > ${b}`);
});

Deno.test("pontuar exige cobrir todos os termos para nota maxima", () => {
  const um = pontuar([{ texto: "alfa", peso: 1 }], ["alfa", "beta"]);
  const dois = pontuar(
    [
      { texto: "alfa", peso: 1 },
      { texto: "beta", peso: 1 },
    ],
    ["alfa", "beta"]
  );
  assert(dois > um);
});

Deno.test("pontuar devolve 0 sem termos", () => {
  assertEquals(pontuar([{ texto: "x", peso: 1 }], []), 0);
});

Deno.test("ranquear ordena por score e corta", () => {
  const r = ranquear([{ score: 0.2 }, { score: 0.9 }, { score: 0.5 }], 2);
  assertEquals(r, [{ score: 0.9 }, { score: 0.5 }]);
});

Deno.test("ranquear mantem ordem de chegada no empate", () => {
  const a = { score: 1, n: "a" };
  const b = { score: 1, n: "b" };
  assertEquals(
    ranquear([a, b], 5).map((x) => x.n),
    ["a", "b"]
  );
});

Deno.test("ranquear nao altera o array original", () => {
  const orig = [{ score: 0.1 }, { score: 0.9 }];
  ranquear(orig, 5);
  assertEquals(orig[0].score, 0.1);
});

Deno.test("mensagemErroPublica esconde erro de banco", () => {
  assertEquals(
    mensagemErroPublica(new Error('relation "public.employees" does not exist')),
    "query_failed"
  );
  assertEquals(mensagemErroPublica(new Error("PGRST100 parser error")), "query_failed");
  assertEquals(mensagemErroPublica(new Error("column employees.x does not exist")), "query_failed");
});

Deno.test("mensagemErroPublica mantem mensagem propria e corta stack", () => {
  assertEquals(mensagemErroPublica(new Error("falha amigavel\n  at x.ts:1")), "falha amigavel");
  assertEquals(mensagemErroPublica(""), "query_failed");
  assertEquals(mensagemErroPublica(null), "query_failed");
});
