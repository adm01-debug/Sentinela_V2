import { assertEquals } from "jsr:@std/assert@1";
import type { PlannedPurge } from "../_shared/retention.ts";
import {
  alvosUnicos,
  ehDryRun,
  escopoDaEntrada,
  linhasApagadas,
  MAX_ROWS_PER_TARGET,
  resumoDaExecucao,
  situacaoDoAlvo,
  type ResultadoAlvo,
} from "./retentionRules.ts";

const base = (over: Partial<ResultadoAlvo> = {}): ResultadoAlvo => ({
  data_type: "keystrokes",
  table: "keystroke_logs",
  company_id: null,
  retention_days: 30,
  cutoff: "2026-01-01T00:00:00.000Z",
  removed: 10,
  truncado: false,
  ...over,
});

const entrada = (over: Partial<PlannedPurge> = {}): PlannedPurge => ({
  dataType: "keystrokes",
  table: "keystroke_logs",
  timeColumn: "recorded_at",
  companyId: null,
  excludeCompanyIds: [],
  retentionDays: 30,
  cutoff: "2026-01-01T00:00:00.000Z",
  ...over,
});

Deno.test("erro tem prioridade sobre truncado e vazio", () => {
  assertEquals(situacaoDoAlvo(base({ error: "x", removed: 0 })), "erro");
});

Deno.test("lote cheio sem erro e truncado", () => {
  assertEquals(situacaoDoAlvo(base({ truncado: true })), "truncado");
});

Deno.test("nada removido sem erro e vazio", () => {
  assertEquals(situacaoDoAlvo(base({ removed: 0 })), "vazio");
});

Deno.test("linhas removidas com sucesso", () => {
  assertEquals(situacaoDoAlvo(base()), "ok");
});

Deno.test("contagem do banco menor que o pedido e respeitada", () => {
  assertEquals(linhasApagadas(3, 10), { removidos: 3, truncado: false });
});

Deno.test("contagem ausente usa o pedido", () => {
  assertEquals(linhasApagadas(null, 10), { removidos: 10, truncado: false });
  assertEquals(linhasApagadas(undefined, 10), { removidos: 10, truncado: false });
});

Deno.test("pedido no teto marca truncado", () => {
  assertEquals(linhasApagadas(MAX_ROWS_PER_TARGET, MAX_ROWS_PER_TARGET).truncado, true);
});

Deno.test("execucao limpa e success com 200", () => {
  const r = resumoDaExecucao([base(), base({ removed: 5 })], false);
  assertEquals(r.success, true);
  assertEquals(r.statusHttp, 200);
  assertEquals(r.removidos, 15);
});

Deno.test("falha parcial zera success e responde 207", () => {
  const r = resumoDaExecucao([base(), base({ error: "lock", removed: 0 })], false);
  assertEquals(r.success, false);
  assertEquals(r.statusHttp, 207);
  assertEquals(r.falhas, 1);
  assertEquals(r.mensagemErro?.includes("keystroke_logs"), true);
});

Deno.test("todas as entradas falhando respondem 500", () => {
  const r = resumoDaExecucao([base({ error: "a" })], false);
  assertEquals(r.statusHttp, 500);
  assertEquals(r.success, false);
});

Deno.test("removidos ignora valor negativo", () => {
  const r = resumoDaExecucao([base({ removed: -1 })], false);
  assertEquals(r.removidos, 0);
});

Deno.test("contagem de vazios e truncados", () => {
  const r = resumoDaExecucao(
    [base({ removed: 0 }), base({ truncado: true }), base({ error: "x", truncado: true })],
    false
  );
  assertEquals(r.vazios, 1);
  assertEquals(r.truncados, 1);
});

Deno.test("dry_run vazio nao e falha", () => {
  const r = resumoDaExecucao([base({ removed: 0 })], true);
  assertEquals(r.success, true);
});

Deno.test("plano sem entradas nao vira 500", () => {
  const r = resumoDaExecucao([], false);
  assertEquals(r.success, true);
  assertEquals(r.statusHttp, 200);
});

Deno.test("alvo repetido nao e aplicado duas vezes", () => {
  assertEquals(alvosUnicos([entrada(), entrada()]).length, 1);
});

Deno.test("mesmo tipo em empresas diferentes sao alvos distintos", () => {
  assertEquals(alvosUnicos([entrada({ companyId: null }), entrada({ companyId: "c1" })]).length, 2);
});

Deno.test("cutoff diferente e alvo distinto", () => {
  assertEquals(alvosUnicos([entrada(), entrada({ cutoff: "2025-12-01T00:00:00.000Z" })]).length, 2);
});

Deno.test("dry_run aceita booleano, string e 1", () => {
  assertEquals(ehDryRun({ dry_run: true }), true);
  assertEquals(ehDryRun({ dry_run: "true" }), true);
  assertEquals(ehDryRun({ dry_run: 1 }), true);
});

Deno.test("dry_run recusa ausente, falso e corpo invalido", () => {
  assertEquals(ehDryRun({}), false);
  assertEquals(ehDryRun({ dry_run: false }), false);
  assertEquals(ehDryRun(null), false);
  assertEquals(ehDryRun("texto"), false);
});

Deno.test("escopo por empresa, global com excecao e global pura", () => {
  assertEquals(escopoDaEntrada(entrada({ companyId: "c1" })), "empresa");
  assertEquals(escopoDaEntrada(entrada({ excludeCompanyIds: ["c1"] })), "global_exclusiva");
  assertEquals(escopoDaEntrada(entrada()), "global_pura");
});
