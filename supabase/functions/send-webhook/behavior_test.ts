// Teste de comportamento da edge send-webhook.
//
// Import map troca serve, supabase-js e zod por stubs; _shared/auth,
// _shared/rateLimiting e _shared/validation rodam de verdade.
//
// Local:
//   DENO_TEST_IMPORT_MAP=webhook deno test --allow-env \
//     --import-map=supabase/functions/send-webhook/test_stubs/import_map.json \
//     supabase/functions/send-webhook/behavior_test.ts

import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { resetState, state, type Row } from "./test_stubs/db.ts";

const importMapInUse = (() => {
  try {
    return Deno.env.get("DENO_TEST_IMPORT_MAP") === "webhook";
  } catch {
    return false;
  }
})();
const edge: { handleRequest?: (req: Request) => Promise<Response> } = importMapInUse
  ? await import("./index.ts")
  : {};
const handleRequest = edge.handleRequest;
const ignore = !importMapInUse;

const SERVICE_KEY = "service-role-de-teste";
const WEBHOOK_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const COMPANY_A = "11111111-1111-4111-8111-111111111111";
const COMPANY_B = "33333333-3333-4333-8333-333333333333";

if (importMapInUse) {
  Deno.env.set("SUPABASE_URL", "https://stub.supabase.co");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY);
}

type Chamada = { url: string; init: RequestInit };

function prepararTabelas(webhook: Row = {}) {
  resetState({
    webhooks: [
      {
        id: WEBHOOK_ID,
        name: "Slack",
        url: "https://hooks.slack.com/services/T00/B00/x",
        secret: "segredo",
        events: ["deal.won"],
        headers: { Authorization: "Bearer do-cliente" },
        is_active: true,
        retry_count: 3,
        timeout_seconds: 5,
        company_id: COMPANY_A,
        ...webhook,
      },
    ],
    webhook_logs: [],
    user_roles: [{ user_id: state.userId, role: "admin" }],
  });
  state.tokenValido = true;
}

