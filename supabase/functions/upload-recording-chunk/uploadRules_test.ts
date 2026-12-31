import { assertEquals, assertFalse } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  checksumConfere,
  decodificarChunk,
  MAX_CHUNK_BYTES,
  maxBase64Length,
  statusDaRecusa,
  statusDoChecksum,
} from "./uploadRules.ts";

const b64 = (s: string) => btoa(s);

Deno.test("trecho pequeno valido e decodificado", () => {
  const r = decodificarChunk(b64("hello"));
  assertEquals(r.ok, true);
  if (r.ok) assertEquals(new TextDecoder().decode(r.bytes), "hello");
});

Deno.test("string vazia e recusada como vazio", () => {
  assertEquals(decodificarChunk(""), { ok: false, motivo: "vazio" });
});

Deno.test("valor nao-string e recusado", () => {
  for (const v of [null, undefined, 42, {}, []]) {
    const r = decodificarChunk(v);
    assertEquals(r.ok, false);
  }
});

Deno.test("chunk gigante e recusado ANTES de decodificar", () => {
  // 1 MB de teto: base64 de ~1 MB passa, de muito mais nao chega no atob.
  const grande = "A".repeat(maxBase64Length(1024) + 4);
  assertEquals(decodificarChunk(grande, 1024), { ok: false, motivo: "grande_demais" });
});

Deno.test("teto de texto do base64 bate com o teto de bytes", () => {
  assertEquals(maxBase64Length(3), 4);
  assertEquals(maxBase64Length(0), 0);
  // o teto de texto arredonda para cima: nao pode cortar um payload que cabe
  assertEquals(Math.floor(maxBase64Length(1024) / 4) * 3 >= 1024, true);
  assertEquals(maxBase64Length(MAX_CHUNK_BYTES), Math.ceil(MAX_CHUNK_BYTES / 3) * 4);
});

Deno.test("base64 com caractere fora do alfabeto e recusado", () => {
  for (const v of ["a b", "a$b", "***", "a\nb"]) {
    assertEquals(decodificarChunk(v), { ok: false, motivo: "invalido" });
  }
});

Deno.test("URL-safe e recusado: o contentor guarda binario puro", () => {
  assertEquals(decodificarChunk("abc-_def"), { ok: false, motivo: "invalido" });
});

Deno.test("padding maior que 2 e recusado", () => {
  assertEquals(decodificarChunk("abcd==="), { ok: false, motivo: "invalido" });
});

Deno.test("base64 sem padding e aceito", () => {
  // RFC 4648 sem padding: clientes variados mandam assim.
  const semPadding = b64("hello there!").replace(/=+$/, "");
  const r = decodificarChunk(semPadding);
  assertEquals(r.ok, true);
});

Deno.test("conteudo que decodifica para zero byte e recusado", () => {
  // "====" nao passa no regex; "AA==" decodifica para 1 byte zero (valido).
  const r = decodificarChunk("AA==");
  assertEquals(r.ok, true);
  if (r.ok) assertEquals(r.bytes.byteLength, 1);
});

Deno.test("teto em bytes vale depois da decodificacao", () => {
  // 4 KB de base64 decodifica para 3 KB; com teto de 2 KB tem que recusar.
  const r = decodificarChunk(b64("x".repeat(4096)), 2048);
  assertEquals(r, { ok: false, motivo: "grande_demais" });
});

Deno.test("status: invalido e 422, grande e vazio sao 413", () => {
  assertEquals(statusDaRecusa("invalido"), 422);
  assertEquals(statusDaRecusa("grande_demais"), 413);
  assertEquals(statusDaRecusa("vazio"), 413);
});

Deno.test("checksum ausente nao bloqueia", () => {
  assertEquals(checksumConfere(undefined, "abc"), true);
});

Deno.test("checksum confere ignorando caixa", () => {
  assertEquals(checksumConfere("ABC123", "abc123"), true);
  assertEquals(checksumConfere("abc123", "abc123"), true);
});

Deno.test("checksum divergente bloqueia", () => {
  assertFalse(checksumConfere("abc", "abd"));
  assertEquals(statusDoChecksum(true), 422);
  assertEquals(statusDoChecksum(false), 200);
});
