#!/usr/bin/env node
/**
 * Guarda contra componente/hook novo que nasce sem nenhum consumidor.
 *
 * O repo vinha acumulando arquivos que nenhuma tela importa: a cada rodada de
 * auditoria apareciam dezenas de componentes, hooks e servicos orfaos, e cada
 * um deles parecia "quase pronto" para quem olhava depois. O volume so
 * crescia porque nada no CI reclamava.
 *
 * Esta guarda congela a divida atual em `scripts/ci/orphan-baseline.json` e
 * falha quando um arquivo NOVO (fora do baseline) nao e alcancavel a partir
 * dos entrypoints da aplicacao. Arquivo do baseline que passar a ter
 * consumidor NAO falha, mas o `--update-baseline` o remove da lista, para o
 * baseline so encolher.
 *
 * Alcance = fecho transitivo dos imports a partir de `src/main.tsx`,
 * `src/App.tsx` e `src/routes/`, resolvendo `./` e o alias `@/`, incluindo
 * barrels (`index.ts`). Testes tambem contam como consumidor: um arquivo que
 * so um teste importa ainda e usado.
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SCHEMA_VERSION = 1;
const DEFAULT_BASELINE = "scripts/ci/orphan-baseline.json";
const ENTRY_RE = /^src\/(main|App|index)\.tsx?$|^src\/routes\//;
const TEST_RE = /\.(test|spec)\.(ts|tsx)$/;
/**
 * Arquivos que NAO podem ser importados por natureza e por isso nunca sao
 * orfaos: declaracoes globais de tipo (`.d.ts`) e a infraestrutura de teste
 * (`src/test/setup.ts`, `test-utils.tsx`), que o Vitest carrega por config e
 * nao por import. Sem esta lista o guard acusava os tres como orfaos.
 */
const NAO_IMPORTavel_RE = /\.d\.ts$|^src\/test\/(setup|test-utils)\.(ts|tsx)$/;
const SCAN_DIR = "src";
const SKIP_DIRS = new Set(["node_modules", "dist", "build", "coverage", ".git"]);
const MAX_REPORTED = 50;

function walk(root, dir, out = []) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) walk(root, rel, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(rel);
  }
  return out;
}

export function resolveSpecifier(fromFile, specifier, fileSet) {
  let base;
  if (specifier.startsWith("@/")) {
    base = path.posix.normalize(path.posix.join("src", specifier.slice(2)));
  } else if (specifier.startsWith(".")) {
    base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
  } else {
    return null;
  }
  for (const suffix of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const candidate = base + suffix;
    if (fileSet.has(candidate)) return candidate;
  }
  return null;
}

// Remove comentarios de linha e de bloco preservando as quebras de linha,
// para o regex abaixo nao casar `from "./x"` escrito dentro de um comentario
// (era o que mantinha `ui/toaster.tsx` como "consumido" pelo barrel).
function stripComments(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ""))
    .replace(/(^|[^:\\])\/\/[^\n]*/g, "$1");
}

// Cobre `from "x"`, `import("x")` e o import de efeito colateral
// `import "x"`, que nao tem clausula `from` e por isso passava batido.
export function importSpecifiers(text) {
  const specs = [];
  const pattern = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g;
  for (const match of stripComments(text).matchAll(pattern)) {
    specs.push(match[1]);
  }
  return specs;
}

export function collectGraph(root) {
  const files = walk(root, SCAN_DIR);
  const fileSet = new Set(files);
  const prod = files.filter((f) => !TEST_RE.test(f) && !NAO_IMPORTavel_RE.test(f));
  const tests = files.filter((f) => TEST_RE.test(f));
  const readCache = new Map();
  const deps = (file) => {
    if (!readCache.has(file)) {
      let text = "";
      try {
        text = fs.readFileSync(path.join(root, file), "utf8");
      } catch {
        text = "";
      }
      const set = new Set();
      for (const spec of importSpecifiers(text)) {
        const resolved = resolveSpecifier(file, spec, fileSet);
        if (resolved) set.add(resolved);
      }
      readCache.set(file, set);
    }
    return readCache.get(file);
  };
  return { files, prod, tests, deps };
}

