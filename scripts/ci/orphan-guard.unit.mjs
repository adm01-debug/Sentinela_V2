import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { findOrphans, importSpecifiers, resolveSpecifier } from "./orphan-guard.mjs";

function makeRepo(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "orphan-guard-"));
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return root;
}

test("importSpecifiers pega from e import() dinamico", () => {
  const text = [
    'import a from "./a";',
    'const b = await import("@/lib/b");',
    'export { c } from "../c";',
    'import "somente-efeito";',
  ].join("\n");
  assert.deepEqual(importSpecifiers(text), ["./a", "@/lib/b", "../c", "somente-efeito"]);
});

test("importSpecifiers ignora import escrito em comentario", () => {
  const text = [
    'import a from "./a";',
    "// Import Toaster from './toaster' directly if needed.",
    "/* from './bloco' */",
    'export * from "./toast";',
  ].join("\n");
  assert.deepEqual(importSpecifiers(text), ["./a", "./toast"]);
});

test("resolveSpecifier resolve alias, relativo e barrel index", () => {
  const files = new Set(["src/lib/a.ts", "src/components/Foo/index.tsx", "src/x.tsx"]);
  assert.equal(resolveSpecifier("src/x.tsx", "@/lib/a", files), "src/lib/a.ts");
  assert.equal(resolveSpecifier("src/x.tsx", "./lib/a", files), "src/lib/a.ts");
  assert.equal(
    resolveSpecifier("src/x.tsx", "@/components/Foo", files),
    "src/components/Foo/index.tsx"
  );
  assert.equal(resolveSpecifier("src/x.tsx", "react", files), null);
});

test("alcancavel a partir do entrypoint nao e orfao", () => {
  const root = makeRepo({
    "src/main.tsx": 'import App from "./App";',
    "src/App.tsx": 'import { A } from "@/components/A";',
    "src/components/A.tsx": "export const A = 1;",
    "src/components/Morto.tsx": "export const Morto = 1;",
  });
  assert.deepEqual(findOrphans(root).orphans, ["src/components/Morto.tsx"]);
});

test("barrel com export * mantem o arquivo alcancavel", () => {
  const root = makeRepo({
    "src/main.tsx": 'import { A } from "./components";',
    "src/components/index.ts": 'export * from "./A";',
    "src/components/A.tsx": "export const A = 1;",
    "src/components/B.tsx": "export const B = 1;",
  });
  assert.deepEqual(findOrphans(root).orphans, ["src/components/B.tsx"]);
});

test("arquivo usado so por teste nao conta como orfao", () => {
  const root = makeRepo({
    "src/main.tsx": "console.log(1);",
    "src/lib/fixture.ts": "export const fixture = 1;",
    "src/lib/fixture.test.ts": 'import { fixture } from "./fixture";',
  });
  assert.deepEqual(findOrphans(root).orphans, []);
});

test("arquivo no meio de cadeia de orfaos continua orfao", () => {
  const root = makeRepo({
    "src/main.tsx": "console.log(1);",
    "src/components/Orfao.tsx": 'import { helper } from "@/lib/helper";',
    "src/lib/helper.ts": "export const helper = 1;",
  });
  assert.deepEqual(findOrphans(root).orphans, ["src/components/Orfao.tsx", "src/lib/helper.ts"]);
});

test("sem entrypoint nao inventa orfaos (repo nao construido)", () => {
  const root = makeRepo({ "src/components/A.tsx": "export const A = 1;" });
  assert.deepEqual(findOrphans(root).orphans, []);
});

test("declaracao global de tipo (.d.ts) nunca e orfa: nao se importa", () => {
  const root = makeRepo({
    "src/main.tsx": "console.log(1);",
    "src/vite-env.d.ts": '/// <reference types="vite/client" />',
    "src/types/supabase-augment.d.ts": "export type A = 1;",
  });
  assert.deepEqual(findOrphans(root).orphans, []);
});

test("infraestrutura de teste carregada por config nao e orfa", () => {
  const root = makeRepo({
    "src/main.tsx": "console.log(1);",
    "src/test/setup.ts": 'import "@testing-library/jest-dom";',
    "src/test/test-utils.tsx": "export const render = () => null;",
  });
  assert.deepEqual(findOrphans(root).orphans, []);
});

test("componente de teste fora de src/test continua sendo orfao", () => {
  const root = makeRepo({
    "src/main.tsx": "console.log(1);",
    "src/components/helpers/test-utils.tsx": "export const helper = 1;",
  });
  assert.deepEqual(findOrphans(root).orphans, ["src/components/helpers/test-utils.tsx"]);
});
