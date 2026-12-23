import { normalizarParticipantes, validarEvento } from "./collaborationEventRules.ts";

function eq<T>(actual: T, esperado: T, msg: string) {
  if (JSON.stringify(actual) !== JSON.stringify(esperado)) {
    throw new Error(`${msg}: esperado ${JSON.stringify(esperado)}, veio ${JSON.stringify(actual)}`);
  }
}

const PROIBIDOS = ["body", "text", "message", "content"];

Deno.test("grafias da mesma pessoa caem no mesmo no", () => {
  // Sem normalizar, "Ana Souza" e "ana souza " viram duas pessoas e a rede
  // mostra dois isolados no lugar de um conectado.
  eq(
    normalizarParticipantes(["Ana Souza", "ana souza ", "ANA  SOUZA"]),
    ["ana souza"],
    "tres grafias, uma pessoa"
  );
});

Deno.test("normalizacao preserva todos os participantes distintos", () => {
  eq(normalizarParticipantes(["ana", "bruno", "ana"]), ["ana", "bruno"], "dedupe e ordena");
});

Deno.test("participante vazio ou so espaco desaparece", () => {
  eq(normalizarParticipantes(["", "   "]), [], "nada util");
  eq(normalizarParticipantes([" ", "ana"]), ["ana"], "so a pessoa real");
});

Deno.test("recusa texto de conversa no topo do payload", () => {
  eq(validarEvento({ text: "oi, tudo bem?" }, PROIBIDOS), "text", "text");
  eq(validarEvento({ body: "segredo" }, PROIBIDOS), "body", "body");
});

Deno.test("recusa texto de conversa aninhado no evento", () => {
  const corpo = { events: [{ provider: "slack", metadata: { content: "conversa" } }] };
  eq(validarEvento(corpo, PROIBIDOS), "events.0.metadata.content", "caminho");
});

Deno.test("campo proibido vazio nao bloqueia o evento", () => {
  // Muitos webhooks mandam `text: ""` sempre. Recusar isso quebraria a
  // integracao sem nenhum ganho de privacidade.
  eq(validarEvento({ body: "" }, PROIBIDOS), null, "vazio passa");
  eq(validarEvento({ body: "   " }, PROIBIDOS), null, "espaco passa");
});

Deno.test("payload sem campo proibido passa", () => {
  const limpo = {
    events: [
      {
        provider: "slack",
        participants: ["ana", "bruno"],
        occurred_at: "2026-12-23T10:00:00Z",
        duration_min: 30,
      },
    ],
  };
  eq(validarEvento(limpo, PROIBIDOS), null, "limpo");
});

Deno.test("payload nao-objeto nao quebra a verificacao", () => {
  eq(validarEvento(null, PROIBIDOS), null, "null");
  eq(validarEvento("texto", PROIBIDOS), null, "string");
});
