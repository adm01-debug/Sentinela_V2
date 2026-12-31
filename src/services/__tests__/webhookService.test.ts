import { describe, it, expect, vi, beforeEach } from "vitest";

const chamadas: string[] = [];
let respostaEdge: { data: unknown; error: unknown } = { data: null, error: null };

vi.mock("@/integrations/supabase/client", () => {
  const makeQuery = (tabela: string) => {
    const q = {
      select: () => q,
      insert: () => q,
      update: () => q,
      delete: () => q,
      order: () => q,
      limit: () => q,
      eq: () => q,
      maybeSingle: () => Promise.resolve({ data: null, error: null }),
      then: (resolve: (v: unknown) => unknown) =>
        Promise.resolve({ data: [], error: null }).then(resolve),
    };
    chamadas.push(`${tabela}:query`);
    return q;
  };
  return {
    supabase: {
      from: (tabela: string) => makeQuery(tabela),
      functions: {
        invoke: (nome: string, opcoes: { body: Record<string, unknown> }) => {
          chamadas.push(`${nome}:${JSON.stringify(opcoes.body)}`);
          return Promise.resolve(respostaEdge);
        },
      },
    },
  };
});

import { webhookService } from "@/services/webhookService";

describe("webhookService", () => {
  beforeEach(() => {
    chamadas.length = 0;
    respostaEdge = { data: null, error: null };
  });

  it("testWebhook envia event_type porque a edge recusa sem ele", async () => {
    await webhookService.testWebhook("wh-1", "violation.created");

    const envio = chamadas.find((c) => c.startsWith("send-webhook:"));
    expect(envio).toBeDefined();
    const corpo = JSON.parse((envio as string).split(":").slice(1).join(":"));
    expect(corpo.webhook_id).toBe("wh-1");
    expect(corpo.event_type).toBe("violation.created");
    // O campo `test` antigo nao existe no schema da edge.
    expect(corpo.test).toBeUndefined();
  });

  it("testWebhook devolve o resultado da entrega", async () => {
    respostaEdge = { data: { success: true, status: 200 }, error: null };

    const resultado = await webhookService.testWebhook("wh-1", "test");

    expect(resultado).toEqual({ success: true, status: 200 });
  });

  it("testWebhook troca a mensagem generica pelo motivo que a edge devolveu", async () => {
    respostaEdge = {
      data: null,
      error: Object.assign(new Error("Edge Function returned a non-2xx status code"), {
        context: { json: async () => ({ error: "Event not subscribed" }) },
      }),
    };

    await expect(webhookService.testWebhook("wh-1", "test")).rejects.toThrow(
      "Event not subscribed"
    );
  });

  it("testWebhook mantem a mensagem original quando a edge nao manda corpo", async () => {
    respostaEdge = {
      data: null,
      error: Object.assign(new Error("Failed to fetch"), {
        context: { json: async () => Promise.reject(new Error("sem corpo")) },
      }),
    };

    await expect(webhookService.testWebhook("wh-1", "test")).rejects.toThrow("Failed to fetch");
  });

  it("getWebhookLogs consulta a tabela webhook_logs do webhook pedido", async () => {
    await webhookService.getWebhookLogs("wh-9");

    expect(chamadas.some((c) => c.startsWith("webhook_logs:"))).toBe(true);
  });
});
