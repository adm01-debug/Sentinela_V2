import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { assessBurnout, type BurnoutDay } from "./burnout.ts";

const day = (d: string, activeHours: number, productivity = 80): BurnoutDay => ({
  day: d,
  activeHours,
  productivity,
});

Deno.test("sem dias nao acende sinal", () => {
  const r = assessBurnout([]);
  assertEquals(r.level, "low");
  assertEquals(r.score, 0);
  assertEquals(r.signals.length, 0);
  assertEquals(r.productivityDeltaPct, null);
});

Deno.test("jornada longa na maioria dos dias acende 40 pontos", () => {
  const r = assessBurnout([
    day("2026-01-05", 11),
    day("2026-01-06", 12),
    day("2026-01-07", 6),
    day("2026-01-08", 10),
  ]);
  assertEquals(r.longDays, 3);
  const s = r.signals.find((x) => x.id === "long_hours");
  assertEquals(s?.weight, 40);
  assertEquals(r.level, "moderate");
});

Deno.test("jornada longa esporadica nao acende sinal", () => {
  const r = assessBurnout([
    day("2026-01-05", 12),
    day("2026-01-06", 4),
    day("2026-01-07", 5),
    day("2026-01-08", 3),
  ]);
  assertEquals(r.longDays, 1);
  assertEquals(
    r.signals.some((x) => x.id === "long_hours"),
    false
  );
});

Deno.test("sabado e domingo contam como fim de semana", () => {
  // 2026-01-03 = sabado, 2026-01-04 = domingo
  const r = assessBurnout([day("2026-01-03", 2), day("2026-01-04", 1), day("2026-01-05", 3)]);
  assertEquals(r.weekendDays, 2);
  assertEquals(r.signals.find((x) => x.id === "weekend_work")?.weight, 25);
  assertEquals(r.level, "low");
});

Deno.test("queda acima de 10% entre metades do periodo acende 35 pontos", () => {
  const dias: BurnoutDay[] = [];
  for (let i = 0; i < 8; i++) {
    const d = String(5 + i).padStart(2, "0");
    dias.push(day(`2026-01-${d}`, 4, i < 4 ? 90 : 70));
  }
  const r = assessBurnout(dias);
  assertEquals(Math.round(r.productivityDeltaPct ?? 0), -22);
  assertEquals(r.signals.find((x) => x.id === "productivity_drop")?.weight, 35);
});

Deno.test("queda pequena nao acende sinal", () => {
  const dias: BurnoutDay[] = [];
  for (let i = 0; i < 8; i++) {
    const d = String(5 + i).padStart(2, "0");
    dias.push(day(`2026-01-${d}`, 4, i < 4 ? 90 : 87));
  }
  assertEquals(
    assessBurnout(dias).signals.some((x) => x.id === "productivity_drop"),
    false
  );
});

Deno.test("tres sinais juntos chegam a risco alto", () => {
  const dias: BurnoutDay[] = [];
  for (let i = 0; i < 10; i++) {
    const d = String(1 + i).padStart(2, "0");
    dias.push(day(`2026-01-${d}`, 11, i < 5 ? 95 : 60));
  }
  const r = assessBurnout(dias);
  assertEquals(r.score, 100);
  assertEquals(r.level, "high");
  assertEquals(r.signals.length, 3);
});
