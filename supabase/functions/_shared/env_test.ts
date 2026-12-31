import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { acaoDeEntrega, credencialAusente, lerCredencial, temCredencial } from "./env.ts";

const comEnv = (pares: Record<string, string | null>, corpo: () => void) => {
  const antes: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(pares)) {
    antes[k] = Deno.env.get(k);
    if (v === null) Deno.env.delete(k);
    else Deno.env.set(k, v);
  }
  try {
    corpo();
  } finally {
    for (const [k, v] of Object.entries(antes)) {
      if (v === undefined) Deno.env.delete(k);
      else Deno.env.set(k, v);
    }
  }
};

Deno.test("credencial presente nao gera erro", () => {
  comEnv({ RESEND_API_KEY: "qualquer-coisa" }, () => {
    assertEquals(credencialAusente("RESEND_API_KEY"), null);
    assertEquals(temCredencial("RESEND_API_KEY"), true);
  });
});

// `?? ""` deixava passar a variavel definida como espaco em branco, e o Bearer
// ia vazio para o provedor.
Deno.test("credencial em branco conta como ausente", () => {
  comEnv({ RESEND_API_KEY: "   " }, () => {
    assertEquals(temCredencial("RESEND_API_KEY"), false);
    assertEquals(credencialAusente("RESEND_API_KEY")?.code, "resend_not_configured");
  });
});

Deno.test("o erro diz o canal e o secret, e NUNCA o valor", () => {
  comEnv({ LOVABLE_API_KEY: null }, () => {
    const r = credencialAusente("LOVABLE_API_KEY")!;
    assertEquals(r.error, "OCR de captura de tela nao esta configurado no servidor");
    assertEquals(r.code, "ocr_not_configured");
    assertEquals(r.hint.includes("LOVABLE_API_KEY"), true);
  });
  // Mesmo com valor definido, o valor nunca aparece no corpo do erro: so ha
  // corpo de erro quando a variavel esta ausente.
  comEnv({ LOVABLE_API_KEY: "sk-segredo-real" }, () => {
    assertEquals(credencialAusente("LOVABLE_API_KEY"), null);
  });
});

Deno.test("par VAPID: falta um e o canal todo e reportado", () => {
  comEnv({ VAPID_PUBLIC_KEY: "pub", VAPID_PRIVATE_KEY: null }, () => {
    const r = credencialAusente("VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY")!;
    assertEquals(r.code, "web_push_not_configured");
    assertEquals(r.hint.includes("VAPID_PRIVATE_KEY"), true);
    // So o que falta entra no hint: o que ja esta configurado nao e pedido.
    assertEquals(r.hint.includes("VAPID_PUBLIC_KEY"), false);
  });
});

Deno.test("variavel fora do catalogo ainda falha explicito", () => {
  comEnv({ SEGREDO_NOVO: null }, () => {
    const r = credencialAusente("SEGREDO_NOVO")!;
    assertEquals(r.code, "credential_not_configured");
    assertEquals(r.error, "este canal nao esta configurado no servidor");
  });
});

Deno.test("lerCredencial tira espaco e devolve vazio quando ausente", () => {
  comEnv({ X_TESTE: "  valor  " }, () => assertEquals(lerCredencial("X_TESTE"), "valor"));
  comEnv({ X_TESTE: null }, () => assertEquals(lerCredencial("X_TESTE"), ""));
});

// A trilha de auditoria afirmava `..._sent` com delivered = 0.
Deno.test("acaoDeEntrega so diz 'sent' quando algo foi entregue", () => {
  assertEquals(
    acaoDeEntrega("dispute_decision_notification", 2),
    "dispute_decision_notification_sent"
  );
  assertEquals(
    acaoDeEntrega("dispute_decision_notification", 0),
    "dispute_decision_notification_not_sent"
  );
});
