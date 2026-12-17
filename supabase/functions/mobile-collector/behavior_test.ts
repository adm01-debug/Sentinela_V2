// Teste de comportamento da edge mobile-collector.
//
// Import map troca serve, supabase-js e zod por stubs; a cota e a validacao
// de `_shared/rateLimiting` e `_shared/validation` rodam de verdade.
//
// Local:
//   DENO_TEST_IMPORT_MAP=mobile deno test --allow-env \
//     --import-map=supabase/functions/mobile-collector/test_stubs/import_map.json \
//     supabase/functions/mobile-collector/behavior_test.ts

import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { seed, state, type Row } from "./test_stubs/db.ts";

const importMapInUse = (() => {
  try {
    return Deno.env.get("DENO_TEST_IMPORT_MAP") === "mobile";
  } catch {
    return false;
  }
})();
const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const handleRequest = edge.handleRequest;
const ignore = !importMapInUse;

if (importMapInUse) {
  Deno.env.set("SUPABASE_URL", "https://stub.supabase.co");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-de-teste");
}

const CHAVE = "chave-do-app-abc";

function tabelas(extra: Record<string, Row[]> = {}): Record<string, Row[]> {
  return {
    agent_keys: [
      {
        id: "agent-1",
        key_name: "Notebook Comercial",
        agent_key: CHAVE,
        device_name: "Galaxy A54",
        employee_name: "Ana Souza",
        company_id: "company-1",
        is_active: true,
        last_seen_at: null,
      },
    ],
    mobile_devices: [],
    mobile_activity_logs: [],
    ...extra,
  };
}

