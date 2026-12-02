import { assertEquals, assertAlmostEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  BEHAVIORAL_FEATURES,
  averageDailyFeatures,
  computeStats,
  dailyFeatureSeries,
  type FeatureSources,
} from "./behavioralFeatures.ts";

const empty: FeatureSources = {
  keystrokes: [],
  clicks: [],
  dlpIncidents: [],
  screenshotViolations: [],
};

const src = (over: Partial<FeatureSources>): FeatureSources => ({ ...empty, ...over });

Deno.test("o contrato cobre exatamente as features que o calculador mapeia", () => {
  // FEATURE_TO_FACTOR em risk-score-calculator/index.ts. Feature a mais no
  // baseline sem metrica atual correspondente = anomalia inventada.
  assertEquals([...BEHAVIORAL_FEATURES].sort(), [
    "clipboard_dlp_matches_per_day",
    "daily_apps_used",
    "daily_clicks",
    "daily_keystrokes",
    "night_activity_ratio",
    "screenshot_violations_per_day",
    "weekend_activity_ratio",
    "work_hours_end",
    "work_hours_start",
  ]);
});

Deno.test("soma teclas por dia e separa os dias", () => {
  const series = dailyFeatureSeries(
    src({
      keystrokes: [
        { recorded_at: "2026-11-10T09:00:00Z", keystrokes_count: 100 },
        { recorded_at: "2026-11-10T14:00:00Z", keystrokes_count: 50 },
        { recorded_at: "2026-11-11T10:00:00Z", keystrokes_count: 70 },
      ],
    })
  );
  assertEquals(series.daily_keystrokes, [150, 70]);
});

Deno.test("apps distintos sao contados POR DIA, nao na janela toda", () => {
  const series = dailyFeatureSeries(
    src({
      clicks: [
        { recorded_at: "2026-11-10T09:00:00Z", app_name: "Chrome" },
        { recorded_at: "2026-11-10T09:30:00Z", app_name: "Chrome" },
        { recorded_at: "2026-11-10T10:00:00Z", app_name: "VSCode" },
        { recorded_at: "2026-11-11T09:00:00Z", app_name: "Chrome" },
      ],
    })
  );
  assertEquals(series.daily_apps_used, [2, 1]);
  assertEquals(series.daily_clicks, [3, 1]);
  // Media diaria = 1,5, nao 2 (que seria o distinto da janela inteira).
  assertEquals(
    averageDailyFeatures(
      src({
        clicks: [
          { recorded_at: "2026-11-10T09:00:00Z", app_name: "Chrome" },
          { recorded_at: "2026-11-10T10:00:00Z", app_name: "VSCode" },
          { recorded_at: "2026-11-11T09:00:00Z", app_name: "Chrome" },
        ],
      })
    ).daily_apps_used,
    1.5
  );
});

Deno.test("night e weekend sao RAZAO da atividade do dia, nao contagem", () => {
  const series = dailyFeatureSeries(
    src({
      keystrokes: [
        { recorded_at: "2026-11-10T23:00:00Z", keystrokes_count: 1 }, // noite
        { recorded_at: "2026-11-10T03:00:00Z", keystrokes_count: 1 }, // noite
        { recorded_at: "2026-11-10T10:00:00Z", keystrokes_count: 1 },
        { recorded_at: "2026-11-10T11:00:00Z", keystrokes_count: 1 },
      ],
    })
  );
  assertEquals(series.night_activity_ratio, [0.5]);
  assertEquals(series.weekend_activity_ratio, [0]);
});

Deno.test("sabado e domingo contam como fim de semana", () => {
  // 2026-11-14 e sabado, 2026-11-15 e domingo.
  const series = dailyFeatureSeries(
    src({ clicks: [{ recorded_at: "2026-11-14T10:00:00Z", app_name: "Chrome" }] })
  );
  assertEquals(series.weekend_activity_ratio, [1]);
});

Deno.test("work_hours_start e a PRIMEIRA hora do dia e end a ultima", () => {
  const series = dailyFeatureSeries(
    src({
      keystrokes: [
        { recorded_at: "2026-11-10T13:00:00Z", keystrokes_count: 1 },
        { recorded_at: "2026-11-10T08:00:00Z", keystrokes_count: 1 },
      ],
      clicks: [{ recorded_at: "2026-11-10T19:00:00Z", app_name: null }],
    })
  );
  // A versao anterior empilhava a hora de todo evento e tirava a media (13,3),
  // que nao e nem o inicio nem o fim da jornada.
  assertEquals(series.work_hours_start, [8]);
  assertEquals(series.work_hours_end, [19]);
});

Deno.test("dia sem nenhum evento nao entra na serie", () => {
  const series = dailyFeatureSeries(
    src({
      keystrokes: [
        { recorded_at: "2026-11-10T09:00:00Z", keystrokes_count: 10 },
        { recorded_at: "2026-11-20T09:00:00Z", keystrokes_count: 10 },
      ],
    })
  );
  // Agente desligado nao e "zero atividade": 2 dias observados, nao 11.
  assertEquals(series.daily_keystrokes.length, 2);
});

Deno.test("dlp e violacao com screenshot entram por dia", () => {
  const series = dailyFeatureSeries(
    src({
      dlpIncidents: [{ at: "2026-11-10T09:00:00Z" }, { at: "2026-11-10T12:00:00Z" }],
      screenshotViolations: [{ at: "2026-11-10T09:00:00Z" }],
    })
  );
  assertEquals(series.clipboard_dlp_matches_per_day, [2]);
  // Antes esta feature era declarada nos dois lados e nunca preenchida: ficava
  // constante 0 e sempre insufficient_data.
  assertEquals(series.screenshot_violations_per_day, [1]);
});

Deno.test("media diaria nao infla com janela maior — a correcao do z-score 7x", () => {
  const sete: FeatureSources = src({
    keystrokes: Array.from({ length: 7 }, (_, i) => ({
      recorded_at: `2026-11-${String(10 + i).padStart(2, "0")}T09:00:00Z`,
      keystrokes_count: 100,
    })),
  });
  const um: FeatureSources = src({
    keystrokes: [{ recorded_at: "2026-11-10T09:00:00Z", keystrokes_count: 100 }],
  });
  // 7 dias de 100 teclas tem a MESMA media diaria que 1 dia de 100 teclas.
  assertEquals(averageDailyFeatures(sete).daily_keystrokes, 100);
  assertEquals(averageDailyFeatures(um).daily_keystrokes, 100);
});

Deno.test("feature sem nenhum dia observado devolve 0, nao NaN", () => {
  const avg = averageDailyFeatures(empty);
  for (const f of BEHAVIORAL_FEATURES) {
    assertEquals(avg[f], 0, `feature ${f}`);
  }
});

Deno.test("computeStats devolve media, desvio e percentis", () => {
  const stats = computeStats([2, 4, 4, 4, 5, 5, 7, 9]);
  assertEquals(stats.mean, 5);
  assertAlmostEquals(stats.std_dev, 2, 1e-9);
  assertEquals(stats.min, 2);
  assertEquals(stats.max, 9);
  assertEquals(stats.p50, 5);
});

Deno.test("computeStats com lista vazia nao divide por zero", () => {
  assertEquals(computeStats([]), {
    mean: 0,
    std_dev: 0,
    min: 0,
    max: 0,
    p25: 0,
    p50: 0,
    p75: 0,
  });
});
