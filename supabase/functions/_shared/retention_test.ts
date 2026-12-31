import { assertEquals, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  ENFORCED_TYPES,
  PURGE_TARGETS,
  cutoffISO,
  orderPlan,
  planPurges,
  type RetentionPolicyRow,
} from "./retention.ts";

const NOW = Date.parse("2026-12-02T12:00:00.000Z");

const pol = (over: Partial<RetentionPolicyRow>): RetentionPolicyRow => ({
  company_id: null,
  data_type: "screenshots",
  retention_days: 30,
  is_active: true,
  ...over,
});

Deno.test("o mapa de tabelas bate com o schema real", () => {
  // Conferido em src/integrations/supabase/types.ts: a tabela de screenshots
  // chama screen_captures, e activities nao tem company_id.
  assertEquals(PURGE_TARGETS.screenshots.table, "screen_captures");
  assertEquals(PURGE_TARGETS.screenshots.timeColumn, "captured_at");
  assertEquals(PURGE_TARGETS.keystrokes.table, "keystroke_logs");
  assertEquals(PURGE_TARGETS.keystrokes.timeColumn, "recorded_at");
  assertEquals(PURGE_TARGETS.activity_logs.companyScoped, false);
  assertEquals(PURGE_TARGETS.violations.table, "security_violations");
});

Deno.test("este job nao disputa tabela com expire-recordings", () => {
  assertEquals([...ENFORCED_TYPES].sort(), [
    "activity_logs",
    "keystrokes",
    "screenshots",
    "violations",
  ]);
  assertEquals(PURGE_TARGETS.recordings.ownedBy, "expire-recordings");
  assertEquals(PURGE_TARGETS.file_transfers.ownedBy, "expire-recordings");
});

Deno.test("SEM POLITICA NAO APAGA NADA — nenhum padrao embutido", () => {
  const { planned, skipped } = planPurges([], NOW);
  assertEquals(planned, []);
  assertEquals(skipped.length, ENFORCED_TYPES.length);
  assert(skipped.every((s) => s.motivo.includes("sem politica ativa")));
});

Deno.test("politica inativa nao apaga", () => {
  const { planned } = planPurges([pol({ is_active: false })], NOW);
  assertEquals(planned, []);
});

Deno.test("retention_days zero ou negativo e descartado, nao apaga tudo", () => {
  // Zerar a retencao por engano apagaria inclusive o registro gravado agora.
  assertEquals(planPurges([pol({ retention_days: 0 })], NOW).planned, []);
  assertEquals(planPurges([pol({ retention_days: -5 })], NOW).planned, []);
  assertEquals(planPurges([pol({ retention_days: null })], NOW).planned, []);
});

Deno.test("politica global vira uma entrada com o corte certo", () => {
  const { planned } = planPurges([pol({ retention_days: 30 })], NOW);
  assertEquals(planned.length, 1);
  assertEquals(planned[0].table, "screen_captures");
  assertEquals(planned[0].companyId, null);
  assertEquals(planned[0].cutoff, "2026-11-02T12:00:00.000Z");
  assertEquals(planned[0].excludeCompanyIds, []);
});

Deno.test("a GLOBAL nao alcanca empresa com politica propria mais longa", () => {
  // O bug que isso evita: global de 30 dias apagaria o dado de 90 dias de uma
  // empresa cuja politica diz 365.
  const { planned } = planPurges(
    [
      pol({ company_id: null, retention_days: 30 }),
      pol({ company_id: "empresa-A", retention_days: 365 }),
    ],
    NOW
  );

  const global = planned.find((p) => p.companyId === null)!;
  const empresa = planned.find((p) => p.companyId === "empresa-A")!;

  assertEquals(global.excludeCompanyIds, ["empresa-A"]);
  assertEquals(empresa.retentionDays, 365);
  assertEquals(empresa.cutoff, "2025-12-02T12:00:00.000Z");
});

