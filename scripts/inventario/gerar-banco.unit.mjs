import assert from "node:assert/strict";
import test from "node:test";
import {
  conferirOrigem,
  ehTabelaIgnorada,
  montarInventario,
  versoesDoRepo,
} from "./gerar-banco.mjs";

// A guarda de origem existe para o gerador nunca gravar no banco.json o retrato de outro projeto
// (o banco irmao do Singu tambem tem `companies` e `messages`).
const dado = (tabelas, resumo = {}) => ({
  tabelas: tabelas.map((nome) => ({
    nome,
    rls: true,
    policies: 1,
    linhas: 1,
    citada_no_banco: true,
  })),
  resumo,
  cron: { jobs: [], horas_paradas_7d: [], historico: { mais_de_7_dias: 0 } },
  policies: [],
  triggers: [],
  funcoes: [],
  integracoes: [],
  fontes_externas: [],
});

const MIGRATIONS = ["profiles", "companies", "click_logs", "alerts"];

test("aceita a resposta do banco oficial", () => {
  const r = conferirOrigem(dado(MIGRATIONS), MIGRATIONS);
  assert.equal(r.tabelas_em_comum_com_migrations, 4);
  assert.equal(r.tabelas_nas_migrations, 4);
});

test("recusa banco irmao que nao tem as tabelas do repo", () => {
  assert.throws(
    () => conferirOrigem(dado(["orders", "invoices", "stock", "companies"]), MIGRATIONS),
    /nao parece ser do banco oficial/
  );
});

test("particoes e backup do vigia nao derrubam a conferencia", () => {
  const tabelas = [
    ...MIGRATIONS,
    "click_logs_partitioned_2026_01",
    "click_logs_partitioned_2026_02",
    "_arquivo_click_logs",
  ];
  assert.equal(conferirOrigem(dado(tabelas), MIGRATIONS).tabelas_em_comum_com_migrations, 4);
  assert.ok(ehTabelaIgnorada("keystroke_logs_partitioned_2025_12"));
  assert.ok(ehTabelaIgnorada("_arquivo_gamification_leaderboard"));
  assert.ok(!ehTabelaIgnorada("click_logs"));
});

test("palavras que o regex de CREATE TABLE captura nao contam como tabela", () => {
  const r = conferirOrigem(dado(MIGRATIONS), [...MIGRATIONS, "for", "public", "to", "em", "AS"]);
  assert.equal(r.tabelas_nas_migrations, 4);
});

test("ledger atrasado em relacao as migrations do repo e recusado", () => {
  // A tolerancia olha a 20a versao mais recente: um atraso de 25 migrations passa dela.
  const versoes = Array.from(
    { length: 30 },
    (_, i) => `202601${String(i + 1).padStart(2, "0")}000000`
  );
  const resumo = { ledger_versao_max: versoes[0], ledger_registros: 30 };
  assert.throws(
    () => conferirOrigem(dado(MIGRATIONS, resumo), MIGRATIONS, versoes),
    /ledger com 30 registros/
  );
});

test("ledger alinhado e aceito e vai para o resultado", () => {
  const versoes = ["20260101000000", "20260102000000", "20260103000000"];
  const resumo = { ledger_versao_max: "20260103000000", ledger_registros: 3 };
  const r = conferirOrigem(dado(MIGRATIONS, resumo), MIGRATIONS, versoes);
  assert.equal(r.ledger_registros, 3);
  assert.equal(r.migrations_no_repo, 3);
});

test("versoesDoRepo ignora _foreign/ e _superseded/ e le so o prefixo numerico", () => {
  const versoes = versoesDoRepo(new URL("../../", import.meta.url).pathname);
  assert.ok(versoes.length > 100);
  assert.ok(versoes.every((v) => /^\d+$/.test(v)));
});

test("tabela com RLS e sem policy de proposito nao vira alerta", () => {
  const tabelas = [
    { nome: "cron_secrets", rls: true, policies: 0, linhas: 3, citada_no_banco: true },
    { nome: "rate_limit_buckets", rls: true, policies: 0, linhas: 9, citada_no_banco: true },
    { nome: "esquecida", rls: true, policies: 0, linhas: 1, citada_no_banco: true },
  ];
  const inv = montarInventario({ ...dado([]), tabelas }, {});
  const alerta = inv.alertas.find((a) => a.tipo === "rls_sem_policy");
  assert.deepEqual(alerta?.detalhe, ["esquecida"]);
});

test("particao sem policy propria nao vira alerta: herda a policy da tabela-pai", () => {
  const tabelas = [
    {
      nome: "keystroke_logs_partitioned",
      rls: true,
      policies: 2,
      linhas: 0,
      citada_no_banco: true,
    },
    {
      nome: "keystroke_logs_partitioned_2027_01",
      rls: true,
      policies: 0,
      linhas: 0,
      citada_no_banco: false,
    },
    { nome: "esquecida", rls: true, policies: 0, linhas: 1, citada_no_banco: true },
  ];
  const inv = montarInventario({ ...dado([]), tabelas }, {});
  const alerta = inv.alertas.find((a) => a.tipo === "rls_sem_policy");
  assert.deepEqual(alerta?.detalhe, ["esquecida"]);
});

test("montarInventario sinaliza fonte de sincronizacao que falhou", () => {
  const inv = montarInventario(
    {
      ...dado(MIGRATIONS),
      fontes_externas: [
        { fonte: "singu", status: "falha", concluido_em: "2026-12-06T20:08Z", registros: 0 },
        { fonte: "departamento_pessoal", status: "ok", concluido_em: null, registros: 15 },
      ],
    },
    {}
  );
  const tipos = inv.alertas.map((a) => a.tipo);
  assert.ok(tipos.includes("fonte_sincronizacao_falhou"));
  assert.ok(tipos.includes("fonte_nunca_sincronizada"));
  assert.ok(!tipos.some((t) => t.startsWith("whatsapp")));
});
