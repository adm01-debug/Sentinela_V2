import {
  arredondarHoras,
  canaisDe,
  chaveDeDedup,
  deveReescaladar,
  estaAberta,
  horasAteEstourar,
  jaAvisado,
  severidadeDeSla,
  tituloDe,
  SLA_HOURS,
} from "./disputeRules.ts";

function eq<T>(actual: T, esperado: T, msg: string) {
  if (JSON.stringify(actual) !== JSON.stringify(esperado)) {
    throw new Error(`${msg}: esperado ${JSON.stringify(esperado)}, veio ${JSON.stringify(actual)}`);
  }
}
function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}

Deno.test("severidadeDeSla cobre as tres faixas", () => {
  eq(severidadeDeSla(72), null, "longe");
  eq(severidadeDeSla(12.1), null, "acima do limite de aviso");
  eq(severidadeDeSla(12), "warning", "no limite de aviso");
  eq(severidadeDeSla(4.1), "warning", "entre aviso e critico");
  eq(severidadeDeSla(4), "critical", "no limite critico");
  eq(severidadeDeSla(0.1), "critical", "prestes a estourar");
  eq(severidadeDeSla(0), "breached", "exatamente no prazo");
  eq(severidadeDeSla(-5), "breached", "atrasada");
});

Deno.test("severidadeDeSla nao aceita NaN nem infinito", () => {
  eq(severidadeDeSla(Number.NaN), null, "NaN");
  eq(severidadeDeSla(Number.POSITIVE_INFINITY), null, "infinito");
});

Deno.test("horasAteEstourar: 72h de SLA menos o tempo aberto", () => {
  const agora = Date.parse("2026-01-10T12:00:00.000Z");
  eq(horasAteEstourar("2026-01-10T10:00:00.000Z", agora), 70, "2h aberta");
  eq(horasAteEstourar("2026-01-07T12:00:00.000Z", agora), 0, "72h aberta");
  eq(horasAteEstourar("2026-01-05T12:00:00.000Z", agora), -48, "120h aberta");
});

Deno.test("horasAteEstourar devolve null para data invalida", () => {
  eq(horasAteEstourar("nao e data", Date.now()), null, "lixo");
  eq(horasAteEstourar("", Date.now()), null, "vazio");
});

Deno.test("o bug: caso com data invalida nao desaparece da varredura", () => {
  const h = horasAteEstourar("nao e data", Date.now());
  eq(h, null, "nao vira NaN");
  assert(!Number.isNaN(h), "NaN silencioso foi o defeito");
});

Deno.test("arredondarHoras nao transforma 0.04 em 0", () => {
  eq(arredondarHoras(0.04), 0.1, "quase no prazo");
  eq(arredondarHoras(0), 0, "zero de verdade");
  eq(arredondarHoras(-3.14), -3.1, "atrasada arredonda para cima em modulo");
  eq(arredondarHoras(11.96), 12, "normal");
});

Deno.test("o bug: warning agora tem canal, e email em toda faixa", () => {
  eq(canaisDe("warning"), { email: true, push: false, slack: false }, "warning sai por email");
  eq(canaisDe("critical"), { email: true, push: true, slack: true }, "critical");
  eq(canaisDe("breached"), { email: true, push: true, slack: true }, "breached");
});

Deno.test("tituloDe diz o que aconteceu sem acento quebrado", () => {
  eq(tituloDe("breached", -2), "SLA de contestacao VIOLADO", "violado");
  eq(tituloDe("critical", 3.5), "SLA em 3.5h - critico", "critico");
  eq(tituloDe("warning", 11), "SLA em 11h - atencao", "atencao");
});

Deno.test("jaAvisado so conta rodada que entregou", () => {
  eq(jaAvisado({ dedup_key: "a:critical", push_delivered: 2 }), "a:critical", "push");
  eq(jaAvisado({ dedup_key: "a:critical", slack_delivered: 1 }), "a:critical", "slack");
  eq(jaAvisado({ dedup_key: "a:critical", email_delivered: 1 }), "a:critical", "email");
  eq(
    jaAvisado({ dedup_key: "a:critical", push_delivered: 0, slack_delivered: 0 }),
    null,
    "rodada sem entrega nao bloqueia"
  );
  eq(jaAvisado({ dedup_key: "a:critical" }), null, "sem contadores");
  eq(jaAvisado({ push_delivered: 5 }), null, "sem chave");
  eq(jaAvisado({ dedup_key: "", push_delivered: 5 }), null, "chave vazia");
  eq(jaAvisado(null), null, "null");
});

Deno.test("chaveDeDedup separa severidade do mesmo caso", () => {
  eq(chaveDeDedup("abc", "critical"), "abc:critical", "critical");
  assert(chaveDeDedup("abc", "critical") !== chaveDeDedup("abc", "breached"), "faixas distintas");
});

Deno.test("deveReescaladar so sobe, nunca desce", () => {
  assert(deveReescaladar("warning", "critical"), "sobe");
  assert(deveReescaladar("critical", "breached"), "sobe mais");
  assert(deveReescaladar("critical", "critical"), "igual repete so se o dedup deixar");
  assert(!deveReescaladar("breached", "warning"), "nao desce");
  assert(!deveReescaladar("critical", "warning"), "nao volta");
});

Deno.test("estaAberta aceita apenas os dois status em julgamento", () => {
  assert(estaAberta("pending"), "pending");
  assert(estaAberta("under_review"), "under_review");
  assert(!estaAberta("resolved"), "resolved");
  assert(!estaAberta("rejected"), "rejected");
  assert(!estaAberta(null), "null");
  assert(!estaAberta(undefined), "undefined");
  assert(!estaAberta("PENDING"), "case sensitivo");
});

Deno.test("SLA de 72h e o padrao documentado", () => {
  eq(SLA_HOURS, 72, "72 horas");
});
