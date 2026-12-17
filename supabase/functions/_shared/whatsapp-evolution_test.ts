import { assertEquals, assert, assertStringIncludes } from "jsr:@std/assert@1";
import { toEvJid, extractEvMessageId, buildEvMediaBody } from "./whatsapp-evolution.ts";

// --- toEvJid --------------------------------------------------------------

Deno.test("toEvJid usa @s.whatsapp.net para celular comum", () => {
  assertEquals(toEvJid("5511999998888"), "5511999998888@s.whatsapp.net");
});

Deno.test("toEvJid limpa caracteres nao numericos", () => {
  assertEquals(toEvJid("+55 (11) 99999-8888"), "5511999998888@s.whatsapp.net");
});

Deno.test("toEvJid respeita JID que ja veio pronto", () => {
  assertEquals(toEvJid("5511999998888@s.whatsapp.net"), "5511999998888@s.whatsapp.net");
});

Deno.test("toEvJid usa @lid a partir de 14 digitos", () => {
  // LID tem 14+ digitos: nao pode virar numero de celular.
  assertEquals(toEvJid("12345678901234"), "12345678901234@lid");
});

Deno.test("toEvJid usa @s.whatsapp.net com 13 digitos", () => {
  assertEquals(toEvJid("1234567890123"), "1234567890123@s.whatsapp.net");
});

// --- extractEvMessageId ---------------------------------------------------

Deno.test("extractEvMessageId le key como string", () => {
  assertEquals(extractEvMessageId({ key: "ABC123" }), "ABC123");
});

Deno.test("extractEvMessageId le key.id (envelope Baileys)", () => {
  assertEquals(extractEvMessageId({ key: { id: "BAILEYS1" } }), "BAILEYS1");
});

Deno.test("extractEvMessageId le Info.ID (envelope GO)", () => {
  assertEquals(extractEvMessageId({ Info: { ID: "GO1" } }), "GO1");
});

Deno.test("extractEvMessageId le data.key.id", () => {
  assertEquals(extractEvMessageId({ data: { key: { id: "NESTED" } } }), "NESTED");
});

Deno.test("extractEvMessageId le messageId e keyId", () => {
  assertEquals(extractEvMessageId({ messageId: "M1" }), "M1");
  assertEquals(extractEvMessageId({ keyId: "K1" }), "K1");
});

Deno.test("extractEvMessageId devolve undefined sem id", () => {
  assertEquals(extractEvMessageId({}), undefined);
  assertEquals(extractEvMessageId(null), undefined);
  assertEquals(extractEvMessageId(undefined), undefined);
  assertEquals(extractEvMessageId("texto solto"), undefined);
});

Deno.test("extractEvMessageId ignora string vazia ou so espacos", () => {
  // Um envelope com key vazia nao pode mascarar o id que vem depois.
  assertEquals(extractEvMessageId({ key: "   ", messageId: "REAL" }), "REAL");
});

Deno.test("extractEvMessageId apara espacos do id", () => {
  assertEquals(extractEvMessageId({ key: "  ABC  " }), "ABC");
});

// --- buildEvMediaBody -----------------------------------------------------

Deno.test("buildEvMediaBody converte audio em ptt (nota de voz)", () => {
  const body = buildEvMediaBody("5511999998888", "https://x/a.ogg", "audio");
  assertEquals(body.type, "ptt");
});

Deno.test("buildEvMediaBody mantem os outros tipos", () => {
  assertEquals(buildEvMediaBody("5511", "u", "image").type, "image");
  assertEquals(buildEvMediaBody("5511", "u", "document").type, "document");
  assertEquals(buildEvMediaBody("5511", "u", "video").type, "video");
});

Deno.test("buildEvMediaBody monta o JID do numero e envia a url", () => {
  const body = buildEvMediaBody("+55 11 99999-8888", "https://x/a.png", "image");
  assertEquals(body.number, "5511999998888@s.whatsapp.net");
  assertEquals(body.url, "https://x/a.png");
});

Deno.test("buildEvMediaBody so inclui caption quando existe", () => {
  assertEquals(buildEvMediaBody("5511", "u", "image").caption, undefined);
  assertEquals(buildEvMediaBody("5511", "u", "image", "legenda").caption, "legenda");
});

Deno.test("buildEvMediaBody nao inclui caption vazia", () => {
  assert(!("caption" in buildEvMediaBody("5511", "u", "image", "")));
});

Deno.test("buildEvMediaBody preserva acentos na legenda", () => {
  const body = buildEvMediaBody("5511", "u", "image", "Olá, ação concluída");
  assertEquals(body.caption, "Olá, ação concluída");
  assertStringIncludes(String(body.caption), "ação");
});
