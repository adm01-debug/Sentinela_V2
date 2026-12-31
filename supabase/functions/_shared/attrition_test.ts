import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  assessAttritionRisk,
  attritionSignalsFromSeries,
  diasDesde,
  mesesDeCasa,
  type AttritionSignals,
} from "./attrition.ts";

const base: AttritionSignals = {
  productivityFirstHalf: 80,
  productivityLastHalf: 80,
  productivityDeltaPct: 0,
  daysSinceLastActivity: 0,
  tenureMonths: 6,
  longDays: 0,
  weekendDays: 0,
};

const AGORA = Date.UTC(2026, 11, 22, 12);

Deno.test("sem nenhum sinal o nivel e baixo", () => {
  const r = assessAttritionRisk(base);
  assertEquals(r.level, "low");
  assertEquals(r.score, 0);
  assertEquals(r.signals.length, 0);
});

Deno.test("queda de engajamento de 15% ou mais vale 45 pontos", () => {
  const r = assessAttritionRisk({ ...base, productivityDeltaPct: -18 });
  assertEquals(r.score, 45);
  assertEquals(r.level, "moderate");
  assertEquals(r.signals[0].id, "engagement_drop");
});

Deno.test("queda abaixo do limiar nao acende o sinal", () => {
  const r = assessAttritionRisk({ ...base, productivityDeltaPct: -14.9 });
  assertEquals(r.signals.length, 0);
});

Deno.test("sobrecarga, afastamento e ciclo de renovacao somam com a queda", () => {
  const r = assessAttritionRisk({
    ...base,
    productivityDeltaPct: -20,
    longDays: 3,
    weekendDays: 2,
    daysSinceLastActivity: 9,
    tenureMonths: 15,
  });
  assertEquals(r.score, 100);
  assertEquals(r.level, "high");
  assertEquals(
    r.signals.map((s) => s.id),
    ["engagement_drop", "overload", "absence", "tenure_cycle"]
  );
});

Deno.test("afastamento de 4 dias ainda nao conta", () => {
  const r = assessAttritionRisk({ ...base, daysSinceLastActivity: 4 });
  assertEquals(r.signals.length, 0);
});

Deno.test("sem data de admissao o tempo de casa nao entra", () => {
  const r = assessAttritionRisk({ ...base, tenureMonths: null });
  assertEquals(r.signals.length, 0);
});

Deno.test("diasDesde conta por dia de calendario", () => {
  assertEquals(diasDesde("2026-12-20T23:00:00Z", AGORA), 2);
  assertEquals(diasDesde(null, AGORA), null);
  assertEquals(diasDesde("nao-e-data", AGORA), null);
  assertEquals(diasDesde("2026-12-25T00:00:00Z", AGORA), 0);
});

Deno.test("mesesDeCasa so conta mes completo", () => {
  assertEquals(mesesDeCasa("2025-12-22", AGORA), 12);
  assertEquals(mesesDeCasa("2025-12-23", AGORA), 11);
  assertEquals(mesesDeCasa(null, AGORA), null);
});

Deno.test("serie curta nao produz delta", () => {
  const { sinais } = attritionSignalsFromSeries({
    productividadePorDia: [80, 70],
    longDays: 0,
    weekendDays: 0,
    ultimaAtividade: "2026-12-22T09:00:00Z",
    admissao: null,
    agora: AGORA,
  });
  assertEquals(sinais.productivityDeltaPct, null);
});

Deno.test("queda real na serie acende o sinal", () => {
  const { avaliacao } = attritionSignalsFromSeries({
    productividadePorDia: [90, 88, 40, 35],
    longDays: 0,
    weekendDays: 0,
    ultimaAtividade: "2026-12-22T09:00:00Z",
    admissao: "2024-01-10",
    agora: AGORA,
  });
  assertEquals(
    avaliacao.signals.some((s) => s.id === "engagement_drop"),
    true
  );
});
