import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  LIMITE_MAXIMO,
  LIMITE_PADRAO,
  classificarViolacoes,
  coberturaInsuficiente,
  contarSeveridade,
  filtraPorContexto,
  mediaProdutividade,
  normalizarContexto,
  normalizarLimite,
  ordenarPorPrioridade,
  razaoDeProdutividade,
  rotuloSeguro,
  severidadeNormalizada,
} from "./recommendationRules.ts";

Deno.test("normalizarLimite mantem valor valido", () => {
  assertEquals(normalizarLimite(5), 5);
});

Deno.test("normalizarLimite cai no padrao para NaN, zero e negativo", () => {
  assertEquals(normalizarLimite(NaN), LIMITE_PADRAO);
  assertEquals(normalizarLimite(0), LIMITE_PADRAO);
  assertEquals(normalizarLimite(-3), LIMITE_PADRAO);
  assertEquals(normalizarLimite(undefined), LIMITE_PADRAO);
  assertEquals(normalizarLimite("lixo"), LIMITE_PADRAO);
});

Deno.test("normalizarLimite aceita string numerica", () => {
  assertEquals(normalizarLimite("5"), 5);
});

Deno.test("normalizarLimite limita acima do teto", () => {
  assertEquals(normalizarLimite(1000), LIMITE_MAXIMO);
});

Deno.test("normalizarContexto aceita contexto conhecido", () => {
  assertEquals(normalizarContexto("security"), "security");
});

Deno.test("normalizarContexto cai em general para valor invalido", () => {
  assertEquals(normalizarContexto("seguranca"), "general");
  assertEquals(normalizarContexto(null), "general");
  assertEquals(normalizarContexto(42), "general");
});

Deno.test("severidadeNormalizada trata caixa e espaco", () => {
  assertEquals(severidadeNormalizada(" High "), "high");
  assertEquals(severidadeNormalizada(null), "");
});

Deno.test("contarSeveridade encontra violacao com caixa mista", () => {
  const v = [{ severity: "High" }, { severity: "HIGH" }, { severity: "low" }];
  assertEquals(contarSeveridade(v, "high"), 2);
});

Deno.test("contarSeveridade nao confunde high com very_high", () => {
  const v = [{ severity: "very_high" }, { severity: "high" }];
  assertEquals(contarSeveridade(v, "high"), 1);
});

Deno.test("rotuloSeguro remove marcacao e limita tamanho", () => {
  assertEquals(rotuloSeguro("<script>alert(1)</script>"), "scriptalert(1)/script");
});

Deno.test("rotuloSeguro usa padrao para vazio ou nao-string", () => {
  assertEquals(rotuloSeguro(null), "sem_classificacao");
  assertEquals(rotuloSeguro("   "), "sem_classificacao");
});

Deno.test("rotuloSeguro trunca em 60 caracteres", () => {
  assertEquals(rotuloSeguro("a".repeat(120)).length, 60);
});

Deno.test("classificarViolacoes devolve a chave mais frequente", () => {
  const r = classificarViolacoes([
    { violation_type: "usb" },
    { violation_type: "usb" },
    { violation_type: "screenshot" },
  ]);
  assertEquals(r, { chave: "usb", total: 2 });
});

Deno.test("classificarViolacoes usa policy_name quando falta o tipo", () => {
  const r = classificarViolacoes([{ policy_name: "Politica USB" }]);
  assertEquals(r?.chave, "Politica USB");
});

Deno.test("classificarViolacoes devolve null sem violacoes", () => {
  assertEquals(classificarViolacoes([]), null);
});

Deno.test("razaoDeProdutividade devolve null sem tempo medido", () => {
  assertEquals(razaoDeProdutividade(0, 0), null);
  assertEquals(razaoDeProdutividade(null, null), null);
});

Deno.test("razaoDeProdutividade ignora valor nao numerico", () => {
  assertEquals(razaoDeProdutividade("abc", 10), null);
  assertEquals(razaoDeProdutividade(10, undefined), 100);
});

Deno.test("mediaProdutividade ignora NaN", () => {
  assertEquals(mediaProdutividade([40, NaN, 60]), 50);
  assertEquals(mediaProdutividade([NaN]), 0);
});

Deno.test("coberturaInsuficiente nao opina com amostra pequena", () => {
  const r = coberturaInsuficiente(200, 150, 30);
  assertEquals(r.sugerir, false);
  assertEquals(r.fracaoReal, 0.75);
});

Deno.test("coberturaInsuficiente sugere quando ha base de dados", () => {
  const r = coberturaInsuficiente(10, 5, 500);
  assertEquals(r.sugerir, true);
});

Deno.test("coberturaInsuficiente nao sugere com cobertura saudavel", () => {
  const r = coberturaInsuficiente(10, 1, 500);
  assertEquals(r.sugerir, false);
});

Deno.test("coberturaInsuficiente nao divide por zero sem funcionarios", () => {
  assertEquals(coberturaInsuficiente(0, 0, 500), { sugerir: false, fracaoReal: 0 });
});

Deno.test("filtraPorContexto mantem tudo em general", () => {
  const recs = [{ type: "security" }, { type: "productivity" }];
  assertEquals(filtraPorContexto(recs, "general"), recs);
});

Deno.test("filtraPorContexto restringe ao contexto pedido", () => {
  const recs = [{ type: "security" }, { type: "productivity" }, { type: "policy" }];
  assertEquals(filtraPorContexto(recs, "security"), [{ type: "security" }]);
});

Deno.test("ordenarPorPrioridade coloca a maior prioridade primeiro", () => {
  const r = ordenarPorPrioridade([
    { priority: 70, title: "c" },
    { priority: 95, title: "a" },
    { priority: 85, title: "b" },
  ]);
  assertEquals(
    r.map((x) => x.title),
    ["a", "b", "c"]
  );
});

Deno.test("ordenarPorPrioridade desempata pelo titulo", () => {
  const r = ordenarPorPrioridade([
    { priority: 90, title: "z" },
    { priority: 90, title: "a" },
  ]);
  assertEquals(
    r.map((x) => x.title),
    ["a", "z"]
  );
});
