import { assertEquals, assert } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  MAX_CAPTURA_BYTES,
  caminhoDaCaptura,
  chaveDoAgente,
  decodificarCaptura,
  extensaoDoMime,
  identificadorDeCota,
  maxBase64Length,
  mimeDaCaptura,
  nomeDoFuncionario,
  statusDaRecusa,
} from "./collectorRules.ts";

function base64De(bytes: number[]): string {
  return btoa(String.fromCharCode(...bytes));
}

Deno.test("decodificarCaptura aceita JPEG valido", () => {
  const jpeg = [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10];
  const r = decodificarCaptura(base64De(jpeg));
  assert(r.ok);
  if (r.ok) assertEquals(Array.from(r.bytes), jpeg);
});

Deno.test("decodificarCaptura recusa vazio e nao-string", () => {
  assertEquals(decodificarCaptura(""), { ok: false, motivo: "vazio" });
  assertEquals(decodificarCaptura(null), { ok: false, motivo: "vazio" });
});

Deno.test("decodificarCaptura recusa base64 invalido", () => {
  assertEquals(decodificarCaptura("nao-e-base64!!!"), { ok: false, motivo: "invalido" });
});

Deno.test("decodificarCaptura recusa acima do teto sem decodificar", () => {
  const acima = "A".repeat(maxBase64Length() + 8);
  assertEquals(decodificarCaptura(acima), { ok: false, motivo: "grande_demais" });
});

Deno.test("decodificarCaptura respeita teto menor informado", () => {
  const grande = base64De(new Array(64).fill(7));
  assertEquals(decodificarCaptura(grande, 16), { ok: false, motivo: "grande_demais" });
});

Deno.test("decodificarCaptura aceita base64 com quebra de linha", () => {
  const b = base64De([1, 2, 3, 4, 5, 6]);
  const r = decodificarCaptura(b.slice(0, 4) + "\n" + b.slice(4));
  assert(r.ok);
  if (r.ok) assertEquals(Array.from(r.bytes), [1, 2, 3, 4, 5, 6]);
});

Deno.test("teto padrao e de 8 MB", () => {
  assertEquals(MAX_CAPTURA_BYTES, 8 * 1024 * 1024);
});

Deno.test("statusDaRecusa mapeia 413 so para tamanho", () => {
  assertEquals(statusDaRecusa("grande_demais"), 413);
  assertEquals(statusDaRecusa("invalido"), 422);
  assertEquals(statusDaRecusa("vazio"), 422);
});

Deno.test("mimeDaCaptura fareja PNG, JPEG e WebP", () => {
  assertEquals(mimeDaCaptura(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4])), "image/png");
  assertEquals(mimeDaCaptura(new Uint8Array([0xff, 0xd8, 0xff, 1])), "image/jpeg");
  assertEquals(
    mimeDaCaptura(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0])),
    "image/webp"
  );
  assertEquals(mimeDaCaptura(new Uint8Array([1, 2])), "application/octet-stream");
});

Deno.test("extensaoDoMime acompanha o formato", () => {
  assertEquals(extensaoDoMime("image/png"), "png");
  assertEquals(extensaoDoMime("image/webp"), "webp");
  assertEquals(extensaoDoMime("image/jpeg"), "jpg");
  assertEquals(extensaoDoMime("application/octet-stream"), "jpg");
});

Deno.test("caminhoDaCaptura usa o funcionario quando existe", () => {
  assertEquals(caminhoDaCaptura("emp-1", "k1", 1700000000000, "jpg"), "emp-1/k1/1700000000000.jpg");
});

Deno.test("caminhoDaCaptura separa estacoes sem funcionario", () => {
  assertEquals(
    caminhoDaCaptura(null, "k1", 1700000000000, "jpg"),
    "chave-k1/k1/1700000000000.jpg"
  );
  assert(
    caminhoDaCaptura(null, "k1", 1, "jpg") !== caminhoDaCaptura(null, "k2", 1, "jpg")
  );
});

Deno.test("caminhoDaCaptura limpa caractere perigoso do id", () => {
  assertEquals(caminhoDaCaptura("emp-1", "k/../x", 1, "jpg"), "emp-1/kx/1.jpg");
});

Deno.test("chaveDoAgente aceita chave normal", () => {
  assertEquals(chaveDoAgente("chave-1234567890"), "chave-1234567890");
});

Deno.test("chaveDoAgente apara espaco acidental (chave colada)", () => {
  assertEquals(chaveDoAgente("  chave-1234567890  "), "chave-1234567890");
});

Deno.test("chaveDoAgente recusa nula, curta e com caractere de controle", () => {
  assertEquals(chaveDoAgente(null), null);
  assertEquals(chaveDoAgente("curta"), null);
  assertEquals(chaveDoAgente("chave-1234\u0000"), null);
  assertEquals(chaveDoAgente("chave com espaco no meio"), null);
});

Deno.test("chaveDoAgente recusa acima de 200 chars", () => {
  assertEquals(chaveDoAgente("a".repeat(201)), null);
});

Deno.test("nomeDoFuncionario apara e recusa invalido", () => {
  assertEquals(nomeDoFuncionario("  Ana Silva "), "Ana Silva");
  assertEquals(nomeDoFuncionario(""), null);
  assertEquals(nomeDoFuncionario(123), null);
  assertEquals(nomeDoFuncionario("a".repeat(201)), null);
});

Deno.test("identificadorDeCota separa por estacao, tipo e origem", () => {
  assertEquals(identificadorDeCota("k1", "activity", "203.0.113.5"), "agent:k1:activity:203.0.113.5");
  assert(identificadorDeCota("k1", "activity", null) !== identificadorDeCota("k1", "screenshot", null));
  assert(identificadorDeCota("k1", "activity", null) !== identificadorDeCota("k2", "activity", null));
});

Deno.test("identificadorDeCota neutraliza tipo e IP fora do padrao", () => {
  assertEquals(identificadorDeCota("k1", "rm -rf", "<script>"), "agent:k1:outro:sem-ip");
});