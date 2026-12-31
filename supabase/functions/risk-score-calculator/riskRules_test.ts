import {
  ALERT_SCORE_MINIMO,
  avisoDeRisco,
  DESCRICAO_MAXIMA,
  deveAlertar,
  headerDaServiceRole,
  levelFromScore,
  montarDescricao,
  severidadeDoNivel,
} from "./riskRules.ts";

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}
function eq<T>(actual: T, esperado: T, msg: string) {
  if (JSON.stringify(actual) !== JSON.stringify(esperado)) {
    throw new Error(`${msg}: esperado ${JSON.stringify(esperado)}, veio ${JSON.stringify(actual)}`);
  }
}

Deno.test("levelFromScore corta em 26/51/76", () => {
  eq(levelFromScore(0), "low", "zero");
  eq(levelFromScore(25), "low", "25");
  eq(levelFromScore(26), "medium", "26");
  eq(levelFromScore(50), "medium", "50");
  eq(levelFromScore(51), "high", "51");
  eq(levelFromScore(75), "high", "75");
  eq(levelFromScore(76), "critical", "76");
  eq(levelFromScore(100), "critical", "100");
});

Deno.test("deveAlertar respeita shadow mode", () => {
  assert(!deveAlertar({ shadowMode: true, delta: 90, score: 95 }), "shadow nao alerta");
});

Deno.test("deveAlertar exige salto maior que 20 pontos", () => {
  assert(!deveAlertar({ shadowMode: false, delta: 20, score: 90 }), "20 nao passa");
  assert(deveAlertar({ shadowMode: false, delta: 21, score: 90 }), "21 passa");
});

Deno.test("deveAlertar exige score >= 51", () => {
  assert(
    !deveAlertar({ shadowMode: false, delta: 80, score: ALERT_SCORE_MINIMO - 1 }),
    "abaixo do piso"
  );
  assert(deveAlertar({ shadowMode: false, delta: 80, score: ALERT_SCORE_MINIMO }), "no piso");
});

Deno.test("severidadeDoNivel nunca manda medium nem low", () => {
  eq(severidadeDoNivel("critical"), "critical", "critical");
  eq(severidadeDoNivel("high"), "high", "high");
});

Deno.test("montarDescricao lista os fatores", () => {
  const d = montarDescricao({
    score: 80,
    level: "critical",
    delta: 60,
    fatores: [{ nome: "dlp_matches", z: 4.2 }],
    mitre: ["T1567"],
  });
  assert(d.includes("80"), "tem score");
  assert(d.includes("dlp_matches (z=4.2)"), "tem fator");
  assert(d.includes("MITRE: T1567"), "tem mitre");
  assert(d.includes("variacao de 60"), "tem delta");
});

Deno.test("montarDescricao sem fator e sem mitre nao deixar virgula solta", () => {
  const d = montarDescricao({ score: 60, level: "high", delta: 30, fatores: [], mitre: [] });
  assert(d.includes("nenhum acima do limiar"), "texto de vazio");
  assert(!d.includes("MITRE"), "sem mitre");
  assert(!d.includes(": ."), "sem pontuacao quebrada");
});

Deno.test("montarDescricao corta em 2000: o schema recusa acima disso", () => {
  const muitos = Array.from({ length: 400 }, (_, i) => ({ nome: `fator_${i}`, z: i }));
  const d = montarDescricao({
    score: 99,
    level: "critical",
    delta: 50,
    fatores: muitos,
    mitre: ["T1567"],
  });
  eq(d.length, DESCRICAO_MAXIMA, "bate no teto");
  assert(d.endsWith("…"), "reticencia");
});

Deno.test("avisoDeRisco preenche os obrigatorios do ViolationAlertSchema", () => {
  const a = avisoDeRisco({
    nome: "  Maria Silva ",
    companyId: "11111111-1111-1111-1111-111111111111",
    score: 90,
    level: "critical",
    delta: 55,
    fatores: [{ nome: "dlp_matches", z: 3 }],
    mitre: ["T1567"],
  });
  assert(a !== null, "gerou");
  eq(a!.employee_name, "Maria Silva", "trim no nome");
  eq(a!.violation_type, "Anomalia comportamental (UEBA)", "violation_type");
  eq(a!.severity, "critical", "severity");
  assert(a!.policy_name.length > 0, "policy_name");
  assert(a!.description.length > 0, "description");
  eq(a!.notify_managers, true, "notifica gestores");
});

Deno.test("avisoDeRisco omite company_id quando nao ha empresa", () => {
  const a = avisoDeRisco({
    nome: "Joao",
    companyId: null,
    score: 60,
    level: "high",
    delta: 30,
    fatores: [],
    mitre: [],
  });
  assert(a !== null, "gerou");
  eq(a!.company_id, undefined, "sem company_id");
  eq("company_id" in a!, true, "campo presente mas undefined");
});

Deno.test("avisoDeRisco devolve null sem nome: o schema recusa min(1)", () => {
  const base = {
    companyId: null,
    score: 90,
    level: "critical" as const,
    delta: 60,
    fatores: [],
    mitre: [],
  };
  eq(avisoDeRisco({ ...base, nome: "" }), null, "vazio");
  eq(avisoDeRisco({ ...base, nome: "   " }), null, "so espaco");
  eq(avisoDeRisco({ ...base, nome: null as unknown as string }), null, "null");
});

Deno.test("headerDaServiceRole monta Bearer sem duplicar prefixo", () => {
  eq(headerDaServiceRole("abc"), { Authorization: "Bearer abc" }, "simples");
  eq(headerDaServiceRole("  abc  "), { Authorization: "Bearer abc" }, "trim");
});

Deno.test("headerDaServiceRole devolve undefined sem chave", () => {
  eq(headerDaServiceRole(undefined), undefined, "undefined");
  eq(headerDaServiceRole(""), undefined, "vazio");
  eq(headerDaServiceRole("   "), undefined, "so espaco");
});
