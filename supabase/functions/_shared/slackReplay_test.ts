import { assertEquals, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  TETO_HEADER,
  camposDoItem,
  corDaSeveridade,
  cortar,
  deveAbortarLote,
  emojiDaSeveridade,
  erroDeRespostaHttp,
  erroResumido,
  escaparMrkdwn,
  patchAposTentativa,
  payloadDoReplay,
  podeReenviar,
  proximaTentativa,
  statusTransitorio,
  textoHeader,
  urlSegura,
} from "./slackReplay.ts";

Deno.test("escaparMrkdwn neutraliza mencao em massa", () => {
  assertEquals(escaparMrkdwn("<!channel> vazou"), "&lt;!channel&gt; vazou");
  assertEquals(escaparMrkdwn("<!here>"), "&lt;!here&gt;");
});

Deno.test("escaparMrkdwn neutraliza link forjado", () => {
  assertEquals(
    escaparMrkdwn("<https://evil.example|Clique aqui>"),
    "&lt;https://evil.example|Clique aqui&gt;"
  );
});

Deno.test("escaparMrkdwn escapa o & antes dos demais", () => {
  assertEquals(escaparMrkdwn("a & <b>"), "a &amp; &lt;b&gt;");
  assertEquals(escaparMrkdwn("&lt;"), "&amp;lt;");
});

Deno.test("escaparMrkdwn tolera nulo e undefined", () => {
  assertEquals(escaparMrkdwn(null), "");
  assertEquals(escaparMrkdwn(undefined), "");
  assertEquals(escaparMrkdwn(42), "42");
});

Deno.test("cortar respeita o limite", () => {
  assertEquals(cortar("abc", 10), "abc");
  assertEquals(cortar("abcdef", 5), "abcd\u2026");
  assertEquals(cortar("abcdef", 6), "abcdef");
});

Deno.test("textoHeader corta no limite do Slack", () => {
  const longo = "x".repeat(TETO_HEADER + 50);
  assertEquals(textoHeader(longo).length, TETO_HEADER);
  assert(textoHeader("ok").startsWith("ok"));
});

Deno.test("textoHeader aplica o prefixo e nunca fica vazio", () => {
  assertEquals(textoHeader("Titulo", ":fire: "), ":fire: Titulo");
  assertEquals(textoHeader(""), "Notifica\u00e7\u00e3o");
  assertEquals(textoHeader(null), "Notifica\u00e7\u00e3o");
});

Deno.test("urlSegura aceita apenas http e https", () => {
  assertEquals(urlSegura("https://app.example/x"), "https://app.example/x");
  assertEquals(urlSegura("http://app.example"), "http://app.example");
  assertEquals(urlSegura("javascript:alert(1)"), null);
  assertEquals(urlSegura("data:text/html,x"), null);
  assertEquals(urlSegura("//evil.example"), null);
  assertEquals(urlSegura(""), null);
  assertEquals(urlSegura(null), null);
  assertEquals(urlSegura(123), null);
});

Deno.test("urlSegura descarta o que nao e URL valida", () => {
  assertEquals(urlSegura("https://"), null);
  assertEquals(urlSegura("http://exa mple.com"), null);
});

Deno.test("emojiDaSeveridade cobre as tres severidades e o padrao", () => {
  assertEquals(emojiDaSeveridade("warning"), ":warning:");
  assertEquals(emojiDaSeveridade("critical"), ":rotating_light:");
  assertEquals(emojiDaSeveridade("breached"), ":fire:");
  assertEquals(emojiDaSeveridade("outra"), ":bell:");
  assertEquals(emojiDaSeveridade(null), ":bell:");
  assertEquals(emojiDaSeveridade(undefined), ":bell:");
});

Deno.test("corDaSeveridade cobre as tres severidades e o padrao", () => {
  assertEquals(corDaSeveridade("critical"), "#F31260");
  assertEquals(corDaSeveridade("xyz"), "#0EA5E9");
});

Deno.test("camposDoItem descarta nulo, objeto e vazio", () => {
  const r = camposDoItem({ a: "1", b: null, c: { x: 1 }, d: "", e: "  " });
  assertEquals(r.length, 1);
  assertEquals(r[0].texto, "*a:*\n1");
});

Deno.test("camposDoItem aceita numero e booleano como texto", () => {
  const r = camposDoItem({ n: 7, b: false });
  assertEquals(
    r.map((c) => c.texto),
    ["*n:*\n7", "*b:*\nfalse"]
  );
});

Deno.test("camposDoItem limita a 10 campos", () => {
  const campos: Record<string, string> = {};
  for (let i = 0; i < 25; i++) campos[`c${i}`] = String(i);
  assertEquals(camposDoItem(campos).length, 10);
});

