import { assertEquals } from "jsr:@std/assert";
import { pontuarEvento, resumir, sinaisDoEvento, tomDaNota } from "./sentiment.ts";

Deno.test("evento sem nenhum sinal devolve null, nao neutro", () => {
  assertEquals(pontuarEvento({}), null);
  assertEquals(pontuarEvento({ reacoes: [] }), null);
  assertEquals(pontuarEvento({ tom_declarado: null }), null);
  // prazo_estourado=false nao e sinal: e ausencia de problema conhecido.
  assertEquals(pontuarEvento({ prazo_estourado: false }), null);
  assertEquals(pontuarEvento({ bloqueio: false }), null);
});

Deno.test("reacao positiva soma e negativa subtrai", () => {
  assertEquals(pontuarEvento({ reacoes: ["+1"] }), 2);
  assertEquals(pontuarEvento({ reacoes: ["thumbsdown"] }), -2);
  // Duas positivas e uma negativa: 2+2-2 = 2.
  assertEquals(pontuarEvento({ reacoes: ["+1", "heart", "-1"] }), 2);
});

Deno.test("reacao desconhecida e ignorada, nao chutada", () => {
  assertEquals(pontuarEvento({ reacoes: ["eyes"] }), null);
  assertEquals(pontuarEvento({ reacoes: ["eyes", "+1"] }), 2);
});

Deno.test("tom declarado pesa mais que uma reacao isolada", () => {
  assertEquals(pontuarEvento({ tom_declarado: "frustrado" }), -3);
  assertEquals(pontuarEvento({ tom_declarado: "frustrado", reacoes: ["+1"] }), -1);
});

Deno.test("prazo estourado e bloqueio empurram para tensao", () => {
  assertEquals(pontuarEvento({ prazo_estourado: true }), -2);
  assertEquals(pontuarEvento({ bloqueio: true }), -3);
  assertEquals(tomDaNota(pontuarEvento({ bloqueio: true })!), "tensionado");
});

Deno.test("conversa longa demais pesa contra", () => {
  assertEquals(pontuarEvento({ interacoes: 3 }), null);
  assertEquals(pontuarEvento({ interacoes: 9 }), -1);
});

Deno.test("nota e cortada em -10..10 para um evento nao dominar", () => {
  const muitas = Array.from({ length: 9 }, () => "thumbsdown");
  assertEquals(pontuarEvento({ reacoes: muitas }), -10);
});

Deno.test("tomDaNota separa critico de tensionado", () => {
  assertEquals(tomDaNota(3), "positivo");
  assertEquals(tomDaNota(2), "positivo");
  assertEquals(tomDaNota(1), "neutro");
  assertEquals(tomDaNota(-1), "neutro");
  assertEquals(tomDaNota(-2), "tensionado");
  assertEquals(tomDaNota(-4), "tensionado");
  assertEquals(tomDaNota(-5), "critico");
});

Deno.test("resumir usa so eventos com sinal e reporta cobertura", () => {
  // 4 eventos no periodo, so 2 tem sinal: cobertura 0.5 -> confiavel no limite.
  const r = resumir([2, -2, null, null], 4)!;
  assertEquals(r.eventos, 2);
  assertEquals(r.media, 0);
  assertEquals(r.cobertura, 0.5);
  assertEquals(r.confiavel, true);
});

Deno.test("resumir marca como NAO confiavel quando a cobertura e baixa", () => {
  // 20 eventos, 2 com sinal: a media descreve 10% da equipe, nao a equipe.
  const notas: (number | null)[] = [8, 8, ...Array(18).fill(null)];
  const r = resumir(notas, 20)!;
  assertEquals(r.cobertura, 0.1);
  assertEquals(r.confiavel, false);
  assertEquals(r.tom, "positivo");
});

Deno.test("resumir sem nenhuma nota devolve null", () => {
  assertEquals(resumir([null, null], 2), null);
  assertEquals(resumir([], 0), null);
});

Deno.test("sinaisDoEvento tolera metadado livre e tipo errado", () => {
  assertEquals(sinaisDoEvento(null), {});
  assertEquals(sinaisDoEvento("texto"), {});
  assertEquals(sinaisDoEvento({ reacoes: ["+1", 5, null], interacoes: "muitas", bloqueio: true }), {
    reacoes: ["+1"],
    tom_declarado: null,
    prazo_estourado: null,
    bloqueio: true,
    interacoes: null,
  });
});

Deno.test("metadado com texto de conversa nao vira sentimento", () => {
  // O conector nao manda texto, mas se mandar, o modulo nao o interpreta.
  const s = sinaisDoEvento({ texto: "estou muito feliz com o projeto" });
  assertEquals(pontuarEvento(s), null);
});
