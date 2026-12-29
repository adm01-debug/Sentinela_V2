import assert from "node:assert/strict";
import { test } from "node:test";
import { classificarTrecho, pareceClasseCss, separarNovidades } from "./textos-ptbr.mjs";

test("texto sem acento e reprovado com o termo apontado", () => {
  const laudo = classificarTrecho("Nao foi possivel carregar o historico");
  assert.ok(laudo, "deveria reprovar");
  assert.equal(laudo.achados[0].tipo, "sem-acento");
  assert.deepEqual(
    laudo.achados.map((a) => a.termo),
    ["Nao", "possivel", "historico"],
  );
});

test("texto acentuado passa", () => {
  assert.equal(classificarTrecho("Não foi possível carregar o histórico"), null);
});

test("texto em ingles e reprovado", () => {
  const laudo = classificarTrecho("Failed to recalculate");
  assert.ok(laudo);
  assert.equal(laudo.achados[0].tipo, "ingles");
});

test("codigo, classe do Tailwind e caminho nao sao texto de tela", () => {
  assert.equal(classificarTrecho("bg-success/20"), null);
  assert.equal(classificarTrecho("p-2 rounded-lg text-warning"), null);
  assert.equal(classificarTrecho("docs/auditoria-design/PADRAO-ALVO.md"), null);
  assert.equal(classificarTrecho("audit_chain_status"), null);
  assert.ok(pareceClasseCss("text-warning h-4 w-4"));
  assert.equal(pareceClasseCss("Politicas do dispositivo"), false);
});

test("trecho com quebra de linha e julgado linha a linha", () => {
  const laudo = classificarTrecho("const x = 1;\nVoce pode reativar depois\n}");
  assert.ok(laudo);
  assert.deepEqual(
    laudo.achados.map((a) => a.termo),
    ["Voce"],
  );
  assert.equal(classificarTrecho("const x = 1;\nconst y = 2;"), null);
});

test("texto congelado no baseline nao conta como novidade", () => {
  const baseline = { entries: ["a.tsx:10:Nao foi possivel", "a.tsx:20:carregar o historico"] };
  const { novas, naoEncontradas } = separarNovidades(
    [
      { file: "a.tsx", line: 10, text: "Nao foi possivel" },
      { file: "a.tsx", line: 20, text: "carregar o historico" },
    ],
    baseline,
  );
  assert.deepEqual(novas, []);
  assert.deepEqual(naoEncontradas, []);
});

test("texto novo em arquivo novo e acusado", () => {
  const baseline = { entries: ["a.tsx:10:Nao foi possivel"] };
  const { novas } = separarNovidades(
    [
      { file: "a.tsx", line: 10, text: "Nao foi possivel" },
      { file: "b.tsx", line: 5, text: "Failed to load" },
    ],
    baseline,
  );
  assert.deepEqual(
    novas.map((o) => `${o.file}:${o.line}`),
    ["b.tsx:5"],
  );
});

test("o mesmo texto repetido na mesma linha vira novidade uma vez so", () => {
  const baseline = { entries: ["a.tsx:10:Nao foi possivel"] };
  const { novas } = separarNovidades(
    [
      { file: "a.tsx", line: 10, text: "Nao foi possivel" },
      { file: "a.tsx", line: 10, text: "Nao foi possivel" },
    ],
    baseline,
  );
  assert.equal(novas.length, 1);
});

test("divida paga e apenas informada, nao vira falha", () => {
  const baseline = { entries: ["a.tsx:10:Nao foi possivel"] };
  const { novas, naoEncontradas } = separarNovidades([], baseline);
  assert.deepEqual(novas, []);
  assert.deepEqual(naoEncontradas, ["a.tsx:10:Nao foi possivel"]);
});
