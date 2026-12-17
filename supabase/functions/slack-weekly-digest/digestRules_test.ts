import { assertEquals, assert } from "jsr:@std/assert@1";
import {
  contarSeveridades,
  duracaoLegivel,
  inicioDaJanela,
  mensagemDoDigest,
  motivoDePular,
  rotuloDeEscopo,
  severidadeDoDigest,
  statusDaExecucao,
  resumoDaExecucao,
  tituloDoDigest,
  type TotaisDigest,
} from "./digestRules.ts";

function totais(parcial: Partial<TotaisDigest> = {}): TotaisDigest {
  return {
    violations: 0,
    by_severity: { total: 0, low: 0, medium: 0, high: 0, critical: 0, sem_severidade: 0 },
    disputes_open: 0,
    dlq_pending: 0,
    dlq_replayed_7d: 0,
    mttr_p95_avg_seconds: 0,
    ...parcial,
  };
}

Deno.test("contagem separa severidade conhecida das quatro", () => {
  const c = contarSeveridades([
    { severity: "critical" },
    { severity: "high" },
    { severity: "HIGH" },
    { severity: "medium" },
    { severity: "low" },
  ]);
  assertEquals(c.total, 5);
  assertEquals(c.critical, 1);
  assertEquals(c.high, 2);
  assertEquals(c.medium, 1);
  assertEquals(c.low, 1);
  assertEquals(c.sem_severidade, 0);
});

Deno.test("severidade ausente nao vira medium", () => {
  const c = contarSeveridades([
    { severity: null },
    {},
    { severity: "desconhecida" },
    { severity: "medium" },
  ]);
  assertEquals(c.sem_severidade, 3);
  assertEquals(c.medium, 1);
  assertEquals(c.total, 4);
});

Deno.test("uma critica ja torna o digest critico", () => {
  assertEquals(
    severidadeDoDigest({ total: 1, low: 0, medium: 0, high: 0, critical: 1, sem_severidade: 0 }),
    "critical"
  );
});

Deno.test("mais de cinco altas sem critica tambem escala para critico", () => {
  assertEquals(
    severidadeDoDigest({ total: 6, low: 0, medium: 0, high: 6, critical: 0, sem_severidade: 0 }),
    "critical"
  );
});

Deno.test("cinco altas ficam em warning", () => {
  assertEquals(
    severidadeDoDigest({ total: 5, low: 0, medium: 0, high: 5, critical: 0, sem_severidade: 0 }),
    "warning"
  );
});

Deno.test("semana sem violacao nao e pulada quando ha disputa aberta", () => {
  assertEquals(motivoDePular(totais({ disputes_open: 1 })), null);
});

Deno.test("semana sem violacao nao e pulada quando ha fila pendente", () => {
  assertEquals(motivoDePular(totais({ dlq_pending: 2 })), null);
});

Deno.test("semana limpa dispensa o envio", () => {
  assertEquals(motivoDePular(totais()), "semana sem violacao, disputa ou fila pendente");
});

Deno.test("dia com violacao sempre envia", () => {
  assertEquals(motivoDePular(totais({ violations: 1 })), null);
});

Deno.test("duracao em segundos, minutos e horas", () => {
  assertEquals(duracaoLegivel(45), "45s");
  assertEquals(duracaoLegivel(90), "2min");
  assertEquals(duracaoLegivel(3600), "1h");
  assertEquals(duracaoLegivel(5400), "1h30min");
});

Deno.test("duracao negativa ou invalida nao gera texto quebrado", () => {
  assertEquals(duracaoLegivel(-10), "0s");
  assertEquals(duracaoLegivel(Number.NaN), "0s");
});

Deno.test("janela cobre exatamente sete dias", () => {
  const agora = new Date("2026-12-07T09:00:00Z");
  assertEquals(inicioDaJanela(agora), "2026-11-30T09:00:00.000Z");
});

Deno.test("rotulo global difere do rotulo de empresa", () => {
  assertEquals(rotuloDeEscopo(null, null), "Global (todas as empresas)");
  assertEquals(rotuloDeEscopo("Acme", "abc"), "Empresa: Acme");
});

Deno.test("rotulo cai no id quando a empresa nao tem nome", () => {
  assertEquals(rotuloDeEscopo(null, "abc"), "Empresa: abc");
});

Deno.test("mensagem sem violacao diz zero em vez de alertar", () => {
  const m = mensagemDoDigest(totais(), null);
  assert(m.includes("Nenhuma violacao"));
});

Deno.test("mensagem com critica cita o numero", () => {
  const m = mensagemDoDigest(
    totais({
      violations: 4,
      by_severity: { total: 4, low: 0, medium: 1, high: 1, critical: 2, sem_severidade: 0 },
    }),
    "Acme"
  );
  assert(m.includes("4 violacao"));
  assert(m.includes("2 critica"));
  assert(m.includes("Acme"));
});

Deno.test("mensagem sem critica nao cita criticas", () => {
  const m = mensagemDoDigest(
    totais({
      violations: 2,
      by_severity: { total: 2, low: 1, medium: 1, high: 0, critical: 0, sem_severidade: 0 },
    }),
    null
  );
  assertEquals(m.includes("critica"), false);
});

Deno.test("titulo sem nome usa visao global", () => {
  assertEquals(tituloDoDigest(null), "Digest semanal - visao global");
});

Deno.test("titulo tira quebra de linha do nome da empresa", () => {
  assertEquals(tituloDoDigest("Acme\nSA"), "Digest semanal - Acme SA");
});

Deno.test("status 200 quando tudo saiu ou foi dispensado", () => {
  assertEquals(
    statusDaExecucao([
      {
        scope: "global",
        company_id: null,
        dispatched: true,
        skipped: false,
        status: 200,
        motivo: null,
      },
      {
        scope: "company",
        company_id: "a",
        dispatched: false,
        skipped: true,
        status: 0,
        motivo: "vazio",
      },
    ]),
    200
  );
});

Deno.test("status 207 quando alguma empresa falhou", () => {
  assertEquals(
    statusDaExecucao([
      {
        scope: "global",
        company_id: null,
        dispatched: true,
        skipped: false,
        status: 200,
        motivo: null,
      },
      {
        scope: "company",
        company_id: "a",
        dispatched: false,
        skipped: false,
        status: 500,
        motivo: null,
      },
    ]),
    207
  );
});

Deno.test("resumo conta enviados e dispensados", () => {
  const r = resumoDaExecucao([
    {
      scope: "global",
      company_id: null,
      dispatched: true,
      skipped: false,
      status: 200,
      motivo: null,
    },
    {
      scope: "company",
      company_id: "a",
      dispatched: true,
      skipped: false,
      status: 200,
      motivo: null,
    },
    {
      scope: "company",
      company_id: "b",
      dispatched: false,
      skipped: true,
      status: 0,
      motivo: "vazio",
    },
  ]);
  assertEquals(r.runs_total, 3);
  assertEquals(r.companies_processed, 2);
  assertEquals(r.dispatched_total, 2);
  assertEquals(r.skipped_total, 1);
  assertEquals(r.global_dispatched, true);
});
