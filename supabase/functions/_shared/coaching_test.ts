import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { montarNudges } from "./coaching.ts";

const base = { colaboradorId: "c1", nome: "Ana" };

Deno.test("sem sinal nenhum nao gera nudge", () => {
  assertEquals(montarNudges({ ...base }), []);
});

Deno.test("burnout alto vira nudge de pausa com prioridade maxima", () => {
  const [n] = montarNudges({ ...base, burnoutNivel: "high", burnoutSinais: ["Jornada longa"] });
  assertEquals(n.id, "pausa");
  assertEquals(n.prioridade, 100);
  assertEquals(n.tom, "pausa");
});

Deno.test("burnout moderado gera nudge mais suave", () => {
  const [n] = montarNudges({ ...base, burnoutNivel: "moderate" });
  assertEquals(n.prioridade, 60);
});

Deno.test("burnout baixo nao gera pausa", () => {
  assertEquals(montarNudges({ ...base, burnoutNivel: "low" }), []);
});

Deno.test("foco baixo em 3 dias seguidos acende nudge de foco", () => {
  const n = montarNudges({
    ...base,
    focoHoras: [0, 0, 0, 0.2],
    diasPeriodo: 4,
  }).find((x) => x.id === "foco");
  assertEquals(n?.tom, "foco");
});

Deno.test("dois dias sem foco ainda nao acende o sinal", () => {
  const n = montarNudges({ ...base, focoHoras: [0, 0, 2], diasPeriodo: 3 }).find(
    (x) => x.id === "foco"
  );
  assertEquals(n, undefined);
});

Deno.test("risco de saida alto pede conversa", () => {
  const n = montarNudges({ ...base, riscoSaida: 75 }).find((x) => x.id === "conversa");
  assertEquals(n?.prioridade, 90);
});

Deno.test("1:1 atrasado pede conversa mesmo sem risco", () => {
  const n = montarNudges({ ...base, diasSemUmAUm: 45 }).find((x) => x.id === "conversa");
  assertEquals(n?.prioridade, 50);
});

Deno.test("ordena do mais urgente para o menos urgente", () => {
  const ns = montarNudges({
    ...base,
    burnoutNivel: "high",
    riscoSaida: 80,
    focoHoras: [0, 0, 0],
    diasPeriodo: 3,
  });
  assertEquals(
    ns.map((n) => n.id),
    ["pausa", "conversa", "foco"]
  );
});
