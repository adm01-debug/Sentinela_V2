#!/usr/bin/env node
/**
 * Guarda de DDL incompativel com o tipo real da relacao.
 *
 * Por que existe: o deploy de `main` do run 46804295439 morreu assim --
 *
 *   Applying migration 20261202060000_retencao_fk_e_cron.sql...
 *   ERROR: cannot create index on relation "activities" (SQLSTATE 42809)
 *   This operation is not supported for views.
 *
 * `public.activities` e VIEW em producao, nao tabela. Como `supabase db push`
 * roda cada migration em transacao, a migration INTEIRA abortou: a correcao de
 * FK e o agendamento do expurgo nao foram aplicados, e a migration seguinte
 * ficou presa atras dela na fila. Um `CREATE INDEX` errado travou o pipeline de
 * DDL de producao.
 *
 * O teste nao pegou porque a fixture criava `activities` como tabela. O unico
 * lado que sabe o tipo real e `src/integrations/supabase/types.ts`, gerado a
 * partir do banco: a secao `Tables:` lista tabelas e a `Views:` lista views.
 *
 * Esta guarda le essa lista e recusa, em migration NOVA, DDL que o PostgreSQL
 * so aceita em tabela: CREATE INDEX, ALTER TABLE, CREATE TRIGGER, CREATE
 * POLICY, ROW LEVEL SECURITY, TRUNCATE e REFERENCES apontando para view.
 *
 * Ratchet por data, nao por baseline: migration com timestamp anterior a
 * CUTOFF ja foi aplicada (ou ja foi corrigida) e nao e reavaliada. So DDL nova
 * quebra o job. Excecao: se o proprio arquivo faz `DROP VIEW x` e depois
 * `CREATE TABLE x`, DDL de tabela sobre `x` e legitima -- a migration esta
 * convertendo a view em tabela.
 *
 * Sem `npm ci`: node puro, sem dependencias do projeto.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const TYPES_FILE = "src/integrations/supabase/types.ts";
const MIGRATIONS_DIR = "supabase/migrations";
/** Migrations a partir deste timestamp precisam obedecer. */
const CUTOFF = "20261203000000";
const MAX_REPORTED = 40;

/** Nomes declarados em um bloco da interface gerada (`Tables:`, `Views:`). */
function namesInBlock(text, start, end) {
  const from = text.indexOf(start);
  if (from < 0) return [];
  const to = text.indexOf(end, from);
  const slice = text.slice(from, to < 0 ? undefined : to);
  const names = new Set();
  for (const match of slice.matchAll(/^ {6}([A-Za-z0-9_]+): \{/gm)) names.add(match[1]);
  return names;
}

export function parseViews(typesText) {
  return namesInBlock(typesText, "Views: {", "Functions: {");
}

/**
 * Apaga comentarios e corpo de string literal preservando o TAMANHO (troca por
 * espaco, mantendo os \n): assim o indice do match continua valendo no texto
 * original e a linha reportada e exata. DDL montada dentro de string (via
 * `format(...)`) sai do radar de proposito -- alvo dinamico nao da para
 * resolver estaticamente.
 */
export function stripNoise(sql) {
  const blank = (txt) => txt.replace(/[^\n]/g, " ");
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/--[^\n]*/g, blank)
    .replace(/'(?:[^']|'')*'/g, blank);
}

const REL = `(?:"?public"?\\s*\\.\\s*)?"?([A-Za-z0-9_]+)"?`;

/**
 * DDL que o PostgreSQL recusa em view. Corpo de DO block NAO e removido: o bug
 * original poderia perfeitamente estar dentro de um.
 */
