import { assertEquals } from "jsr:@std/assert@1";
import {
  aplicaLimite,
  comLimite,
  ehDestrutiva,
  LIMITE_MAXIMO,
  LIMITE_PADRAO,
  limitEfetivo,
} from "./mcpRules.ts";

Deno.test("limit ausente, null, zero, negativo e fracao caem no padrao", () => {
  for (const v of [undefined, null, "", 0, -5, -0.5, 1.5, "abc", {}, []]) {
    assertEquals(limitEfetivo(v), LIMITE_PADRAO, `valor ${String(v)}`);
  }
});

Deno.test("limit valido e respeitado", () => {
  assertEquals(limitEfetivo(1), 1);
  assertEquals(limitEfetivo("250"), 250);
  assertEquals(limitEfetivo(LIMITE_MAXIMO), LIMITE_MAXIMO);
});

Deno.test("limit acima do teto e truncado: nao da para pedir varredura inteira", () => {
  assertEquals(limitEfetivo(1_000_000), LIMITE_MAXIMO);
  assertEquals(limitEfetivo(Number.MAX_SAFE_INTEGER), LIMITE_MAXIMO);
  assertEquals(limitEfetivo(Infinity), LIMITE_PADRAO);
});

Deno.test("SQL destrutivo e reconhecido em qualquer caixa", () => {
  for (const sql of [
    "DROP TABLE x",
    "drop table x",
    "TRUNCATE public.audit_logs",
    "ALTER SYSTEM SET log_statement = all",
    "RESET ALL",
  ]) {
    assertEquals(ehDestrutiva(sql), true, sql);
  }
});

Deno.test("SELECT de leitura nao e flagrado como destrutivo", () => {
  for (const sql of [
    "SELECT * FROM empresas",
    "select count(*) from audit_logs",
    "WITH t AS (SELECT 1) SELECT * FROM t",
  ]) {
    assertEquals(ehDestrutiva(sql), false, sql);
  }
});

Deno.test("teto so entra em SELECT/WITH sem LIMIT", () => {
  assertEquals(aplicaLimite("SELECT * FROM t"), true);
  assertEquals(aplicaLimite("  with t as (select 1) select * from t"), true);
  assertEquals(aplicaLimite("SELECT * FROM t LIMIT 5"), false);
  assertEquals(aplicaLimite("select * from t limit 5"), false);
  assertEquals(aplicaLimite("DELETE FROM t"), false);
  assertEquals(aplicaLimite("UPDATE t SET a = 1"), false);
});

Deno.test("comLimite usa o valor normalizado, nunca o bruto", () => {
  assertEquals(comLimite("SELECT * FROM t", -5), `SELECT * FROM t LIMIT ${LIMITE_PADRAO}`);
  assertEquals(comLimite("SELECT * FROM t", 1e9), `SELECT * FROM t LIMIT ${LIMITE_MAXIMO}`);
  assertEquals(comLimite("SELECT * FROM t", 7), "SELECT * FROM t LIMIT 7");
});

Deno.test("comLimite nao mexe em SQL que ja tem LIMIT nem em nao-SELECT", () => {
  assertEquals(comLimite("SELECT * FROM t LIMIT 5", 100), "SELECT * FROM t LIMIT 5");
  assertEquals(comLimite("DELETE FROM t", 100), "DELETE FROM t");
});
