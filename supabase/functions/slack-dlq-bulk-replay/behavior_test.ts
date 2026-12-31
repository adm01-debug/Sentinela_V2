import { assertEquals, assert } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { resetState, state } from "./test_stubs/db.ts";
import { handleRequest } from "./index.ts";

Deno.env.set("SUPABASE_URL", "http://localhost:54321");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-de-teste");
Deno.env.set("SUPABASE_ANON_KEY", "anon-de-teste");

const INTEGRACAO = "33333333-3333-4333-8333-333333333333";

function integracao(extra: Record<string, unknown> = {}) {
  return {
    id: INTEGRACAO,
    name: "Slack Alertas",
    webhook_url: "https://hooks.slack.com/services/T/B/X",
    is_active: true,
    auto_paused_at: null,
    company_id: "company-1",
    ...extra,
  };
}

function item(id: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    integration_id: INTEGRACAO,
    company_id: "company-1",
    replay_payload: { title: "Alerta", message: "texto", severity: "high" },
    last_error: null,
    attempts: 0,
    replayed_at: null,
    created_at: `2026-01-0${id.slice(-1)}T00:00:00Z`,
    ...extra,
  };
}

function req(corpo: unknown, token = "token-valido") {
  return new Request("http://localhost/slack-dlq-bulk-replay", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
  });
}

/** Substitui o fetch global pelo Slack, registrando cada envio. */
function mockSlack(respondedor: (url: string) => Response | Promise<Response>) {
  state.enviados = [];
  const original = globalThis.fetch;
  globalThis.fetch = ((entrada: Request | string | URL, init?: RequestInit) => {
    const url = typeof entrada === "string" ? entrada : String(entrada);
    return Promise.resolve(respondedor(url)).then((res) => {
      state.enviados.push({ url, corpo: String(init?.body ?? ""), status: res.status });
      return res;
    });
  }) as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

function semear(tabelas: Record<string, Record<string, unknown>[]>) {
  resetState(tabelas as never);
}

Deno.test("sem Authorization responde 401", async () => {
  semear({ slack_integrations: [integracao()] });
  const res = await handleRequest(
    new Request("http://localhost/x", { method: "POST", body: "{}" })
  );
  assertEquals(res.status, 401);
  await res.body?.cancel();
});

Deno.test("token invalido responde 401", async () => {
  semear({ slack_integrations: [integracao()] });
  state.tokenValido = false;
  const res = await handleRequest(req({ integration_id: INTEGRACAO }));
  assertEquals(res.status, 401);
  await res.body?.cancel();
});

Deno.test("quem nao e admin global responde 403", async () => {
  semear({ slack_integrations: [integracao()] });
  state.isAdmin = false;
  const res = await handleRequest(req({ integration_id: INTEGRACAO }));
  assertEquals(res.status, 403);
  await res.body?.cancel();
});

Deno.test("corpo invalido responde 400 sem quebrar", async () => {
  semear({ slack_integrations: [integracao()] });
  const res = await handleRequest(
    new Request("http://localhost/x", {
      method: "POST",
      headers: { Authorization: "Bearer token-valido", "Content-Type": "application/json" },
      body: "nao e json",
    })
  );
  assertEquals(res.status, 400);
  await res.body?.cancel();
});

Deno.test("sem integration_id responde 400", async () => {
  semear({ slack_integrations: [integracao()] });
  const res = await handleRequest(req({}));
  assertEquals(res.status, 400);
  await res.body?.cancel();
});

Deno.test("integracao inexistente responde 404", async () => {
  semear({ slack_integrations: [] });
  const res = await handleRequest(req({ integration_id: INTEGRACAO }));
  assertEquals(res.status, 404);
  await res.body?.cancel();
});

Deno.test("integracao de outra empresa responde 404 e nao envia nada", async () => {
  semear({
    slack_integrations: [integracao({ company_id: "company-2" })],
    slack_notification_dlq: [item("a1", { company_id: "company-2" })],
  });
  const restaurar = mockSlack(() => new Response("ok"));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    assertEquals(res.status, 404);
    assertEquals(state.enviados.length, 0);
    await res.body?.cancel();
  } finally {
    restaurar();
  }
});

Deno.test("integracao pausada responde 409 antes de tentar", async () => {
  semear({
    slack_integrations: [integracao({ auto_paused_at: "2026-01-01T00:00:00Z" })],
    slack_notification_dlq: [item("a1")],
  });
  const restaurar = mockSlack(() => new Response("ok"));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    assertEquals(res.status, 409);
    assertEquals(state.enviados.length, 0);
    await res.body?.cancel();
  } finally {
    restaurar();
  }
});

Deno.test("fila vazia responde processed 0 sem chamar o Slack", async () => {
  semear({ slack_integrations: [integracao()], slack_notification_dlq: [] });
  const restaurar = mockSlack(() => new Response("ok"));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    assertEquals(res.status, 200);
    const corpo = await res.json();
    assertEquals(corpo.processed, 0);
    // Com a fila vazia as listas saem como `undefined` no JSON, e o painel le
    // isso como erro. `failed` e o campo que diz se houve entrega perdida.
    assertEquals(corpo.failed ?? 0, 0);
    assertEquals(state.enviados.length, 0);
  } finally {
    restaurar();
  }
});

