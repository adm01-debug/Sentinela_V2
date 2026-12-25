import { afterEach, describe, expect, it } from "vitest";
import * as Sentry from "@sentry/react";

import { opcoesDePrivacidade } from "@/lib/sentryPrivacidade";

describe("Sentry: envio real pelo SDK instalado", () => {
  afterEach(async () => {
    await Sentry.close();
  });

  it("o que chega ao transporte não leva dado de pessoa nem gravação de tela", async () => {
    const enviados: string[] = [];
    window.history.pushState({}, "", "/employees/42?q=maria");
    Sentry.init({
      dsn: "https://public@o0.ingest.sentry.io/1",
      integrations: [Sentry.browserTracingIntegration()],
      tracesSampleRate: 1.0,
      environment: "test",
      ...opcoesDePrivacidade(),
      transport: () => ({
        send: async (envelope) => {
          enviados.push(JSON.stringify(envelope));
          return {};
        },
        flush: async () => true,
      }),
    });
    Sentry.setUser({ id: "u1", email: "ana@cliente.com.br" });
    console.warn("cadastro de Maria Silva");
    await fetch("data:text/plain,ok?nome=maria").catch(() => undefined);
    Sentry.startSpan({ name: "GET /rest/v1/t?nome=maria", op: "http.client" }, () => undefined);
    Sentry.captureException(new Error("falha de ana@cliente.com.br cpf 123.456.789-09"), {
      extra: { url: window.location.href, token: "segredo-do-convite" },
    });
    Sentry.getActiveSpan()?.end();
    await Sentry.flush(2000);

    const tudo = enviados.join("\n");
    expect(tudo).toContain("falha de [email] cpf [cpf]");
    expect(tudo).toContain('"type":"span"');
    for (const proibido of [
      "ana@cliente.com.br",
      "123.456.789-09",
      "maria",
      "Maria",
      "segredo-do-convite",
      "replay_event",
      "user.email",
    ]) {
      expect(tudo).not.toContain(proibido);
    }
  });
});