Deno.test("camposDoItem recusa array (virava chave 0,1,2)", () => {
  assertEquals(camposDoItem(["a", "b"]), []);
  assertEquals(camposDoItem(null), []);
  assertEquals(camposDoItem("texto"), []);
});

Deno.test("camposDoItem escapa chave e valor", () => {
  const r = camposDoItem({ "<b>": "<!channel>" });
  assertEquals(r[0].texto, "*&lt;b&gt;:*\n&lt;!channel&gt;");
});

Deno.test("payloadDoReplay escapa titulo, mensagem e campos", () => {
  const p = payloadDoReplay(
    {
      severity: "critical",
      title: "<!channel> Alerta",
      message: "Veja <https://evil|x>",
      fields: { host: "<script>" },
    },
    { rotulo: "[REPLAY]", origem: "replay manual", agora: "2026-01-01T00:00:00.000Z" }
  );
  // `text` de topo e notificacao literal: o Slack nao o interpreta como mrkdwn,
  // entao la o titulo vai cru. Dentro dos blocks, tudo que o Slack renderiza
  // como mrkdwn precisa estar escapado.
  const blocos = JSON.stringify(
    (p.attachments as Array<{ blocks: Array<Record<string, unknown>> }>)[0].blocks
  );
  assert(!blocos.includes("<https://evil"), "link forjado vazou");
  assert(!blocos.includes("<script>"), "tag virou markup do Slack");
  // `fields` e `section` sao mrkdwn: a tag do campo precisa sair escapada.
  assert(blocos.includes("&lt;script&gt;"), "campo nao foi escapado");
  // O `header` e `plain_text`: o Slack mostra o texto literal, sem interpretar
  // `<!channel>`. Nenhum bloco mrkdwn pode ter a mencao crua.
  const mrkdwn = JSON.stringify(
    (p.attachments as Array<{ blocks: Array<Record<string, unknown>> }>)[0].blocks.filter(
      (b) => b.type !== "header"
    )
  );
  assertEquals(mrkdwn.includes("<!channel>"), false);
});

Deno.test("payloadDoReplay usa plain_text no header cortado", () => {
  const p = payloadDoReplay(
    { severity: "warning", title: "T".repeat(400), message: "m" },
    { rotulo: "[REPLAY]", origem: "replay manual", agora: "2026-01-01T00:00:00.000Z" }
  );
  const blocks = (p.attachments as Array<{ blocks: Array<Record<string, unknown>> }>)[0].blocks;
  const header = blocks[0] as { type: string; text: { type: string; text: string } };
  assertEquals(header.type, "header");
  assertEquals(header.text.type, "plain_text");
  assertEquals(header.text.text.length, TETO_HEADER);
});

Deno.test("payloadDoReplay omite o botao quando a url nao e http(s)", () => {
  for (const url of ["javascript:alert(1)", "data:text/html,x", "", null]) {
    const p = payloadDoReplay(
      { severity: "warning", title: "t", message: "m", url },
      { rotulo: "[REPLAY]", origem: "replay manual", agora: "2026-01-01T00:00:00.000Z" }
    );
    const blocks = (p.attachments as Array<{ blocks: Array<Record<string, unknown>> }>)[0].blocks;
    assertEquals(
      blocks.some((b) => b.type === "actions"),
      false
    );
  }
});

Deno.test("payloadDoReplay inclui o botao com url segura", () => {
  const p = payloadDoReplay(
    { severity: "warning", title: "t", message: "m", url: "https://app.example/x" },
    { rotulo: "[REPLAY]", origem: "replay manual", agora: "2026-01-01T00:00:00.000Z" }
  );
  assert(JSON.stringify(p).includes("https://app.example/x"));
});

Deno.test("payloadDoReplay nao deixa o rodape com interrogação perdida", () => {
  const p = payloadDoReplay(
    { severity: "warning", title: "t", message: "m" },
    { rotulo: "[REPLAY]", origem: "replay manual", agora: "2026-01-01T00:00:00.000Z" }
  );
  const s = JSON.stringify(p);
  assert(s.includes("SecureWatch \u2014 replay manual \u2014 "), "rodape nao foi montado");
  assert(!s.includes("SecureWatch ?"), "rodape ainda tem mojibake");
});

Deno.test("payloadDoReplay usa texto de reserva quando nao ha mensagem", () => {
  const p = payloadDoReplay(
    { severity: "warning", title: "t", message: null },
    { rotulo: "[REPLAY]", origem: "replay manual", agora: "2026-01-01T00:00:00.000Z" }
  );
  assert(JSON.stringify(p).includes("sem descri"));
});