const RULES = [
  {
    ddl: "CREATE INDEX",
    re: new RegExp(
      `create\\s+(?:unique\\s+)?index\\s+(?:concurrently\\s+)?(?:if\\s+not\\s+exists\\s+)?(?:"?[A-Za-z0-9_]+"?\\s+)?on\\s+(?:only\\s+)?${REL}`,
      "gi"
    ),
  },
  {
    ddl: "ALTER TABLE",
    re: new RegExp(`alter\\s+table\\s+(?:if\\s+exists\\s+)?(?:only\\s+)?${REL}`, "gi"),
  },
  {
    ddl: "CREATE TRIGGER",
    re: new RegExp(
      `create\\s+(?:or\\s+replace\\s+)?(?:constraint\\s+)?trigger\\s+"?[A-Za-z0-9_]+"?[\\s\\S]{0,200}?\\son\\s+${REL}`,
      "gi"
    ),
  },
  {
    ddl: "CREATE POLICY",
    re: new RegExp(`create\\s+policy\\s+(?:"[^"]+"|[A-Za-z0-9_]+)\\s+on\\s+${REL}`, "gi"),
  },
  { ddl: "TRUNCATE", re: new RegExp(`truncate\\s+(?:table\\s+)?(?:only\\s+)?${REL}`, "gi") },
  { ddl: "REFERENCES", re: new RegExp(`references\\s+${REL}`, "gi") },
];

/** Relacao que o proprio arquivo converte de view para tabela. */
function convertidasParaTabela(sql) {
  const convertidas = new Set();
  for (const m of sql.matchAll(new RegExp(`drop\\s+view\\s+(?:if\\s+exists\\s+)?${REL}`, "gi"))) {
    const nome = m[1].toLowerCase();
    const criada = new RegExp(
      `create\\s+table\\s+(?:if\\s+not\\s+exists\\s+)?(?:"?public"?\\s*\\.\\s*)?"?${nome}"?`,
      "i"
    );
    if (criada.test(sql)) convertidas.add(nome);
  }
  return convertidas;
}

export function violationsIn(fileName, sql, views) {
  const limpo = stripNoise(sql);
  const convertidas = convertidasParaTabela(limpo);
  const achados = [];
  for (const { ddl, re } of RULES) {
    for (const match of limpo.matchAll(re)) {
      const nome = match[1].toLowerCase();
      if (!views.has(nome) || convertidas.has(nome)) continue;
      const linha = limpo.slice(0, match.index).split("\n").length;
      achados.push({ arquivo: fileName, linha, ddl, relacao: nome });
    }
  }
  return achados;
}

export function migrationsToCheck(files, cutoff = CUTOFF) {
  return files.filter((f) => /^\d{14}_/.test(f) && f.slice(0, 14) >= cutoff).sort();
}

function main() {
  if (!fs.existsSync(TYPES_FILE)) {
    console.error(`${TYPES_FILE} ausente: nao da para saber o que e view.`);
    process.exit(1);
  }
  const views = parseViews(fs.readFileSync(TYPES_FILE, "utf8"));
  if (!views.size) {
    console.error(`nenhuma view encontrada em ${TYPES_FILE}: o parser quebrou.`);
    process.exit(1);
  }

  const todas = fs.existsSync(MIGRATIONS_DIR) ? fs.readdirSync(MIGRATIONS_DIR) : [];
  const alvos = migrationsToCheck(todas.filter((f) => f.endsWith(".sql")));

  const achados = [];
  for (const nome of alvos) {
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, nome), "utf8");
    achados.push(...violationsIn(nome, sql, views));
  }

  console.log(
    `view-ddl-guard: ${views.size} views em producao, ${alvos.length} migrations a partir de ${CUTOFF} conferidas.`
  );

  if (!achados.length) {
    console.log("OK: nenhuma migration nova faz DDL de tabela sobre view.");
    return;
  }

  console.error(`\n${achados.length} DDL sobre VIEW (o PostgreSQL recusa com SQLSTATE 42809):\n`);
  for (const a of achados.slice(0, MAX_REPORTED)) {
    console.error(`  ${a.arquivo}:${a.linha}  ${a.ddl} em public.${a.relacao} (VIEW)`);
  }
  if (achados.length > MAX_REPORTED)
    console.error(`  ... e mais ${achados.length - MAX_REPORTED}.`);
  console.error(
    `\nUma migration que aborta deixa a anterior e as seguintes sem aplicar (o deploy roda em transacao).` +
      `\nSe o alvo e view, mire na tabela base; se a view deve virar tabela, faca DROP VIEW + CREATE TABLE no mesmo arquivo.`
  );
  process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