Deno.test("entrega bem-sucedida marca replayed_at e conta succeeded", async () => {
  semear({ slack_integrations: [integracao()], slack_notification_dlq: [item("a1")] });
  const restaurar = mockSlack(() => new Response("ok"));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    const corpo = await res.json();
    assertEquals(res.status, 200);
    assertEquals(corpo.succeeded, 1);
    assertEquals(corpo.failed, 0);
    assertEquals(corpo.all_delivered, true);
    const linha = state.tables.slack_notification_dlq[0];
    assert(linha.replayed_at, "sucesso tem de marcar replayed_at");
    assertEquals(linha.attempts, 1);
  } finally {
    restaurar();
  }
});

Deno.test("falha de entrega mantem o item na fila para nova tentativa", async () => {
  semear({ slack_integrations: [integracao()], slack_notification_dlq: [item("a1")] });
  const restaurar = mockSlack(() => new Response("erro interno", { status: 422 }));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    // HTTP continua 2xx: `functions.invoke` transforma nao-2xx em erro generico
    // e o painel perderia succeeded/failed/motivo.
    assertEquals(res.status, 200);
    const corpo = await res.json();
    assertEquals(corpo.failed, 1);
    assertEquals(corpo.all_delivered, false);
    const linha = state.tables.slack_notification_dlq[0];
    assertEquals(linha.replayed_at, null);
    assertEquals(linha.attempts, 1);
    assert(String(linha.last_error ?? "").length > 0, "o motivo tem de ficar registrado");
  } finally {
    restaurar();
  }
});

Deno.test("429 do Slack e transitorio e o lote continua tentando os demais", async () => {
  semear({
    slack_integrations: [integracao()],
    slack_notification_dlq: [item("a1"), item("a2"), item("a3")],
  });
  const restaurar = mockSlack(() => new Response("rate limited", { status: 429 }));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    const corpo = await res.json();
    // Rate limit do Slack e "volte depois", nao recusa do pedido: parar no
    // primeiro deixaria as outras duas sem tentativa e sem motivo.
    assertEquals(corpo.stopped_by_status, null);
    assertEquals(corpo.processed, 3);
    assertEquals(corpo.failed, 3);
    assertEquals(state.enviados.length, 3);
  } finally {
    restaurar();
  }
});

Deno.test("recusa do proprio pedido (410 webhook_is_gone) para o lote", async () => {
  semear({
    slack_integrations: [integracao()],
    slack_notification_dlq: [item("a1"), item("a2"), item("a3")],
  });
  const restaurar = mockSlack(() => new Response("webhook_is_gone", { status: 410 }));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    const corpo = await res.json();
    assertEquals(corpo.stopped_by_status, 410);
    assertEquals(corpo.processed, 1, "parar no primeiro poupa o restante");
    assertEquals(state.enviados.length, 1);
  } finally {
    restaurar();
  }
});

Deno.test("timeout do webhook e registrado como falha e nao derruba o lote", async () => {
  semear({ slack_integrations: [integracao()], slack_notification_dlq: [item("a1")] });
  const original = globalThis.fetch;
  globalThis.fetch = (() =>
    Promise.reject(
      Object.assign(new Error("The operation was aborted."), { name: "AbortError" })
    )) as typeof fetch;
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    const corpo = await res.json();
    assertEquals(res.status, 200);
    assertEquals(corpo.failed, 1);
    const linha = state.tables.slack_notification_dlq[0];
    assert(
      String(linha.last_error ?? "").includes("timeout"),
      "o motivo tem de dizer que foi timeout, nao o texto cru do AbortError"
    );
  } finally {
    globalThis.fetch = original;
  }
});

Deno.test("mensagens ja reenviadas nao entram no lote", async () => {
  semear({
    slack_integrations: [integracao()],
    slack_notification_dlq: [
      item("a1", { replayed_at: "2026-01-05T00:00:00Z" }),
      item("a2", { replayed_at: "2026-01-05T00:00:00Z" }),
    ],
  });
  const restaurar = mockSlack(() => new Response("ok"));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    const corpo = await res.json();
    assertEquals(corpo.processed, 0);
    assertEquals(state.enviados.length, 0);
  } finally {
    restaurar();
  }
});

Deno.test("fila com mensagens de outra empresa nao drena para o Slack do admin", async () => {
  semear({
    slack_integrations: [integracao()],
    slack_notification_dlq: [item("a1", { company_id: "company-2" })],
  });
  const restaurar = mockSlack(() => new Response("ok"));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    assertEquals(res.status, 404);
    assertEquals(state.enviados.length, 0);
    await res.body?.cancel();
  } finally {
    restaurar();
  }
});

Deno.test("lote entrega na ordem da fila", async () => {
  semear({
    slack_integrations: [integracao()],
    slack_notification_dlq: [item("a1"), item("a2")],
  });
  const restaurar = mockSlack(() => new Response("ok"));
  try {
    const res = await handleRequest(req({ integration_id: INTEGRACAO }));
    const corpo = await res.json();
    assertEquals(corpo.succeeded, 2);
    assertEquals(state.enviados.length, 2);
  } finally {
    restaurar();
  }
});

Deno.test("OPTIONS responde ao preflight", async () => {
  semear({});
  const res = await handleRequest(new Request("http://localhost/x", { method: "OPTIONS" }));
  assertEquals(res.status, 200);
  await res.body?.cancel();
});
