import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  avaliarFalha,
  deveUsarFallback,
  emailsValidos,
  escaparHtml,
  escaparSlack,
  esperaDeNovaTentativa,
  integracaoCasa,
  podeReativarPausada,
  rankDe,
  severidadeValida,
} from "./slackRules.ts";

Deno.test("escaparHtml neutraliza markup de nome do banco", () => {
  // Este e o vetor real: escalate-dispute-sla manda `Colaborador: employee_name`.
  assertEquals(
    escaparHtml('<img src=x onerror="alert(1)">'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"
  );
});

Deno.test("escaparHtml escapa os cinco caracteres perigosos", () => {
  assertEquals(escaparHtml("a & b < c > d \" e ' f"), "a &amp; b &lt; c &gt; d &quot; e &#39; f");
});

Deno.test("escaparHtml tolera nulo e numero", () => {
  assertEquals(escaparHtml(null), "");
  assertEquals(escaparHtml(42), "42");
  assertEquals(escaparHtml(undefined), "");
});

Deno.test("escaparSlack impede mencao de canal", () => {
  // `<` cru vira mencao e notifica a empresa inteira.
  assertEquals(escaparSlack("<!channel>"), "&lt;!channel&gt;");
  assertEquals(escaparSlack("a & b"), "a &amp; b");
});

Deno.test("severidadeValida aceita as tres faixas", () => {
  assertEquals(severidadeValida("warning"), true);
  assertEquals(severidadeValida("critical"), true);
  assertEquals(severidadeValida("breached"), true);
  assertEquals(severidadeValida("info"), false);
  assertEquals(severidadeValida(null), false);
});

Deno.test("rankDe trata valor desconhecido como zero", () => {
  assertEquals(rankDe("warning"), 1);
  assertEquals(rankDe("BREACHED"), 3);
  assertEquals(rankDe("x"), 0);
  assertEquals(rankDe(undefined), 0);
});

Deno.test("integracaoCasa aceita evento com caixa diferente", () => {
  // Integracao cadastrada pelo painel como `Violation.Created` nunca casava.
  assertEquals(
    integracaoCasa(
      { event_types: ["Violation.Created"], min_severity: "warning" },
      "violation.created",
      "critical"
    ),
    true
  );
});

Deno.test("integracaoCasa tolera espaco no cadastro", () => {
  assertEquals(
    integracaoCasa(
      { event_types: [" violation.created "], min_severity: "warning" },
      "violation.created",
      "warning"
    ),
    true
  );
});

Deno.test("integracaoCasa recusa evento fora da lista", () => {
  assertEquals(
    integracaoCasa(
      { event_types: ["weekly_digest"], min_severity: "warning" },
      "violation.created",
      "critical"
    ),
    false
  );
});

Deno.test("integracaoCasa filtra por min_severity", () => {
  const i = { event_types: ["x"], min_severity: "critical" };
  assertEquals(integracaoCasa(i, "x", "warning"), false);
  assertEquals(integracaoCasa(i, "x", "critical"), true);
  assertEquals(integracaoCasa(i, "x", "breached"), true);
});

Deno.test("integracaoCasa sem min_severity aceita tudo acima de warning", () => {
  assertEquals(integracaoCasa({ event_types: ["x"], min_severity: null }, "x", "warning"), true);
  assertEquals(integracaoCasa({ event_types: ["x"] }, "x", "breached"), true);
});

Deno.test("integracaoCasa recusa severidade inexistente", () => {
  assertEquals(
    integracaoCasa({ event_types: ["x"], min_severity: "warning" }, "x", "catastrofe"),
    false
  );
});

Deno.test("integracaoCasa tolera event_types nulo", () => {
  assertEquals(
    integracaoCasa({ event_types: null, min_severity: "warning" }, "x", "critical"),
    false
  );
});

Deno.test("avaliarFalha pausa na hora em falha permanente", () => {
  const r = avaliarFalha({ falhaPermanente: true, falhasAnteriores: 0, limite: 5 });
  assertEquals(r.devePausar, true);
  assertEquals(r.totalFalhas, 1);
});

Deno.test("avaliarFalha conta falhas transitorias ate o limite", () => {
  assertEquals(
    avaliarFalha({ falhaPermanente: false, falhasAnteriores: 0, limite: 5 }).devePausar,
    false
  );
  assertEquals(
    avaliarFalha({ falhaPermanente: false, falhasAnteriores: 3, limite: 5 }).devePausar,
    false
  );
  const r = avaliarFalha({ falhaPermanente: false, falhasAnteriores: 4, limite: 5 });
  assertEquals(r.devePausar, true);
  assertEquals(r.totalFalhas, 5);
});

Deno.test("avaliarFalha usa 5 quando o limite e invalido", () => {
  assertEquals(
    avaliarFalha({ falhaPermanente: false, falhasAnteriores: 3, limite: 0 }).devePausar,
    false
  );
  assertEquals(
    avaliarFalha({ falhaPermanente: false, falhasAnteriores: 4, limite: null }).devePausar,
    true
  );
  assertEquals(
    avaliarFalha({ falhaPermanente: false, falhasAnteriores: 4, limite: -2 }).devePausar,
    true
  );
});

Deno.test("avaliarFalha trata failure_count nulo como zero", () => {
  assertEquals(
    avaliarFalha({ falhaPermanente: false, falhasAnteriores: null, limite: 5 }).totalFalhas,
    1
  );
  assertEquals(
    avaliarFalha({ falhaPermanente: false, falhasAnteriores: NaN, limite: 5 }).totalFalhas,
    1
  );
});

Deno.test("podeReativarPausada exige sucesso depois da pausa", () => {
  const agora = new Date("2026-12-17T12:00:00.000Z");
  assertEquals(
    podeReativarPausada({
      autoPausadaEm: "2026-12-16T00:00:00.000Z",
      ultimoSucessoEm: "2026-12-16T06:00:00.000Z",
      agora,
    }),
    true
  );
  assertEquals(
    podeReativarPausada({
      autoPausadaEm: "2026-12-16T00:00:00.000Z",
      ultimoSucessoEm: "2026-12-15T06:00:00.000Z",
      agora,
    }),
    false
  );
});

Deno.test("podeReativarPausada espera o periodo minimo", () => {
  const agora = new Date("2026-12-17T12:00:00.000Z");
  assertEquals(
    podeReativarPausada({
      autoPausadaEm: "2026-12-17T06:00:00.000Z",
      ultimoSucessoEm: "2026-12-17T09:00:00.000Z",
      agora,
    }),
    false
  );
});

Deno.test("podeReativarPausada ignora integracao nunca pausada", () => {
  assertEquals(
    podeReativarPausada({ autoPausadaEm: null, ultimoSucessoEm: null, agora: new Date() }),
    false
  );
});

Deno.test("podeReativarPausada recusa data invalida", () => {
  assertEquals(
    podeReativarPausada({
      autoPausadaEm: "lixo",
      ultimoSucessoEm: "2026-12-16T00:00:00.000Z",
      agora: new Date(),
    }),
    false
  );
});

Deno.test("deveUsarFallback quando todos os alvos falharam", () => {
  assertEquals(deveUsarFallback({ alvosAtivos: 2, entregues: 0, severidade: "warning" }), true);
  assertEquals(deveUsarFallback({ alvosAtivos: 2, entregues: 1, severidade: "critical" }), false);
});

Deno.test("deveUsarFallback sem alvo so em critico", () => {
  assertEquals(deveUsarFallback({ alvosAtivos: 0, entregues: 0, severidade: "critical" }), true);
  assertEquals(deveUsarFallback({ alvosAtivos: 0, entregues: 0, severidade: "breached" }), true);
  assertEquals(deveUsarFallback({ alvosAtivos: 0, entregues: 0, severidade: "warning" }), false);
});

Deno.test("esperaDeNovaTentativa respeita Retry-After", () => {
  assertEquals(esperaDeNovaTentativa({ tentativa: 1, retryAfterSegundos: 2 }), 2000);
});

Deno.test("esperaDeNovaTentativa limita ao teto", () => {
  assertEquals(esperaDeNovaTentativa({ tentativa: 1, retryAfterSegundos: 120 }), 4000);
});

Deno.test("esperaDeNovaTentativa cresce exponencialmente", () => {
  assertEquals(esperaDeNovaTentativa({ tentativa: 1 }), 500);
  assertEquals(esperaDeNovaTentativa({ tentativa: 2 }), 1000);
  assertEquals(esperaDeNovaTentativa({ tentativa: 3 }), 2000);
  assertEquals(esperaDeNovaTentativa({ tentativa: 8 }), 4000);
});

Deno.test("emailsValidos descarta entrada sem @, vazia e repetida", () => {
  assertEquals(emailsValidos(["a@x.com", "sem-arroba", " A@X.com ", "a@x.com", null, 1]), [
    "a@x.com",
    "A@X.com",
  ]);
});

Deno.test("emailsValidos devolve vazio para nao-lista", () => {
  assertEquals(emailsValidos(null), []);
  assertEquals(emailsValidos("a@x.com"), []);
});
