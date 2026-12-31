import { assertEquals, assertAlmostEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  BEHAVIORAL_FEATURES,
  effectiveStdDev,
  utcDayWindow,
  windowMetrics,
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
    windowMetrics(
      src({
        clicks: [
          { recorded_at: "2026-11-10T09:00:00Z", app_name: "Chrome" },
          { recorded_at: "2026-11-10T10:00:00Z", app_name: "VSCode" },
          { recorded_at: "2026-11-11T09:00:00Z", app_name: "Chrome" },
        ],
      })
    ).features.daily_apps_used,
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
  assertEquals(windowMetrics(sete).features.daily_keystrokes, 100);
  assertEquals(windowMetrics(um).features.daily_keystrokes, 100);
  assertEquals(windowMetrics(sete).observedDays, 7);
  assertEquals(windowMetrics(um).observedDays, 1);
});

// "Sem dado" nao pode ser 0: com 0, work_hours_start/end significam "jornada
// da meia-noite a meia-noite" e o z-score contra media ~13h vai para -26 —
// funcionario de folga saia como critical com alerta disparado.
Deno.test("feature sem nenhum dia observado devolve null, nao 0 nem NaN", () => {
  const m = windowMetrics(empty);
  assertEquals(m.observedDays, 0);
  for (const f of BEHAVIORAL_FEATURES) {
    assertEquals(m.features[f], null, `feature ${f}`);
  }
});

// Razao em [0,1] com desvio zero: `std_dev || 1` dava |z| <= 1 por construcao,
// abaixo do limiar 1,5 — sabado inteiro de madrugada nao contribuia nada.
Deno.test("effectiveStdDev usa piso 0,05 em razao e 1 no resto", () => {
  assertEquals(effectiveStdDev("weekend_activity_ratio", 0), 0.05);
  assertEquals(effectiveStdDev("night_activity_ratio", null), 0.05);
  assertEquals(effectiveStdDev("daily_keystrokes", 0), 1);
  assertEquals(effectiveStdDev("work_hours_start", undefined), 1);
  // Desvio real medido sempre vence o piso.
  assertEquals(effectiveStdDev("weekend_activity_ratio", 0.2), 0.2);
  assertEquals(effectiveStdDev("daily_keystrokes", 350), 350);
});

Deno.test("effectiveStdDev faz a razao passar do limiar quando o desvio e zero", () => {
  // Baseline de horario comercial: mean 0, std 0. Um sabado com metade da
  // atividade no fim de semana precisa ser detectado.
  const z = (0.5 - 0) / effectiveStdDev("weekend_activity_ratio", 0);
  assertEquals(z, 10);
  // Comportamento antigo, `std_dev || 1`, para registro do defeito:
  const desvioMedido = 0;
  const zAntes = (0.5 - 0) / (desvioMedido || 1);
  assertEquals(zAntes, 0.5); // abaixo de 1,5: nunca contribuia
});

// O baseline e por dia UTC. Janela rolante de 24h atravessa a meia-noite UTC e
// parte em 2 baldes parciais: a media divide a atividade de um dia por 2.
Deno.test("utcDayWindow fecha em dias UTC inteiros e exclui o dia corrente", () => {
  const agora = new Date("2026-12-02T14:37:12.000Z");
  assertEquals(utcDayWindow(agora, 1), {
    since: "2026-12-01T00:00:00.000Z",
    until: "2026-12-02T00:00:00.000Z",
  });
  assertEquals(utcDayWindow(agora, 7), {
    since: "2026-11-25T00:00:00.000Z",
    until: "2026-12-02T00:00:00.000Z",
  });
});

Deno.test("utcDayWindow nao devolve janela vazia nem invertida", () => {
  const agora = new Date("2026-12-02T00:00:00.000Z");
  const j = utcDayWindow(agora, 0);
  assertEquals(j.since, "2026-12-01T00:00:00.000Z");
  assertEquals(j.until, "2026-12-02T00:00:00.000Z");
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