function req(body: unknown, chave: string | null = CHAVE) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (chave) headers["x-agent-key"] = chave;
  return new Request("https://edge.test/mobile-collector", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

type Resposta = {
  success?: boolean;
  error?: string;
  code?: string;
  device_id?: string;
  activities_recorded?: number;
};

async function chamar(body: unknown, chave: string | null = CHAVE) {
  const resposta = await handleRequest!(req(body, chave));
  return { status: resposta.status, corpo: JSON.parse(await resposta.text()) as Resposta };
}

Deno.test({
  name: "primeiro envio registra o aparelho e grava a localizacao",
  ignore,
  fn: async () => {
    seed(tabelas());
    const { status, corpo } = await chamar({
      location: { latitude: -23.5, longitude: -46.6, accuracy: 10 },
    });

    if (status !== 200) console.log("DEBUG", status, JSON.stringify(corpo));
    assertEquals(status, 200);
    assertEquals(corpo.success, true);
    assertEquals(corpo.activities_recorded, 1);
    assertEquals(state.tables.mobile_devices.length, 1);
    assertEquals(state.tables.mobile_devices[0].device_id, "company-1:Galaxy A54");
    assertEquals(state.tables.mobile_devices[0].employee_name, "Ana Souza");
  },
});

Deno.test({
  name: "atividade aponta para o id do aparelho, nao para o nome",
  ignore,
  fn: async () => {
    seed(tabelas());
    const { corpo } = await chamar({ location: { latitude: -23.5, longitude: -46.6 } });

    const aparelho = state.tables.mobile_devices[0];
    const atividade = state.tables.mobile_activity_logs[0];
    assertEquals(atividade.device_id, aparelho.id);
    assertEquals(atividade.device_id, corpo.device_id);
  },
});

Deno.test({
  name: "segundo envio reaproveita o mesmo aparelho, sem duplicar",
  ignore,
  fn: async () => {
    seed(tabelas());
    await chamar({ location: { latitude: -23.5, longitude: -46.6 } });
    await chamar({ location: { latitude: -23.6, longitude: -46.7 } });

    assertEquals(state.tables.mobile_devices.length, 1);
    assertEquals(state.tables.mobile_activity_logs.length, 2);
    assertEquals(state.tables.mobile_devices[0].last_location_lat, -23.6);
  },
});

Deno.test({
  name: "mesmo nome de aparelho em outra empresa nao se mistura",
  ignore,
  fn: async () => {
    seed(
      tabelas({
        agent_keys: [
          {
            id: "agent-1",
            key_name: "k1",
            agent_key: CHAVE,
            device_name: "Galaxy A54",
            employee_name: "Ana Souza",
            company_id: "company-1",
            is_active: true,
          },
          {
            id: "agent-2",
            key_name: "k2",
            agent_key: "chave-b",
            device_name: "Galaxy A54",
            employee_name: "Bruno Lima",
            company_id: "company-2",
            is_active: true,
          },
        ],
      }),
    );

    await chamar({ location: { latitude: 1, longitude: 2 } });
    await chamar({ location: { latitude: 3, longitude: 4 } }, "chave-b");

    assertEquals(state.tables.mobile_devices.length, 2);
    const ids = state.tables.mobile_devices.map((d) => d.device_id).sort();
    assertEquals(ids, ["company-1:Galaxy A54", "company-2:Galaxy A54"]);
  },
});

Deno.test({
  name: "aparelho de outro funcionario nao e sobrescrito",
  ignore,
  fn: async () => {
    seed(
      tabelas({
        mobile_devices: [
          {
            id: "33333333-3333-4333-8333-333333333333",
            device_id: "company-1:Galaxy A54",
            employee_name: "Outro Funcionario",
          },
        ],
      }),
    );

    const { status, corpo } = await chamar({ location: { latitude: 1, longitude: 2 } });
    assertEquals(status, 409);
    assertEquals(corpo.error?.includes("another employee"), true);
    assertEquals(state.tables.mobile_devices[0].employee_name, "Outro Funcionario");
  },
});

Deno.test({
  name: "chave ausente recebe 401 e chave invalida recebe 403",
  ignore,
  fn: async () => {
    seed(tabelas());
    const semChave = await chamar({ location: { latitude: 1, longitude: 2 } }, null);
    assertEquals(semChave.status, 401);
    assertEquals(semChave.corpo.code, "AUTH_REQUIRED");

    const errada = await chamar({ location: { latitude: 1, longitude: 2 } }, "outra-chave");
    assertEquals(errada.status, 403);
  },
});

Deno.test({
  name: "chave inativa e recusada",
  ignore,
  fn: async () => {
    const base = tabelas();
    base.agent_keys[0].is_active = false;
    seed(base);

    const { status } = await chamar({ location: { latitude: 1, longitude: 2 } });
    assertEquals(status, 403);
  },
});

Deno.test({
  name: "falha ao gravar a atividade nao vira sucesso silencioso",
  ignore,
  fn: async () => {
    seed(tabelas());
    state.erros.mobile_activity_logs = "22P02";

    const { status, corpo } = await chamar({ location: { latitude: 1, longitude: 2 } });
    assertEquals(status, 500);
    assertEquals(corpo.error, "activity_insert_failed");
    assertEquals(JSON.stringify(corpo).includes("uuid"), false);
  },
});

Deno.test({
  name: "falha ao buscar o aparelho responde 500 com codigo estavel",
  ignore,
  fn: async () => {
    seed(tabelas());
    state.erros.mobile_devices = "57014";

    const { status, corpo } = await chamar({ location: { latitude: 1, longitude: 2 } });
    assertEquals(status, 500);
    assertEquals(corpo.error, "device_lookup_failed");
  },
});

Deno.test({
  name: "localizacao fora da faixa e recusada na validacao",
  ignore,
  fn: async () => {
    seed(tabelas());
    const { status } = await chamar({ location: { latitude: 999, longitude: 0 } });
    assertEquals(status, 400);
  },
});

Deno.test({
  name: "envio sem localizacao nem apps responde sucesso sem gravar atividade",
  ignore,
  fn: async () => {
    seed(tabelas());
    const { status, corpo } = await chamar({ network: { type: "wifi" } });

    assertEquals(status, 200);
    assertEquals(corpo.activities_recorded, 0);
    assertEquals(state.tables.mobile_activity_logs.length, 0);
    assertEquals(state.tables.mobile_devices.length, 1);
  },
});

Deno.test({
  name: "apps do envio viram linhas de uso",
  ignore,
  fn: async () => {
    seed(tabelas());
    const { corpo } = await chamar({
      apps: [
        { package_name: "com.whatsapp", app_name: "WhatsApp", usage_time: 120 },
        { package_name: "com.excel", app_name: "Excel", usage_time: 60 },
      ],
    });

    assertEquals(corpo.activities_recorded, 2);
    assertEquals(state.tables.mobile_activity_logs.map((l) => l.activity_type), ["app_usage", "app_usage"]);
  },
});

Deno.test({
  name: "JSON invalido responde 400, nao 500",
  ignore,
  fn: async () => {
    seed(tabelas());
    const resposta = await handleRequest!(
      new Request("https://edge.test/mobile-collector", {
        method: "POST",
        headers: { "content-type": "application/json", "x-agent-key": CHAVE },
        body: "{quebrado",
      }),
    );
    assertEquals(resposta.status, 400);
  },
});

Deno.test("DEBUG validacao", () => {
  const { validateInput } = (globalThis as Record<string, unknown>).__validation as never;
  console.log("DEBUG VALIDATION", JSON.stringify(validateInput));
});