Deno.test("varias empresas com politica propria saem todas do alcance da global", () => {
  const { planned } = planPurges(
    [
      pol({ company_id: null, retention_days: 30 }),
      pol({ company_id: "A", retention_days: 60 }),
      pol({ company_id: "B", retention_days: 90 }),
    ],
    NOW
  );
  const global = planned.find((p) => p.companyId === null)!;
  assertEquals([...global.excludeCompanyIds].sort(), ["A", "B"]);
  assertEquals(planned.length, 3);
});

Deno.test("sem global, so as empresas com politica propria sao expurgadas", () => {
  const { planned } = planPurges([pol({ company_id: "A", retention_days: 60 })], NOW);
  assertEquals(planned.length, 1);
  assertEquals(planned[0].companyId, "A");
});

Deno.test("activities aceita apenas politica global (tabela sem company_id)", () => {
  const porEmpresa = planPurges(
    [pol({ data_type: "activity_logs", company_id: "A", retention_days: 10 })],
    NOW
  );
  assertEquals(porEmpresa.planned, []);
  assert(porEmpresa.skipped.some((s) => s.motivo.includes("apenas politica global")));

  const global = planPurges(
    [pol({ data_type: "activity_logs", company_id: null, retention_days: 10 })],
    NOW
  );
  assertEquals(global.planned.length, 1);
  assertEquals(global.planned[0].table, "activities");
});

Deno.test("politica de tipo de outro dono e ignorada com motivo", () => {
  const { planned, skipped } = planPurges(
    [pol({ data_type: "file_transfers", retention_days: 90 })],
    NOW
  );
  assertEquals(planned, []);
  assert(
    skipped.some((s) => s.dataType === "file_transfers" && s.motivo.includes("expire-recordings"))
  );
});

Deno.test("data_type desconhecido nao gera entrada nem quebra", () => {
  const { planned } = planPurges([pol({ data_type: "inventado" })], NOW);
  assertEquals(planned, []);
});

Deno.test("os quatro tipos convivem no mesmo plano", () => {
  const { planned } = planPurges(
    [
      pol({ data_type: "screenshots", retention_days: 30 }),
      pol({ data_type: "keystrokes", retention_days: 90 }),
      pol({ data_type: "activity_logs", retention_days: 180 }),
      pol({ data_type: "violations", retention_days: 730 }),
    ],
    NOW
  );
  assertEquals(planned.length, 4);
  assertEquals([...new Set(planned.map((p) => p.table))].sort(), [
    "activities",
    "keystroke_logs",
    "screen_captures",
    "security_violations",
  ]);
});

Deno.test("ordem do plano e estavel e com a global no fim de cada tipo", () => {
  const { planned } = planPurges(
    [
      pol({ data_type: "keystrokes", company_id: null, retention_days: 30 }),
      pol({ data_type: "keystrokes", company_id: "B", retention_days: 60 }),
      pol({ data_type: "keystrokes", company_id: "A", retention_days: 60 }),
    ],
    NOW
  );
  const ordem = orderPlan(planned).map((p) => p.companyId);
  assertEquals(ordem, ["A", "B", null]);
});

Deno.test("cutoffISO conta dias corridos a partir do instante dado", () => {
  assertEquals(cutoffISO(1, Date.parse("2026-12-02T00:00:00.000Z")), "2026-12-01T00:00:00.000Z");
  assertEquals(cutoffISO(365, Date.parse("2026-12-02T00:00:00.000Z")), "2025-12-02T00:00:00.000Z");
});

Deno.test("motivos de ignorado nao se repetem", () => {
  const { skipped } = planPurges(
    [
      pol({ data_type: "file_transfers", retention_days: 90 }),
      pol({ data_type: "file_transfers", company_id: "A", retention_days: 90 }),
    ],
    NOW
  );
  const chaves = skipped.map((s) => `${s.dataType}|${s.motivo}`);
  assertEquals(chaves.length, new Set(chaves).size);
});
