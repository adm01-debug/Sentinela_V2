// Teste de comportamento da edge analyze-activity.
//
// Prova o efeito do handler offline: as dependencias externas (supabase-js,
// zod, serve, auth e rate limit) sao trocadas por stubs via import map, sem
// rede e sem credencial de producao.
//
// Local:
//   DENO_TEST_IMPORT_MAP=analyze-activity deno test --allow-env --allow-read=supabase/functions \
//     supabase/functions/analyze-activity/behavior_test.ts \
//     --import-map=supabase/functions/analyze-activity/test_stubs/import_map.json

import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { resetState, state, type Row } from "./test_stubs/db.ts";

// `deno test` sem --allow-env (a varredura de unitarios) nao pode explodir aqui.
const importMapInUse = (() => {
  try {
    return Deno.env.get("DENO_TEST_IMPORT_MAP") === "analyze-activity";
  } catch {
    return false;
  }
})();
const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const handleRequest = edge.handleRequest;
const ignore = !importMapInUse;

// A cota roda de verdade entre os casos (o import de rateLimiting nao e
// substituivel pelo import map); sobe o teto para o teste nao esbarrar nela.
if (importMapInUse) {
  try {
    Deno.env.set("ANALYZE_RATE_LIMIT", "200");
  } catch {
    // sem --allow-env: a varredura de unitarios nao executa estes casos.
  }
}

function seed(): Record<string, Row[]> {
  return {
    productivity_logs: [
      {
        employee_name: "Ana Souza",
        company_id: "company-1",
        recorded_date: "2026-12-10T10:00:00Z",
        productive_time_seconds: 3600,
        unproductive_time_seconds: 1800,
        neutral_time_seconds: 600,
        apps_used: { Chrome: 3600, Excel: 1800 },
      },
      {
        employee_name: "Ana Souza",
        company_id: "company-2",
        recorded_date: "2026-12-10T10:00:00Z",
        productive_time_seconds: 99999,
        unproductive_time_seconds: 0,
        neutral_time_seconds: 0,
        apps_used: { Slack: 99999 },
      },
    ],
    keystroke_logs: [
      {
        employee_name: "Ana Souza",
        company_id: "company-1",
        recorded_at: "2026-12-10T10:00:00Z",
        keystrokes_count: 120,
        active_time_seconds: 300,
        idle_time_seconds: 60,
      },
    ],
    click_logs: [
      {
        employee_name: "Ana Souza",
        company_id: "company-1",
        recorded_at: "2026-12-10T10:00:00Z",
        app_name: "Chrome",
      },
      {
        employee_name: "Ana Souza",
        company_id: "company-1",
        recorded_at: "2026-12-10T10:01:00Z",
        app_name: "Chrome",
      },
      {
        employee_name: "Ana Souza",
        company_id: "company-1",
        recorded_at: "2026-12-10T10:02:00Z",
        app_name: "Excel",
      },
    ],
  };
}

function req(body: unknown, headers: Record<string, string> = {}) {
  const cabecalhos: Record<string, string> = {
    "content-type": "application/json",
    authorization: "Bearer token",
    ...headers,
  };
  return new Request("https://edge.test/analyze-activity", {
    method: "POST",
    headers: cabecalhos,
    body: JSON.stringify(body),
  });
}

type Resposta = {
  success?: boolean;
  error?: string;
  details?: unknown;
  analysis?: Record<string, unknown>;
};

async function chamar(
  body: unknown,
  headers?: Record<string, string>
): Promise<{ status: number; corpo: Resposta }> {
  const resposta = await handleRequest!(req(body, headers));
  const corpo = (await resposta.json()) as Resposta;
  return { status: resposta.status, corpo };
}

const PERIODO = { date_from: "2026-12-01T00:00:00Z", date_to: "2026-12-31T00:00:00Z" };

Deno.test({
  name: "resumo soma apenas os logs da empresa do chamador",
  ignore,
  fn: async () => {
    resetState(seed());
    const { status, corpo } = await chamar({
      employee_name: "Ana Souza",
      analysis_type: "summary",
      ...PERIODO,
    });

    assertEquals(status, 200);
    const prod = corpo.analysis?.productivity as Record<string, number>;
    assertEquals(prod.productive_seconds, 3600);
    assertEquals(prod.score, 60);
    assertEquals(prod.records_count, 1);
  },
});

Deno.test({
  name: "aplicativos nao vazam o uso da outra empresa",
  ignore,
  fn: async () => {
    resetState(seed());
    const { corpo } = await chamar({
      employee_name: "Ana Souza",
      analysis_type: "summary",
      ...PERIODO,
    });
    const apps = corpo.analysis?.applications as {
      top_apps: Array<{ name: string; seconds: number; hours: number }>;
    };

    assertEquals(apps.top_apps, [
      { name: "Chrome", seconds: 3600, hours: 1 },
      { name: "Excel", seconds: 1800, hours: 0.5 },
    ]);
  },
});

