// Contratos do parser dos blocos `# docs:` e `# nao-e-bug:` que alimentam docs/ci/README.md.
//
// O README e gerado, mas o `--check` do lint.yml compara saida com arquivo: se o
// parser mudar de comportamento sem ninguem ver, o CI fica vermelho em toda PR
// ou — pior — o README publicado passa a descrever o workflow errado.
import { test } from "node:test";
import assert from "node:assert/strict";

import { extrairDocs, extrairNaoEBug } from "./render-workflow-docs.mjs";

test("docs: extrai os quatro campos do bloco", () => {
  const wf = [
    "# docs:",
    "#   gatilho: push em main",
    "#   prova: roda a suite",
    "#   falha: teste vermelho",
    "#   avisa: no PR",
    "name: CI",
    "on: push",
  ].join("\n");
  assert.deepEqual(extrairDocs(wf), {
    gatilho: "push em main",
    prova: "roda a suite",
    falha: "teste vermelho",
    avisa: "no PR",
  });
});

test("docs: sem bloco devolve null, inclusive com comentario comum no topo", () => {
  assert.equal(extrairDocs("name: CI\non: push"), null);
  assert.equal(extrairDocs("# um comentario qualquer\nname: CI"), null);
});

test("docs: linha de codigo encerra o bloco", () => {
  const wf = ["# docs:", "#   gatilho: push", "name: CI", "#   prova: nao conta"].join("\n");
  assert.deepEqual(extrairDocs(wf), { gatilho: "push" });
});

test("docs: linha de comentario vazia e ignorada dentro do bloco", () => {
  const wf = ["# docs:", "#   gatilho: push", "#", "#   prova: roda"].join("\n");
  assert.deepEqual(extrairDocs(wf), { gatilho: "push", prova: "roda" });
});

test("docs: bloco vazio (so o cabecalho) devolve null", () => {
  assert.equal(extrairDocs("# docs:\nname: CI"), null);
});

test("nao-e-bug: extrai itens com chave e descricao", () => {
  const wf = [
    "# nao-e-bug:",
    "#   - flaky: o teste de rede oscila",
    "#   - lento: cache frio na primeira execucao",
    "name: CI",
  ].join("\n");
  assert.deepEqual(extrairNaoEBug(wf), [
    { chave: "flaky", descricao: "o teste de rede oscila" },
    { chave: "lento", descricao: "cache frio na primeira execucao" },
  ]);
});

test("nao-e-bug: sem bloco devolve lista vazia", () => {
  assert.deepEqual(extrairNaoEBug("name: CI\non: push"), []);
});

test("nao-e-bug: linha mais indentada continua a descricao do item anterior", () => {
  // Este caso existe para o GA98: descricao longa quebra em duas linhas.
  const wf = [
    "# nao-e-bug:",
    "#   - flaky: o teste de rede oscila",
    "#        quando o runner esta sem cache.",
  ].join("\n");
  const itens = extrairNaoEBug(wf);
  assert.equal(itens.length, 1);
  assert.equal(itens[0].descricao, "o teste de rede oscila quando o runner esta sem cache.");
});

test("nao-e-bug: continuacao antes de qualquer item nao cria item fantasma", () => {
  const wf = ["# nao-e-bug:", "#        texto solto", "name: CI"].join("\n");
  assert.deepEqual(extrairNaoEBug(wf), []);
});

test("nao-e-bug: linha de codigo encerra o bloco", () => {
  const wf = ["# nao-e-bug:", "#   - flaky: oscila", "name: CI", "#   - outro: nao conta"].join(
    "\n"
  );
  assert.deepEqual(extrairNaoEBug(wf), [{ chave: "flaky", descricao: "oscila" }]);
});
