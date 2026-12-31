import { assertEquals } from "jsr:@std/assert@1";
import { credencialDe, ehTurn, erroDeTurn, separarPorTipo } from "./iceRules.ts";

const stun = (urls: string | string[]) => ({ server: { urls }, label: null });
const turn = (urls: string | string[], user?: string, cred?: string) => ({
  server: { urls, ...(user ? { username: user } : {}), ...(cred ? { credential: cred } : {}) },
  label: null,
});

Deno.test("stun e turn sao classificados pela url", () => {
  assertEquals(ehTurn(stun("stun:stun.l.google.com:19302")), false);
  assertEquals(ehTurn(turn("turn:host:3478")), true);
  assertEquals(ehTurn(turn("turns:host:5349?transport=tcp")), true);
});

Deno.test("entrada com urls mistas conta como turn (precisa de credencial)", () => {
  assertEquals(ehTurn(turn(["stun:a:1", "turn:b:2"])), true);
});

Deno.test("rotulo padrao do STUN e do TURN vem do modulo", () => {
  const { stun: s, turn: t } = separarPorTipo([
    stun("stun:a:1"),
    turn("turn:b:2"),
    turn("turn:c:3"),
  ]);
  assertEquals(
    s.map((x) => x.label),
    ["STUN padrão"]
  );
  assertEquals(
    t.map((x) => x.label),
    ["TURN #1", "TURN #2"]
  );
});

Deno.test("rotulo explicito em TURN_CREDENTIALS vence o padrao", () => {
  const { turn: t } = separarPorTipo([{ ...turn("turn:b:2"), label: "TURN primario" }]);
  assertEquals(t[0].label, "TURN primario");
});

Deno.test("numeracao do STUN e do TURN nao se contaminam", () => {
  const { stun: s, turn: t } = separarPorTipo([
    turn("turn:a:1"),
    stun("stun:b:2"),
    stun("stun:c:3"),
    turn("turn:d:4"),
  ]);
  assertEquals(
    s.map((x) => x.label),
    ["STUN padrão", "STUN #2"]
  );
  assertEquals(
    t.map((x) => x.label),
    ["TURN #1", "TURN #2"]
  );
});

Deno.test("STUN nunca carrega credencial", () => {
  assertEquals(credencialDe({ urls: "stun:a:1", username: "x", credential: "y" }, false), {});
});

Deno.test("TURN leva username e credential para o teste de relay", () => {
  assertEquals(credencialDe({ urls: "turn:a:1", username: "u", credential: "c" }, true), {
    username: "u",
    credential: "c",
  });
});

Deno.test("campos vazios ou de tipo errado nao viram credencial", () => {
  assertEquals(
    credencialDe({ urls: "turn:a:1", username: "", credential: 123 } as never, true),
    {}
  );
});

Deno.test("erro de TURN_CREDENTIALS vira texto estavel", () => {
  assertEquals(erroDeTurn(null), null);
  assertEquals(erroDeTurn("Unexpected token"), "TURN_CREDENTIALS inválido: Unexpected token");
});
