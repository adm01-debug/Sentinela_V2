import { assertEquals, assertFalse, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  cpfPlausivel,
  fonteValida,
  FONTES_VALIDAS,
  mascararCpf,
  nomeDasVariaveis,
  nomeDoContato,
  paraTexto,
  situacaoDoColaborador,
} from "./syncRules.ts";

Deno.test("mascararCpf: formato brasileiro vira 123.***.***-01", () => {
  assertEquals(mascararCpf("123.456.789-01"), "123.***.***-01");
  assertEquals(mascararCpf("12345678901"), "123.***.***-01");
});

Deno.test("mascararCpf: CPF com digito faltando vira null, nunca meio mascarado", () => {
  assertEquals(mascararCpf("1234567890"), null);
  assertEquals(mascararCpf("123456789012"), null);
});

Deno.test("mascararCpf: vazio e nulo viram null", () => {
  assertEquals(mascararCpf(null), null);
  assertEquals(mascararCpf(undefined), null);
  assertEquals(mascararCpf(""), null);
});

Deno.test("mascararCpf: nao deixa o miolo do documento vazar", () => {
  const r = mascararCpf("987.654.321-00");
  assert(r !== null);
  assertFalse(r.includes("654"));
  assertFalse(r.includes("321"));
});

Deno.test("cpfPlausivel: digitos repetidos nao sao CPF real", () => {
  assertEquals(cpfPlausivel("000.000.000-00"), false);
  assertEquals(cpfPlausivel("11111111111"), false);
  assertEquals(cpfPlausivel("99999999999"), false);
});

Deno.test("cpfPlausivel: documento normal passa", () => {
  assertEquals(cpfPlausivel("123.456.789-01"), true);
  assertEquals(cpfPlausivel("12345678901"), true);
});

Deno.test("paraTexto junta array com virgula", () => {
  assertEquals(paraTexto(["a", "b", "c"]), "a, b, c");
});

Deno.test("paraTexto descarta nulos e vazios", () => {
  assertEquals(paraTexto(["a", null, "", "  ", "b"]), "a, b");
});

Deno.test("paraTexto devolve null quando nada sobra", () => {
  assertEquals(paraTexto([]), null);
  assertEquals(paraTexto(["", "  ", null]), null);
  assertEquals(paraTexto(null), null);
  assertEquals(paraTexto("texto solto"), null);
});

Deno.test("fonteValida aceita as tres e recusa o resto", () => {
  for (const f of ["singu", "departamento_pessoal", "promo_gifts"]) assert(fonteValida(f));
  for (const f of ["outra", "", null, 1, {}]) assertFalse(fonteValida(f));
});

Deno.test("cada fonte tem credencial propria: nenhuma herda a de outra", () => {
  const nomes = FONTES_VALIDAS.map((f) => nomeDasVariaveis(f));
  const urls = nomes.map((n) => n.url);
  const keys = nomes.map((n) => n.key);
  assertEquals(new Set(urls).size, 3);
  assertEquals(new Set(keys).size, 3);
});

Deno.test("nome das variaveis segue o padrao <FONTE>_SUPABASE_URL / _SERVICE_KEY", () => {
  assertEquals(nomeDasVariaveis("singu"), { url: "SINGU_SUPABASE_URL", key: "SINGU_SERVICE_KEY" });
  assertEquals(nomeDasVariaveis("departamento_pessoal"), {
    url: "DP_SUPABASE_URL",
    key: "DP_SERVICE_KEY",
  });
  assertEquals(nomeDasVariaveis("promo_gifts"), {
    url: "PROMO_GIFTS_SUPABASE_URL",
    key: "PROMO_GIFTS_SERVICE_KEY",
  });
});

Deno.test("nomeDoContato usa full_name quando ele vem preenchido", () => {
  assertEquals(
    nomeDoContato({ full_name: "Fabiana Silveira", first_name: "Fabiana" }),
    "Fabiana Silveira"
  );
});

Deno.test("nomeDoContato cai para first_name: e o caso dos 14.867 sem empresa", () => {
  // Contatos criados pelo CRM ou por WhatsApp nascem so com first_name.
  assertEquals(nomeDoContato({ full_name: null, first_name: "Geisa", last_name: null }), "Geisa");
  assertEquals(nomeDoContato({ first_name: "Geisa" }), "Geisa");
});

Deno.test("nomeDoContato junta first e last quando nao ha full_name", () => {
  assertEquals(nomeDoContato({ first_name: "Fabiana", last_name: "Silveira" }), "Fabiana Silveira");
});

Deno.test("nomeDoContato devolve null quando nao ha nenhum nome", () => {
  assertEquals(nomeDoContato({}), null);
  assertEquals(nomeDoContato({ full_name: "   ", first_name: "", last_name: null }), null);
  assertEquals(nomeDoContato({ full_name: null, first_name: null }), null);
});

Deno.test("nomeDoContato nao deixa espaco sobrando nem aceita nao-texto", () => {
  assertEquals(nomeDoContato({ first_name: "  Geisa  ", last_name: "  Silva " }), "Geisa Silva");
  assertEquals(nomeDoContato({ full_name: "  Fabiana  " }), "Fabiana");
});

Deno.test("situacaoDoColaborador: desligado no DP vira inactive em employees", () => {
  assertEquals(situacaoDoColaborador("desligado"), "inactive");
  assertEquals(situacaoDoColaborador("Desligado "), "inactive");
  assertEquals(situacaoDoColaborador(" DESLIGADO"), "inactive");
});

Deno.test("situacaoDoColaborador: ativo e status desconhecido continuam active", () => {
  assertEquals(situacaoDoColaborador("ativo"), "active");
  assertEquals(situacaoDoColaborador("ferias"), "active");
  assertEquals(situacaoDoColaborador(null), "active");
  assertEquals(situacaoDoColaborador(undefined), "active");
  assertEquals(situacaoDoColaborador(""), "active");
});
