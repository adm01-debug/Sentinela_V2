import { assertEquals } from "jsr:@std/assert@1";
import {
  faixasDePagina,
  featuresGravaveis,
  filtrarPorNome,
  nomeCombina,
  nomeUtilizavel,
  padraoDeBusca,
  resumoDaExecucao,
} from "./baselineRules.ts";

Deno.test("padrao casa nome com acento", () => {
  assertEquals(padraoDeBusca("José da Silva"), "____ __ _____");
});

Deno.test("padrao preserva espacos e nao deixa curinga literal", () => {
  assertEquals(padraoDeBusca("Ana%Maria_X"), "_________");
});

Deno.test("nome curto nao gera busca", () => {
  assertEquals(padraoDeBusca("A"), null);
  assertEquals(padraoDeBusca(""), null);
  assertEquals(padraoDeBusca(null as unknown as string), null);
});

Deno.test("nome sem acento casa com nome com acento", () => {
  assertEquals(nomeCombina("Jose da Silva", "José da Silva"), true);
});

Deno.test("nome todo maiusculo casa", () => {
  assertEquals(nomeCombina("JOSE DA SILVA", "José da Silva"), true);
});

Deno.test("espaco duplicado no log ainda casa", () => {
  assertEquals(nomeCombina("José  da   Silva", "José da Silva"), true);
});

Deno.test("colaborador diferente nao casa", () => {
  assertEquals(nomeCombina("José da Silva", "João da Silva"), false);
  assertEquals(nomeCombina("", "José"), false);
  assertEquals(nomeCombina(null, "José"), false);
});

Deno.test("filtro por nome descarta falso positivo do curinga", () => {
  const linhas = [
    { employee_name: "Joxe du Salvo", n: 1 },
    { employee_name: "José da Silva", n: 2 },
  ];
  const out = filtrarPorNome(linhas, "Jose da Silva");
  assertEquals(out.length, 1);
  assertEquals(out[0].n, 2);
});

Deno.test("filtro respeita chave customizada", () => {
  const linhas = [{ quem: "José" }, { quem: "Ana" }];
  assertEquals(filtrarPorNome(linhas, "Jose", "quem").length, 1);
});

Deno.test("feature sem amostra nao e gravada", () => {
  const gravaveis = featuresGravaveis([
    { feature_name: "daily_keystrokes", insufficient_data: false },
    { feature_name: "daily_clicks", insufficient_data: true },
  ]);
  assertEquals(gravaveis.length, 1);
  assertEquals(gravaveis[0].feature_name, "daily_keystrokes");
});

Deno.test("todas insuficientes devolvem lista vazia", () => {
  assertEquals(featuresGravaveis([{ feature_name: "a", insufficient_data: true }]).length, 0);
});

Deno.test("paginacao cobre o teto sem sobrepor", () => {
  const faixas = faixasDePagina(2500, 1000);
  assertEquals(faixas.length, 3);
  assertEquals(faixas[0], [0, 999]);
  assertEquals(faixas[1], [1000, 1999]);
  assertEquals(faixas[2], [2000, 2999]);
});

Deno.test("nome precisa ter ao menos duas letras", () => {
  assertEquals(nomeUtilizavel("A"), false);
  assertEquals(nomeUtilizavel("Ana"), true);
  assertEquals(nomeUtilizavel(undefined), false);
});

Deno.test("resumo so e sucesso quando nao ha falha", () => {
  assertEquals(
    resumoDaExecucao({ processed: 3, skipped: 1, total: 5, failed: 1 }, 7, 30).success,
    false
  );
  assertEquals(
    resumoDaExecucao({ processed: 3, skipped: 1, total: 4, failed: 0 }, 7, 30).success,
    true
  );
});
