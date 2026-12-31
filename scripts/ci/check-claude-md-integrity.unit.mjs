import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  AGENTS,
  DOCS_DIR,
  REQUIRED_SECTIONS,
  SHRINK_THRESHOLD,
  FILE_SHRINK_THRESHOLD,
  bytesAtuais,
  bytesNaBase,
  verificarSecoes,
} from "./check-claude-md-integrity.mjs";

const SCRIPT = path.join(import.meta.dirname, "check-claude-md-integrity.mjs");

/** Repo git temporario com os arquivos pedidos, commitado. */
function makeRepo(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "claude-md-guard-"));
  const git = (...args) => execFileSync("git", args, { cwd: root, stdio: "ignore" });
  git("init", "-q");
  git("config", "user.email", "t@t.t");
  git("config", "user.name", "t");
  escreve(root, files);
  git("add", "-A");
  git("commit", "-q", "-m", "base");
  return root;
}

function escreve(root, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
}

/** Roda o script de verdade, no cwd do repo, e devolve { status, saida }. */
function roda(root, env = {}) {
  try {
    const saida = execFileSync("node", [SCRIPT], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, CLAUDE_MD_BASE: "HEAD", ...env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { status: 0, saida };
  } catch (e) {
    return { status: e.status ?? 1, saida: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
}

const AGENTS_COMPLETO = REQUIRED_SECTIONS.map((s) => `${s}\nconteudo\n`).join("\n");

/** Muda o cwd durante o callback — as funcoes leem do diretorio corrente. */
function noDir(root, fn) {
  const antes = process.cwd();
  process.chdir(root);
  try {
    return fn();
  } finally {
    process.chdir(antes);
  }
}

test("reconhece AGENTS.md completo", () => {
  assert.deepEqual(verificarSecoes(AGENTS_COMPLETO), []);
});

test("aponta exatamente a secao que sumiu", () => {
  const alvo = REQUIRED_SECTIONS.find((x) => x.startsWith("## Comunica"));
  const semComunicacao = AGENTS_COMPLETO.replace(`${alvo}\nconteudo\n`, "");
  const faltando = verificarSecoes(semComunicacao);
  assert.equal(faltando.length, 1);
  assert.equal(faltando[0], alvo);
});

test("arquivo vazio reprova em todas as secoes", () => {
  assert.equal(verificarSecoes("").length, REQUIRED_SECTIONS.length);
});

test("bytesAtuais soma a raiz e docs/agentes, ignorando nao-md", () => {
  const root = makeRepo({
    "AGENTS.md": "a".repeat(100),
    "CLAUDE.md": "@AGENTS.md",
    "docs/agentes/x.md": "b".repeat(50),
    "docs/agentes/ignorar.txt": "c".repeat(999),
  });
  const total = noDir(root, bytesAtuais);
  assert.equal(total, 100 + Buffer.byteLength("@AGENTS.md") + 50);
});

test("bytesAtuais sem CLAUDE.md nao inventa tamanho", () => {
  const root = makeRepo({ "AGENTS.md": "a".repeat(100) });
  assert.equal(noDir(root, bytesAtuais), 100);
});

test("bytesNaBase lista cada arquivo do conjunto com o tamanho da base", () => {
  const root = makeRepo({
    "AGENTS.md": "a".repeat(120),
    "CLAUDE.md": "@AGENTS.md",
    "docs/agentes/a.md": "b".repeat(30),
    "docs/agentes/b.md": "c".repeat(70),
  });
  const base = noDir(root, () => bytesNaBase("HEAD"));
  assert.equal(base.porArquivo.get("AGENTS.md"), 120);
  assert.equal(base.porArquivo.get("docs/agentes/a.md"), 30);
  assert.equal(base.porArquivo.get("docs/agentes/b.md"), 70);
  assert.equal(base.total, 120 + Buffer.byteLength("@AGENTS.md") + 30 + 70);
});

test("bytesNaBase devolve null quando a ref nao existe", () => {
  const root = makeRepo({ "AGENTS.md": "a".repeat(10) });
  assert.equal(
    noDir(root, () => bytesNaBase("ref-que-nao-existe")),
    null
  );
});

test("passa quando as instrucoes estao intactas", () => {
  const root = makeRepo({ "AGENTS.md": AGENTS_COMPLETO, "docs/agentes/x.md": "b".repeat(50) });
  const r = roda(root);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /AGENTS\.md OK/);
});

test("reprova quando AGENTS.md sumiu", () => {
  const root = makeRepo({ "AGENTS.md": AGENTS_COMPLETO });
  fs.rmSync(path.join(root, "AGENTS.md"));
  const r = roda(root);
  assert.equal(r.status, 1);
  assert.match(r.saida, /nao encontrado/);
});

test("reprova quando uma secao obrigatoria foi apagada", () => {
  const root = makeRepo({ "AGENTS.md": AGENTS_COMPLETO });
  escreve(root, { "AGENTS.md": AGENTS_COMPLETO.replace("## Fluxo Git\nconteudo\n", "") });
  const r = roda(root);
  assert.equal(r.status, 1);
  assert.match(r.saida, /secao obrigatoria ausente: ## Fluxo Git/);
});

test("reprova quando um arquivo de docs/agentes sumiu, mesmo com o conjunto grande", () => {
  // O caso que o limiar do conjunto sozinho nao pega: some 1 arquivo pequeno
  // e arquivos grandes seguram a media.
  const root = makeRepo({
    "AGENTS.md": AGENTS_COMPLETO,
    "docs/agentes/grande.md": "g".repeat(20000),
    "docs/agentes/pequeno.md": "p".repeat(100),
  });
  fs.rmSync(path.join(root, "docs/agentes/pequeno.md"));
  const r = roda(root);
  assert.equal(r.status, 1);
  assert.match(r.saida, /docs\/agentes\/pequeno\.md existia em HEAD .* e sumiu/);
});

test("reprova quando um arquivo encolhe abaixo de metade do tamanho da base", () => {
  // O apoio segura o conjunto acima de 70%, isolando o limite POR ARQUIVO.
  const root = makeRepo({
    "AGENTS.md": AGENTS_COMPLETO,
    "docs/agentes/estavel.md": "e".repeat(20000),
    "docs/agentes/x.md": "b".repeat(1000),
  });
  escreve(root, { "docs/agentes/x.md": "b".repeat(100) });
  const r = roda(root);
  assert.equal(r.status, 1);
  assert.match(r.saida, /docs\/agentes\/x\.md encolheu/);
});

test("aceita arquivo que encolheu mas ficou acima do limite por arquivo", () => {
  // O arquivo grande existe para o conjunto nao cruzar o limite de 30%;
  // aqui o alvo e so o limite POR ARQUIVO.
  const root = makeRepo({
    "AGENTS.md": AGENTS_COMPLETO,
    "docs/agentes/estavel.md": "e".repeat(20000),
    "docs/agentes/x.md": "b".repeat(1000),
  });
  escreve(root, { "docs/agentes/x.md": "b".repeat(600) });
  const r = roda(root);
  assert.equal(r.status, 0, r.saida);
});

test("reprova quando o conjunto inteiro encolhe mais que 30%", () => {
  // Tres arquivos iguais: apagar dois deixa 33% do original, abaixo de 70%.
  const bloco = "z".repeat(1000);
  const root = makeRepo({
    "AGENTS.md": AGENTS_COMPLETO,
    "docs/agentes/a.md": bloco,
    "docs/agentes/b.md": bloco,
    "docs/agentes/c.md": bloco,
  });
  fs.rmSync(path.join(root, "docs/agentes/b.md"));
  fs.rmSync(path.join(root, "docs/agentes/c.md"));
  const r = roda(root);
  assert.equal(r.status, 1);
  assert.match(r.saida, /encolheram|e sumiu/);
});

test("CLAUDE.md fica fora do limite por arquivo de proposito", () => {
  // CLAUDE.md e so `@AGENTS.md`; encolher ele nao e wipe. O arquivo de apoio
  // garante que o conjunto continue acima do limiar de 30%.
  const root = makeRepo({
    "AGENTS.md": AGENTS_COMPLETO,
    "docs/agentes/apoio.md": "e".repeat(20000),
    "CLAUDE.md": "x".repeat(400),
  });
  escreve(root, { "CLAUDE.md": "@AGENTS.md" });
  const r = roda(root);
  assert.equal(r.status, 0, r.saida);
});

test("sem base (ref inexistente) valida so as secoes e nao quebra", () => {
  const root = makeRepo({ "AGENTS.md": AGENTS_COMPLETO });
  const r = roda(root, { CLAUDE_MD_BASE: "ref-que-nao-existe" });
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /AGENTS\.md OK/);
  assert.doesNotMatch(r.saida, /base ref-que-nao-existe/);
});

test("constantes exportadas batem com o que o CI documenta", () => {
  assert.equal(AGENTS, "AGENTS.md");
  assert.equal(DOCS_DIR, "docs/agentes");
  assert.equal(SHRINK_THRESHOLD, 0.3);
  assert.equal(FILE_SHRINK_THRESHOLD, 0.5);
  assert.equal(REQUIRED_SECTIONS.length, 8);
});