export function findOrphans(root) {
  const { prod, tests, deps } = collectGraph(root);
  const reachable = new Set();
  const queue = prod.filter((f) => ENTRY_RE.test(f));
  if (queue.length === 0) return { orphans: [], prod, entryCount: 0 };
  while (queue.length > 0) {
    const file = queue.pop();
    if (reachable.has(file)) continue;
    reachable.add(file);
    for (const dep of deps(file)) queue.push(dep);
  }
  const consumedByTest = new Set();
  for (const test of tests) {
    for (const dep of deps(test)) consumedByTest.add(dep);
  }
  const orphans = prod.filter((f) => !reachable.has(f) && !consumedByTest.has(f)).sort();
  // Arquivo que SO um teste importa nao e usado por ninguem de verdade: nasce
  // sem tela e fica parecendo trabalho quase pronto para quem olha depois. Fica
  // numa lista separada para a guarda poder barrar apenas o caso NOVO — o que ja
  // esta congelado no baseline continua passando, senao a `main` fica vermelha.
  const soTeste = prod.filter((f) => !reachable.has(f) && consumedByTest.has(f)).sort();
  return { orphans, soTeste, prod, entryCount: queue.length };
}
function readBaseline(filePath) {
  if (!fs.existsSync(filePath)) return { schemaVersion: SCHEMA_VERSION, files: [] };
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  if (!Array.isArray(parsed.files)) throw new Error("baseline sem campo files[]");
  return parsed;
}

function main() {
  const root = process.cwd();
  const baselinePath = path.join(root, DEFAULT_BASELINE);
  const update = process.argv.includes("--update-baseline");
  const { orphans, soTeste } = findOrphans(root);

  if (update) {
    fs.writeFileSync(
      baselinePath,
      `${JSON.stringify({ schemaVersion: SCHEMA_VERSION, files: [...orphans, ...soTeste].sort() }, null, 2)}\n`
    );
    console.log(`orphan-baseline atualizado com ${orphans.length + soTeste.length} arquivo(s).`);
    return 0;
  }

  const baseline = readBaseline(baselinePath);
  const known = new Set(baseline.files);
  // Orfao e arquivo que so teste importa sao as duas formas de divida
  // congelada no baseline; so sai da lista quem passou a ter consumidor de
  // verdade.
  const knownCurrent = new Set([...orphans, ...soTeste]);
  const added = orphans.filter((f) => !known.has(f));
  // Quem saiu do baseline saiu por dois motivos diferentes. Dizer "agora tem
  // consumidor" para um arquivo que foi APAGADO manda o leitor procurar um
  // consumidor que nao existe — aconteceu com src/hooks/useSkipLinks.tsx em
  // 18/12/2026, depois da #796.
  const saiuDoBaseline = baseline.files.filter((f) => !knownCurrent.has(f));
  const fixed = saiuDoBaseline.filter((f) => fs.existsSync(path.join(root, f)));
  const apagados = saiuDoBaseline.filter((f) => !fs.existsSync(path.join(root, f)));
  // So barra o que nasceu agora: o que ja esta no baseline e divida antiga.
  const soTesteNovos = soTeste.filter((f) => !known.has(f));

  if (fixed.length > 0) {
    console.log(
      `${fixed.length} arquivo(s) do baseline agora tem consumidor — rode ` +
        "`node scripts/ci/orphan-guard.mjs --update-baseline` para encolher a lista."
    );
  }

  if (apagados.length > 0) {
    console.log(
      `${apagados.length} arquivo(s) do baseline nao existem mais — rode ` +
        "`node scripts/ci/orphan-guard.mjs --update-baseline` para encolher a lista."
    );
  }

  if (added.length > 0) {
    console.error(`\n${added.length} arquivo(s) sem nenhum consumidor (fora do baseline):\n`);
    for (const file of added.slice(0, MAX_REPORTED)) console.error(`  ${file}`);
    if (added.length > MAX_REPORTED) console.error(`  ... e mais ${added.length - MAX_REPORTED}`);
    console.error(
      "\nOu importe o arquivo de uma tela/hook/edge de verdade, ou apague. " +
        "Nao registre no baseline: o baseline so encolhe."
    );
    return 1;
  }

  if (soTesteNovos.length > 0) {
    console.error(
      `\n${soTesteNovos.length} arquivo(s) novo(s) que SO um teste importa — nenhuma tela usa:\n`
    );
    for (const file of soTesteNovos.slice(0, MAX_REPORTED)) console.error(`  ${file}`);
    if (soTesteNovos.length > MAX_REPORTED) {
      console.error(`  ... e mais ${soTesteNovos.length - MAX_REPORTED}`);
    }
    console.error(
      "\nTeste nao e consumidor: o arquivo nasce sem tela e passa a parecer trabalho\n" +
        "quase pronto para quem olha depois. Ligue numa tela/hook de verdade, ou apague."
    );
    return 1;
  }

  console.log(
    `orphan-guard ok (${orphans.length} orfao(s) congelado(s) no baseline, ` +
      `${soTeste.length} que so teste importa).`
  );
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main());
}