function pedido(
  corpo: unknown,
  opcoes: { serviceRole?: boolean; headers?: Record<string, string> } = {}
) {
  return new Request("https://stub.supabase.co/functions/v1/send-webhook", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${opcoes.serviceRole ? SERVICE_KEY : "token-de-usuario"}`,
      ...(opcoes.headers ?? {}),
    },
    body: JSON.stringify(corpo),
  });
}

const corpoValido = {
  webhook_id: WEBHOOK_ID,
  event_type: "deal.won",
  payload: { deal_id: "42", valor: 1500 },
};

let chamadas: Chamada[] = [];
let respostaFetch: () => Promise<Response> = () =>
  Promise.resolve(new Response("ok", { status: 200 }));

// Instalado no carregamento do modulo: a validacao do token dentro de
// _shared/auth.ts ja faz fetch e nao pode sair para a rede.
globalThis.fetch = ((url: string, init: RequestInit) => {
  chamadas.push({ url: String(url), init });
  return respostaFetch();
}) as typeof fetch;

function instalarFetch() {
  chamadas = [];
}

function restaurarFetch() {
  // no-op: o stub fica ligado durante toda a bateria
}

Deno.test({
  name: "entrega assinada com evento, id de entrega e cabecalho da configuracao",
  ignore,
  fn: async () => {
    prepararTabelas();
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(resposta.status, 200);
      assertEquals(await resposta.json(), { success: true, status: 200 });

      assertEquals(chamadas.length, 1);
      const cabecalhos = chamadas[0].init.headers as Record<string, string>;
      assertEquals(cabecalhos["X-Webhook-Event"], "deal.won");
      assertEquals(cabecalhos["Authorization"], "Bearer do-cliente");
      assertEquals(/^[0-9a-f]{64}$/.test(cabecalhos["X-Webhook-Signature"]), true);
      assert(cabecalhos["X-Webhook-Delivery"].length > 10);
      assertEquals(chamadas[0].url, "https://hooks.slack.com/services/T00/B00/x");

      const log = state.tables.webhook_logs[0];
      assertEquals(log.status, "success");
      assertEquals(log.response_code, 200);
      assertEquals(log.attempt_number, 1);

      const webhook = state.tables.webhooks[0];
      assertEquals(webhook.last_status, "success");
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "url interna e recusada antes de qualquer requisicao (SSRF)",
  ignore,
  fn: async () => {
    prepararTabelas({ url: "http://169.254.169.254/latest/meta-data/iam/security-credentials/" });
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(resposta.status, 400);
      assertEquals(await resposta.json(), { error: "webhook_url_not_allowed" });
      assertEquals(chamadas.length, 0);
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "5xx do receptor pede nova tentativa",
  ignore,
  fn: async () => {
    prepararTabelas();
    respostaFetch = () => Promise.resolve(new Response("boom", { status: 503 }));
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(await resposta.json(), { success: false, retry: true, next_retry: 1 });
      assertEquals(state.tables.webhook_logs[0].status, "failed");
    } finally {
      restaurarFetch();
      respostaFetch = () => Promise.resolve(new Response("ok", { status: 200 }));
    }
  },
});

Deno.test({
  name: "400 do receptor nao pede nova tentativa",
  ignore,
  fn: async () => {
    prepararTabelas();
    respostaFetch = () => Promise.resolve(new Response("payload ruim", { status: 400 }));
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(await resposta.json(), { success: false, status: 400 });
    } finally {
      restaurarFetch();
      respostaFetch = () => Promise.resolve(new Response("ok", { status: 200 }));
    }
  },
});

Deno.test({
  name: "nova tentativa esgotada nao volta a pedir retry",
  ignore,
  fn: async () => {
    prepararTabelas();
    respostaFetch = () => Promise.resolve(new Response("boom", { status: 500 }));
    instalarFetch();
    try {
      const resposta = await handleRequest!(
        pedido({ ...corpoValido, retry_count: 3 }, { serviceRole: true })
      );
      assertEquals(await resposta.json(), { success: false, status: 500 });
    } finally {
      restaurarFetch();
      respostaFetch = () => Promise.resolve(new Response("ok", { status: 200 }));
    }
  },
});

Deno.test({
  name: "falha de rede responde 502 e registra erro",
  ignore,
  fn: async () => {
    prepararTabelas();
    respostaFetch = () => Promise.reject(new TypeError("connection refused"));
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(resposta.status, 502);
      assertEquals(await resposta.json(), { error: "fetch_failed" });
      assertEquals(state.tables.webhook_logs[0].status, "error");
    } finally {
      restaurarFetch();
      respostaFetch = () => Promise.resolve(new Response("ok", { status: 200 }));
    }
  },
});

Deno.test({
  name: "timeout responde 502 sem vazar mensagem interna",
  ignore,
  fn: async () => {
    prepararTabelas();
    respostaFetch = () => {
      const erro = new Error("The operation was aborted");
      erro.name = "AbortError";
      return Promise.reject(erro);
    };
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(await resposta.json(), { error: "timeout" });
    } finally {
      restaurarFetch();
      respostaFetch = () => Promise.resolve(new Response("ok", { status: 200 }));
    }
  },
});

Deno.test({
  name: "admin da empresa B nao dispara o webhook da A",
  ignore,
  fn: async () => {
    prepararTabelas();
    state.companyId = COMPANY_B;
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido));
      assertEquals(resposta.status, 404);
      assertEquals(await resposta.json(), { error: "Webhook not found" });
      assertEquals(chamadas.length, 0);
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "admin da propria empresa dispara",
  ignore,
  fn: async () => {
    prepararTabelas();
    state.companyId = COMPANY_A;
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido));
      assertEquals(resposta.status, 200);
      assertEquals(chamadas.length, 1);
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "funcionario sem papel admin recebe 403",
  ignore,
  fn: async () => {
    prepararTabelas();
    state.tables.user_roles = [];
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido));
      assertEquals(resposta.status, 403);
      assertEquals(chamadas.length, 0);
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "sem credencial recebe 401",
  ignore,
  fn: async () => {
    prepararTabelas();
    const resposta = await handleRequest!(
      new Request("https://stub.supabase.co/functions/v1/send-webhook", {
        method: "POST",
        body: JSON.stringify(corpoValido),
      })
    );
    assertEquals(resposta.status, 401);
  },
});

Deno.test({
  name: "token invalido recebe 401",
  ignore,
  fn: async () => {
    prepararTabelas();
    state.tokenValido = false;
    const resposta = await handleRequest!(pedido(corpoValido));
    assertEquals(resposta.status, 401, await resposta.clone().text());
  },
});

Deno.test({
  name: "webhook inativo nao dispara",
  ignore,
  fn: async () => {
    prepararTabelas({ is_active: false });
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(resposta.status, 400);
      assertEquals(await resposta.json(), { error: "Webhook is inactive" });
      assertEquals(chamadas.length, 0);
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "evento nao assinado nao dispara",
  ignore,
  fn: async () => {
    prepararTabelas();
    instalarFetch();
    try {
      const resposta = await handleRequest!(
        pedido({ ...corpoValido, event_type: "deal.created" }, { serviceRole: true })
      );
      assertEquals(resposta.status, 400);
      assertEquals(await resposta.json(), { error: "Event not subscribed" });
      assertEquals(chamadas.length, 0);
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "webhook inexistente responde 404",
  ignore,
  fn: async () => {
    prepararTabelas();
    state.erros = {};
    instalarFetch();
    try {
      const resposta = await handleRequest!(
        pedido(
          { ...corpoValido, webhook_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" },
          {
            serviceRole: true,
          }
        )
      );
      const copia = await resposta.clone().text();
      assertEquals(resposta.status, 404, copia);
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "falha ao buscar o webhook nao vira 404 enganoso",
  ignore,
  fn: async () => {
    prepararTabelas();
    state.erros.webhooks = "57014";
    const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
    assertEquals(resposta.status, 500);
    assertEquals(await resposta.json(), { error: "webhook_lookup_failed" });
  },
});

Deno.test({
  name: "falha ao gravar o log nao derruba a entrega",
  ignore,
  fn: async () => {
    prepararTabelas();
    state.erros.webhook_logs = "23503";
    instalarFetch();
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(resposta.status, 200);
      assertEquals(chamadas.length, 1);
    } finally {
      restaurarFetch();
    }
  },
});

Deno.test({
  name: "JSON invalido responde 400",
  ignore,
  fn: async () => {
    prepararTabelas();
    const resposta = await handleRequest!(
      new Request("https://stub.supabase.co/functions/v1/send-webhook", {
        method: "POST",
        headers: { Authorization: `Bearer ${SERVICE_KEY}` },
        body: "{nao e json",
      })
    );
    assertEquals(resposta.status, 400);
    assertEquals(await resposta.json(), { error: "Invalid JSON body" });
  },
});

Deno.test({
  name: "corpo invalido responde 422",
  ignore,
  fn: async () => {
    prepararTabelas();
    state.erros = {};
    const resposta = await handleRequest!(
      pedido({ webhook_id: "nao-e-uuid", event_type: "x", payload: {} }, { serviceRole: true })
    );
    assertEquals(resposta.status, 422, await resposta.clone().text());
  },
});

Deno.test({
  name: "event_type ausente responde 400 depois da validacao",
  ignore,
  fn: async () => {
    prepararTabelas();
    const resposta = await handleRequest!(
      pedido({ webhook_id: WEBHOOK_ID, payload: {} }, { serviceRole: true })
    );
    assertEquals(resposta.status, 400);
    assertEquals(await resposta.json(), { error: "event_type is required" });
  },
});

Deno.test({
  name: "sem credenciais do Supabase responde service_unavailable",
  ignore,
  fn: async () => {
    prepararTabelas();
    const url = Deno.env.get("SUPABASE_URL")!;
    Deno.env.delete("SUPABASE_URL");
    // o caminho rapido de _shared/auth casa a service key com o env, entao
    // chega no handler e cai na falta de SUPABASE_URL
    try {
      const resposta = await handleRequest!(pedido(corpoValido, { serviceRole: true }));
      assertEquals(resposta.status, 500);
      assertEquals(await resposta.json(), { error: "service_unavailable" });
    } finally {
      Deno.env.set("SUPABASE_URL", url);
    }
  },
});

Deno.test({
  name: "OPTIONS responde sem corpo",
  ignore,
  fn: async () => {
    const resposta = await handleRequest!(
      new Request("https://stub.supabase.co/functions/v1/send-webhook", { method: "OPTIONS" })
    );
    assertEquals(resposta.status, 200);
    assertEquals(resposta.headers.get("Access-Control-Allow-Origin"), "*");
  },
});
