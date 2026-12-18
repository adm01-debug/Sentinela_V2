// Teste de comportamento da edge predict-anomaly.
//
// Prova o efeito do handler offline: supabase-js e serve sao trocados por stubs
// via import map (auth e o real, apontando para o banco em memoria).
//
// Local:
//   DENO_TEST_IMPORT_MAP=predict-anomaly deno test --allow-env --allow-read=supabase/functions \
//     supabase/functions/predict-anomaly/behavior_test.ts \
//     --import-map=supabase/functions/predict-anomaly/test_stubs/import_map.json

import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { resetState, state, type Row } from "./test_stubs/db.ts";

const importMapInUse = (() => {
  try {
    return Deno.env.get("DENO_TEST_IMPORT_MAP") === "predict-anomaly";
  } catch {
    return false;
  }
})();
const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const ignore = !importMapInUse;

const handleRequest = edge.handleRequest;

// Janela fixa: o handler filtra por "agora - janela", entao o relogio tem
// que ser congelado para os registros do seed cairem dentro de 24h.
const AGORA = Date.parse("2026-12-10T20:00:00Z");
const relogioReal = Date.now;
Date.now = () => AGORA;

function registros(hora: number, quantidade: number, empresa = "company-1"): Row[] {
  const carimbo = `2026-12-10T${String(hora).padStart(2, "0")}:00:00Z`;
  return Array.from({ length: quantidade }, () => ({
    employee_name: "Ana Souza",
    company_id: empresa,
    recorded_at: carimbo,
    created_at: carimbo,
  }));
}

function seed(): Record<string, Row[]> {
  return {
    keystroke_logs: [
      ...registros(8, 1),
      ...registros(9, 1),
      ...registros(10, 1),
      ...registros(11, 60),
      // outra empresa com volume absurdo: nao pode influenciar a estatistica
      ...registros(11, 400, "company-2"),
    ],
  };
}

function req(body: unknown, comToken = true) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (comToken) headers.authorization = "Bearer token";
  return new Request("https://edge.test/predict-anomaly", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

type Resposta = {
  error?: string;
  predictions?: Array<{
    type: string;
    severity: string;
    probability: number;
    affectedEntities: string[];
  }>;
  metadata?: { analyzedRecords: number; timeRange: string; threshold: number; janelaHoras: number };
};

async function chamar(body: unknown): Promise<{ status: number; corpo: Resposta }> {
  const resposta = await handleRequest!(req(body));
  return { status: resposta.status, corpo: (await resposta.json()) as Resposta };
}

Deno.test({
  name: "hora com volume anormal vira previsao de atividade alta",
  ignore,
  fn: async () => {
    resetState(seed());
    const { status, corpo } = await chamar({ timeRange: "24h", threshold: 0.5 });

    assertEquals(status, 200);
    const alta = corpo.predictions?.find((p) => p.type === "unusual_high_activity");
    assertEquals(!!alta, true);
    assertEquals(alta!.severity, "high");
  },
});

Deno.test({
  name: "analise usa so os registros da empresa do chamador",
  ignore,
  fn: async () => {
    resetState(seed());
    const { corpo } = await chamar({ timeRange: "24h", threshold: 0.5 });

    // 63 registros da company-1; os 400 da company-2 nao entram
    assertEquals(corpo.metadata?.analyzedRecords, 63);
  },
});

Deno.test({
  name: "threshold fora de faixa volta ao padrao e aparece no metadata",
  ignore,
  fn: async () => {
    resetState(seed());
    const { corpo } = await chamar({ timeRange: "24h", threshold: 0 });

    assertEquals(corpo.metadata?.threshold, 0.7);
  },
});

Deno.test({
  name: "janela desconhecida cai em 24h e o metadata nao mente",
  ignore,
  fn: async () => {
    resetState(seed());
    const { corpo } = await chamar({ timeRange: "3 anos", threshold: 0.5 });

    assertEquals(corpo.metadata?.timeRange, "3 anos");
    assertEquals(corpo.metadata?.janelaHoras, 24);
  },
});

Deno.test({
  name: "erro do banco vira 500 com codigo estavel, nao painel vazio",
  ignore,
  fn: async () => {
    resetState(seed());
    state.queryError = "canceling statement due to statement timeout";
    const { status, corpo } = await chamar({ timeRange: "24h" });

    assertEquals(status, 500);
    assertEquals(corpo.error, "anomaly_query_failed");
    assertEquals(JSON.stringify(corpo).includes("timeout"), false);
  },
});

Deno.test({
  name: "corpo vazio usa os padroes em vez de estourar",
  ignore,
  fn: async () => {
    resetState(seed());
    const resposta = await handleRequest!(
      new Request("https://edge.test/predict-anomaly", {
        method: "POST",
        headers: { authorization: "Bearer token" },
      })
    );

    assertEquals(resposta.status, 200);
  },
});

Deno.test({
  name: "sem cabecalho de autorizacao recebe 401",
  ignore,
  fn: async () => {
    resetState(seed());
    const resposta = await handleRequest!(req({}, false));

    assertEquals(resposta.status, 401);
  },
});

Deno.test({
  name: "sem atividade nao inventa anomalia",
  ignore,
  fn: async () => {
    resetState({ keystroke_logs: [] });
    const { status, corpo } = await chamar({ timeRange: "24h", threshold: 0.1 });

    assertEquals(status, 200);
    assertEquals(corpo.predictions, []);
    assertEquals(corpo.metadata?.analyzedRecords, 0);
  },
});

Deno.test("relogio de teste devolvido", () => {
  Date.now = relogioReal;
  assertEquals(Date.now() >= AGORA, true);
});
