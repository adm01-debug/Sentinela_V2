import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// O Bitrix24 está em processo de substituição pelos sistemas próprios do
// ecossistema (Singu, Promo Gifts, Departamento Pessoal). Nenhuma
// funcionalidade nova pode depender dele — ver
// docs/auditoria/bitrix24-dependencias.md.

const ROOTS = ["src", "supabase/functions", "docs"];
const EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".json", ".sql", ".md"];
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", "coverage"]);
// docs/contexto/ e um snapshot gerado (indice para agentes de IA): descreve o
// estado do repo numa data, inclusive o que ainda citava Bitrix. Nao e codigo
// que roda nem dependencia viva — o conteudo e historico por definicao.
const SKIP_DIRS_ROOTED = new Set(["docs/contexto"]);
const IGNORED_FILES = new Set([
  // Estes dois arquivos citam o Bitrix de propósito: a auditoria documenta a
  // substituição e a própria guarda precisa nomear o que proíbe.
  "docs/auditoria/bitrix24-dependencias.md",
  "src/test/sem-bitrix24.test.ts",
]);
// "b24" isolado não serve: aparece dentro de hashes sha256 do
// scripts/ci/eslint-baseline.json (fora de ROOTS) e em ids aleatórios.
const PATTERN = /bitrix|bx24/i;

function walk(dir: string, out: string[] = []): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(full, out);
    } else if (EXTENSIONS.some((ext) => name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

describe("dependência de Bitrix24", () => {
  it("não há referência a Bitrix em src/, supabase/functions ou docs/", () => {
    const violations: string[] = [];
    for (const root of ROOTS) {
      for (const file of walk(root)) {
        const rel = file.replace(/\\/g, "/");
        if (IGNORED_FILES.has(rel)) continue;
        if ([...SKIP_DIRS_ROOTED].some((d) => rel.startsWith(`${d}/`))) continue;
        const lines = readFileSync(file, "utf8").split("\n");
        lines.forEach((line, index) => {
          if (PATTERN.test(line)) violations.push(`${rel}:${index + 1}: ${line.trim()}`);
        });
      }
    }
    expect(violations).toEqual([]);
  });
});