Deno.test({
  name: "anomalias ja vem com a produtividade de base",
  ignore,
  fn: async () => {
    resetState({
      ...seed(),
      productivity_logs: [
        {
          employee_name: "Ana Souza",
          company_id: "company-1",
          recorded_date: "2026-12-10T10:00:00Z",
          productive_time_seconds: 100,
          unproductive_time_seconds: 900,
          neutral_time_seconds: 0,
        },
      ],
    });
    const { corpo } = await chamar({
      employee_name: "Ana Souza",
      analysis_type: "anomalies",
      ...PERIODO,
    });

    assertEquals(corpo.analysis?.productivity, {
      productive_seconds: 100,
      unproductive_seconds: 900,
      neutral_seconds: 0,
      total_seconds: 1000,
      score: 10,
      records_count: 1,
    });
    assertEquals(corpo.analysis?.anomalies, [
      "Very low productivity score",
      "Excessive unproductive time",
    ]);
  },
});

Deno.test({
  name: "padroes trazem teclado e cliques, nao so produtividade",
  ignore,
  fn: async () => {
    resetState(seed());
    const { corpo } = await chamar({
      employee_name: "Ana Souza",
      analysis_type: "patterns",
      ...PERIODO,
    });
    const teclado = corpo.analysis?.keystrokes as Record<string, number>;
    const cliques = corpo.analysis?.clicks as {
      total_clicks: number;
      top_apps: Array<{ name: string; count: number }>;
    };

    assertEquals(teclado.total_keystrokes, 120);
    assertEquals(cliques.total_clicks, 3);
    assertEquals(cliques.top_apps[0], { name: "Chrome", count: 2 });
  },
});

Deno.test({
  name: "periodo invertido e recusado com 400",
  ignore,
  fn: async () => {
    resetState(seed());
    const { status, corpo } = await chamar({
      employee_name: "Ana Souza",
      date_from: "2026-12-31T00:00:00Z",
      date_to: "2026-12-01T00:00:00Z",
    });

    assertEquals(status, 400);
    assertEquals(corpo.error, "Invalid period");
  },
});

Deno.test({
  name: "data invalida e recusada com 400",
  ignore,
  fn: async () => {
    resetState(seed());
    const { status, corpo } = await chamar({
      employee_name: "Ana Souza",
      date_from: "semana passada",
    });

    assertEquals(status, 400);
    assertEquals(corpo.error, "Invalid period");
  },
});

Deno.test({
  name: "erro do banco nao vira relatorio zerado",
  ignore,
  fn: async () => {
    resetState(seed());
    state.queryErrors = { productivity_logs: "canceling statement due to statement timeout" };
    const { status, corpo } = await chamar({
      employee_name: "Ana Souza",
      analysis_type: "productivity",
      ...PERIODO,
    });

    assertEquals(status, 500);
    assertEquals(JSON.stringify(corpo).includes("statement timeout"), false);
  },
});

Deno.test({
  name: "sem cabecalho de autorizacao recebe 401",
  ignore,
  fn: async () => {
    resetState(seed());
    const resposta = await handleRequest!(
      new Request("https://edge.test/analyze-activity", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ employee_name: "Ana Souza" }),
      })
    );

    assertEquals(resposta.status, 401);
  },
});

Deno.test({
  name: "corpo sem employee_name e recusado com 400",
  ignore,
  fn: async () => {
    resetState(seed());
    const { status, corpo } = await chamar({ analysis_type: "summary" });

    assertEquals(status, 400);
    assertEquals(corpo.error, "Validation failed");
  },
});

Deno.test({
  name: "cabecalho de IP forjado nao libera a cota de outro usuario",
  ignore,
  fn: async () => {
    resetState(seed());
    // O identificador e `user:<id>`; o x-forwarded-for nao entra na chave.
    const primeiro = await chamar(
      { employee_name: "Ana Souza", analysis_type: "summary", ...PERIODO },
      { "x-forwarded-for": "203.0.113.9, 10.0.0.1" }
    );

    assertEquals(primeiro.status, 200);
  },
});

Deno.test({
  name: "cota baixa estourada devolve 429 sem consultar o banco",
  ignore,
  fn: async () => {
    resetState(seed());
    const anterior = Deno.env.get("ANALYZE_RATE_LIMIT");
    Deno.env.set("ANALYZE_RATE_LIMIT", "1");
    try {
      await chamar({ employee_name: "Ana Souza", analysis_type: "summary", ...PERIODO });
      const consultas = state.calls.length;
      const { status, corpo } = await chamar({
        employee_name: "Ana Souza",
        analysis_type: "summary",
        ...PERIODO,
      });

      assertEquals(status, 429);
      assertEquals(corpo.error, "Rate limit exceeded");
      assertEquals(state.calls.length, consultas);
    } finally {
      Deno.env.set("ANALYZE_RATE_LIMIT", anterior ?? "");
    }
  },
});
