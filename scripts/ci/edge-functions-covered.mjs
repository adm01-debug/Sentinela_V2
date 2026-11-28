#!/usr/bin/env node

// Inventario de edge functions vigiadas pelo painel de integracoes.
//
// Por que existe: o painel mede saude com probe no gateway (404 = fora do ar),
// mas a lista era escrita a mao. Em 27/11/2026 o canal de push vigiava duas
// funcoes que ja nao existiam e nenhuma das 51 funcoes realmente publicadas era
// conferida, entao uma edge podia cair de producao sem ninguem notar.
//
// O que este guard verifica:
//   1. `src/config/edge-functions.ts` lista exatamente as pastas de
//      `supabase/functions` declaradas em `supabase/config.toml` (sem faltar,
//      sem sobrar, sem repetir);
//   2. os rotulos do catalogo batem com os da tela de saude
//      (`src/pages/admin/IntegrationsHealthPage.tsx`);
//   3. os grupos do painel nao contem funcao fora do catalogo.
//
// Funcao nova nao passa sem entrar no catalogo: o painel tem que vigiar-la.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const FUNCTIONS_DIR = "supabase/functions";
const CONFIG_FILE = "supabase/config.toml";
const CATALOG_FILE = "src/config/edge-functions.ts";
const PANEL_FILE = "src/pages/admin/IntegrationsHealthPage.tsx";

const QUOTED = /"([^"]+)"/gu;

export function parseConfigFunctions(tomlText) {
  const names = [];
  for (const line of tomlText.split(/\r?\n/u)) {
    const match = /^\s*\[functions\.([A-Za-z0-9_-]+)\]/u.exec(line);
    if (match) names.push(match[1]);
  }
  return names;
}

export function collectFunctionDirs(root) {
  const dir = path.join(root, FUNCTIONS_DIR);
  if (!existsSync(dir)) throw new Error(`Diretorio nao encontrado: ${dir}`);
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .filter((entry) => existsSync(path.join(dir, entry.name, "index.ts")))
    .map((entry) => entry.name)
    .sort();
}

function quotedList(source, startPattern) {
  const start = source.search(startPattern);
  if (start === -1) return [];
  const open = source.indexOf("[", start);
  const close = source.indexOf("]", open);
  if (open === -1 || close === -1) return [];
  const block = source.slice(open + 1, close);
  const out = [];
  let match;
  while ((match = QUOTED.exec(block)) !== null) out.push(match[1]);
  return out;
}

export function parseCatalog(source) {
  // Restringe a leitura ao corpo do array: comentarios do arquivo mencionam
  // "name:"/"label:" e nao podem virar entrada.
  const open = source.indexOf("EDGE_FUNCTIONS: EdgeFunctionEntry[] = [");
  const close = source.indexOf("\n];", open);
  if (open === -1 || close === -1) throw new Error("Lista EDGE_FUNCTIONS nao encontrada");
  const body = source.slice(open, close);
  const entries = [];
  const pattern =
    /\{\s*name:\s*"([^"]+)"\s*,\s*group:\s*"([^"]+)"\s*,\s*label:\s*"([^"]+)"\s*,?\s*\}/gu;
  let match;
  while ((match = pattern.exec(body)) !== null) {
    entries.push({ name: match[1], group: match[2], label: match[3] });
  }
  return entries;
}

export function parsePanelGroups(source) {
  return {
    push: quotedList(source, /const PUSH_FUNCTIONS\s*=/u),
    core: [...source.matchAll(/name:\s*"([^"]+)"\s*,\s*label:/gu)].map((m) => m[1]),
  };
}

function duplicates(list) {
  const seen = new Set();
  const repeated = new Set();
  for (const item of list) {
    if (seen.has(item)) repeated.add(item);
    seen.add(item);
  }
  return [...repeated];
}

export function analyze({ dirs, configNames, catalog, panel }) {
  const problems = [];
  const configSet = new Set(configNames);
  const catalogNames = catalog.map((entry) => entry.name);
  const catalogSet = new Set(catalogNames);

  for (const name of dirs.filter((d) => !configSet.has(d))) {
    problems.push(`pasta sem entrada no config.toml: ${name}`);
  }
  for (const name of configNames.filter((n) => !dirs.includes(n))) {
    problems.push(`entrada orfa no config.toml (sem pasta): ${name}`);
  }
  for (const name of dirs.filter((d) => !catalogSet.has(d))) {
    problems.push(`funcao publicada fora do catalogo do painel: ${name}`);
  }
  for (const name of catalogNames.filter((n) => !dirs.includes(n))) {
    problems.push(`catalogo aponta funcao que nao existe: ${name}`);
  }
  for (const name of duplicates(catalogNames)) {
    problems.push(`funcao repetida no catalogo: ${name}`);
  }

  const panelLabels = new Map(
    catalog
      .filter((entry) => entry.group === "Funcao essencial")
      .map((entry) => [entry.name, entry.label])
  );
  const panelSource = panel.coreText ?? "";
  for (const [name, label] of panelLabels) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    const entry = new RegExp(`name:\\s*"${escaped}"\\s*,\\s*label:\\s*"([^"]+)"`, "u").exec(
      panelSource
    );
    if (!entry) problems.push(`tela de saude nao vigia a funcao essencial: ${name}`);
    else if (entry[1] !== label) {
      problems.push(`rotulo divergente em ${name}: tela="${entry[1]}" catalogo="${label}"`);
    }
  }
  for (const bucket of ["push", "core"]) {
    for (const name of panel[bucket] ?? []) {
      if (!catalogSet.has(name))
        problems.push(`grupo ${bucket} do painel usa funcao fora do catalogo: ${name}`);
    }
  }

  return { problems, total: dirs.length, catalog: catalog.length };
}

export function main(root = ".") {
  const configText = readFileSync(path.join(root, CONFIG_FILE), "utf8");
  const dirs = collectFunctionDirs(root);
  const catalogSource = readFileSync(path.join(root, CATALOG_FILE), "utf8");
  const panelSource = readFileSync(path.join(root, PANEL_FILE), "utf8");

  const catalog = parseCatalog(catalogSource);
  const panel = parsePanelGroups(panelSource);
  const catalogPanelSource = panelSource.slice(
    0,
    panelSource.indexOf("async function loadEdgesHealth")
  );
  const result = analyze({
    dirs,
    configNames: parseConfigFunctions(configText),
    catalog,
    panel: { ...panel, coreText: catalogPanelSource },
  });

  console.log(
    `Edges vigiadas: funcoes=${result.total}, catalogo=${result.catalog}, ` +
      `essenciais=${catalog.filter((e) => e.group === "Funcao essencial").length}, ` +
      `problemas=${result.problems.length}`
  );
  if (result.problems.length > 0) {
    console.error("FALHA: o painel nao cobre todas as edge functions publicadas:");
    for (const problem of result.problems) console.error(`  - ${problem}`);
    return 1;
  }
  console.log("OK: toda edge function publicada aparece no painel de integracoes.");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main();
}