Deno.test("payloadDoReplay aplica o rotulo no texto de notificacao", () => {
  const p = payloadDoReplay(
    { severity: "warning", title: "Alerta", message: "m" },
    { rotulo: "[REPLAY-BULK]", origem: "replay em lote", agora: "2026-01-01T00:00:00.000Z" }
  );
  assertEquals((p.text as string).includes("[REPLAY-BULK]"), true);
  assertEquals((p.color as unknown) ?? null, null);
});

Deno.test("payloadDoReplay usa a cor da severidade", () => {
  const p = payloadDoReplay(
    { severity: "breached", title: "t", message: "m" },
    { rotulo: "[REPLAY]", origem: "replay manual", agora: "x" }
  );
  const att = (p.attachments as Array<{ color: string }>)[0];
  assertEquals(att.color, "#7828C8");
});

Deno.test("deveAbortarLote para nos status que nao adianta repetir", () => {
  for (const s of [400, 403, 404, 410]) assertEquals(deveAbortarLote(s), true);
  for (const s of [200, 429, 500, 503, null, undefined]) assertEquals(deveAbortarLote(s), false);
});

Deno.test("statusTransitorio reconhece 429 e 5xx", () => {
  assertEquals(statusTransitorio(429), true);
  assertEquals(statusTransitorio(500), true);
  assertEquals(statusTransitorio(503), true);
  assertEquals(statusTransitorio(400), false);
  assertEquals(statusTransitorio(404), false);
  assertEquals(statusTransitorio(null), true);
});

Deno.test("proximaTentativa trata nulo, texto e negativo", () => {
  assertEquals(proximaTentativa(0), 1);
  assertEquals(proximaTentativa(3), 4);
  assertEquals(proximaTentativa(null), 1);
  assertEquals(proximaTentativa(undefined), 1);
  assertEquals(proximaTentativa("7"), 8);
  assertEquals(proximaTentativa("lixo"), 1);
  assertEquals(proximaTentativa(-5), 1);
});

Deno.test('proximaTentativa nao concatena texto ("3" + 1 = 31)', () => {
  assertEquals(proximaTentativa("3"), 4);
});

Deno.test("patchAposTentativa bem-sucedida encerra o item", () => {
  const p = patchAposTentativa(true, 200, null, "u1", "2026-01-01T00:00:00.000Z", "erro antigo");
  assertEquals(p.replayed_at, "2026-01-01T00:00:00.000Z");
  assertEquals(p.replay_success, true);
  assertEquals(p.replayed_by, "u1");
  assertEquals(p.last_error, "erro antigo");
});

Deno.test("patchAposTentativa de falha mantem o item na fila", () => {
  const p = patchAposTentativa(
    false,
    500,
    "HTTP 500",
    "u1",
    "2026-01-01T00:00:00.000Z",
    "erro antigo"
  );
  assertEquals(p.replayed_at, null);
  assertEquals(p.replay_success, false);
  assertEquals(p.last_error, "HTTP 500");
  assertEquals(p.last_status, 500);
});

Deno.test("patchAposTentativa sem corpo de erro grava algo legivel", () => {
  const p = patchAposTentativa(false, null, null, "u1", "2026-01-01T00:00:00.000Z");
  assertEquals(p.last_error, "unknown_error");
});

Deno.test("podeReenviar libera item nunca tentado", () => {
  assertEquals(podeReenviar({ replayed_at: null, replay_success: null }), true);
  assertEquals(podeReenviar({}), true);
});

Deno.test("podeReenviar bloqueia so o que ja saiu com sucesso", () => {
  assertEquals(podeReenviar({ replayed_at: "2026-01-01", replay_success: true }), false);
});

Deno.test("podeReenviar reabre o item que falhou mas foi marcado como concluido", () => {
  assertEquals(podeReenviar({ replayed_at: "2026-01-01", replay_success: false }), true);
  assertEquals(podeReenviar({ replayed_at: "2026-01-01", replay_success: null }), true);
});

Deno.test("erroResumido pega so a primeira linha", () => {
  assertEquals(erroResumido(new Error("falhou\n  at x.ts:1:1")), "falhou");
  assertEquals(erroResumido(""), "unknown_error");
  assertEquals(erroResumido(null), "unknown_error");
  assertEquals(erroResumido(new Error("x".repeat(500))).length, 200);
});

Deno.test("erroDeRespostaHttp compacta espacos e corta", () => {
  assertEquals(erroDeRespostaHttp(400, "invalid_payload\n\n "), "HTTP 400 invalid_payload");
  assertEquals(erroDeRespostaHttp(503, ""), "HTTP 503");
  assertEquals(erroDeRespostaHttp(500, null), "HTTP 500");
  assertEquals(erroDeRespostaHttp(500, "x".repeat(500)).length, 200);
});
