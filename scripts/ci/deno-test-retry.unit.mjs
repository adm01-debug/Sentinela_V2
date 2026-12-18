import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { TENTATIVAS, comandoComReload, especificadorDaFalha } from "./deno-test-retry.mjs";

const SCRIPT = path.join(import.meta.dirname, "deno-test-retry.mjs");

const FALHA_INTEGRIDADE = [
  "error: Integrity check failed for remote specifier.",
  "",
  "  Specifier: https://esm.sh/zod@3.22.4/denonext/zod.mjs",
  "  Actual: 2302c597fb6b5342e5f56ece83f759f82383376d7eca8d00eb56c41d2a65fb5b",
  "  Expected: fa9bffcbd893bcce3c58589b552c793cd7e87748db60a20a78704ec567fb3c44",
  "",
].join("\n");

test("extrai o especificador da falha de integridade", () => {
  assert.equal(
    especificadorDaFalha(FALHA_INTEGRIDADE),
    "https://esm.sh/zod@3.22.4/denonext/zod.mjs"
  );
});

test("falha que nao e de integridade nao vira retry", () => {
  assert.equal(especificadorDaFalha("error: test failed\n  regressao\n"), null);
  assert.equal(especificadorDaFalha(""), null);
  assert.equal(especificadorDaFalha(undefined), null);
});

test("marcador de integridade sem linha Specifier nao vira retry", () => {
  assert.equal(especificadorDaFalha("error: Integrity check failed for remote specifier."), null);
});

test("--reload entra depois do subcomando do deno", () => {
  assert.deepEqual(comandoComReload(["deno", "test", "--no-check", "a_test.ts"], "U"), [
    "deno",
    "test",
    "--reload=U",
    "--no-check",
    "a_test.ts",
  ]);
});

test("--reload nao e entregue ao prefixo de ambiente", () => {
  // `env --reload=... deno test` sai 125 sem rodar nada: a flag tem de passar do `deno`.
  assert.deepEqual(comandoComReload(["env", "V=1", "deno", "test", "a_test.ts"], "U"), [
    "env",
    "V=1",
    "deno",
    "test",
    "--reload=U",
    "a_test.ts",
  ]);
});

test("caminho absoluto do deno tambem e reconhecido", () => {
  assert.deepEqual(comandoComReload(["/usr/bin/deno", "test", "a_test.ts"], "U"), [
    "/usr/bin/deno",
    "test",
    "--reload=U",
    "a_test.ts",
  ]);
});

/** Executa o script com um comando falso que escreve `saida` e sai com `codigo`. */
function roda(saida, codigo) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "deno-test-retry-"));
  const falso = path.join(dir, "deno");
  fs.writeFileSync(falso, `#!/bin/sh\ncat <<'FIM'\n${saida}\nFIM\nexit ${codigo}\n`, {
    mode: 0o755,
  });
  try {
    const out = execFileSync(process.execPath, [SCRIPT, falso, "test", "a_test.ts"], {
      encoding: "utf8",
      env: { ...process.env, ESPERA_MS: "0" },
    });
    return { status: 0, out };
  } catch (e) {
    return { status: e.status, out: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("sucesso passa direto, sem tentativa extra", () => {
  const r = roda("ok | 1 passed", 0);
  assert.equal(r.status, 0);
  assert.equal(r.out.includes("warning::hash"), false);
});

test("teste vermelho de verdade sai na primeira tentativa", () => {
  const r = roda("error: test failed", 1);
  assert.equal(r.status, 1);
  assert.equal(r.out.includes("warning::hash"), false);
  assert.ok(r.out.includes("test failed"), "a saida original tem de aparecer");
});

test("falha de integridade repete ate o limite e sai vermelho", () => {
  const r = roda(FALHA_INTEGRIDADE, 10);
  assert.equal(r.status, 10, "o codigo de saida do deno e preservado");
  const avisos = r.out.match(/warning::hash/g) ?? [];
  assert.equal(avisos.length, TENTATIVAS - 1);
  assert.ok(r.out.includes("error::hash"), "a ultima tentativa marca erro");
});
