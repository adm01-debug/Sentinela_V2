import {
  assertEquals,
  assert,
} from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  bytesParaBase64,
  detectarPalavras,
  identificadorDeCota,
  MAX_IMAGEM_BYTES,
  mimeSeguro,
  SEM_TEXTO,
  temTextoUtil,
  urlDoStoragePermitida,
} from "./ocrRules.ts";

const PROJETO = "https://jgnmwvzephsozsqmcpzb.supabase.co";

Deno.test("aceita URL do storage do proprio projeto", () => {
  assert(
    urlDoStoragePermitida(
      `${PROJETO}/storage/v1/object/public/violation-screenshots/a/b.jpg`,
      PROJETO,
    ),
  );
  assert(
    urlDoStoragePermitida(
      `${PROJETO}/storage/v1/object/sign/violation-screenshots/a.jpg?token=1`,
      PROJETO,
    ),
  );
});

Deno.test("recusa dominio que so tem o prefixo parecido", () => {
  assert(!(
    urlDoStoragePermitida(
      "https://jgnmwvzephsozsqmcpzb.supabase.co.evil.example/a.jpg",
      PROJETO,
    ),
  );
  assert(!(
    urlDoStoragePermitida("http://jgnmwvzephsozsqmcpzb.supabase.co/a.jpg", PROJETO),
  );
  assert(!(urlDoStoragePermitida("https://evil.example/a.jpg", PROJETO));
});

Deno.test("recusa metadata do container e rede interna", () => {
  for (const alvo of [
    "http://169.254.169.254/latest/meta-data/",
    "http://10.0.0.5/x.jpg",
    "http://127.0.0.1:5432/",
  ]) {
    assert(!(urlDoStoragePermitida(alvo, PROJETO), alvo);
  }
});

Deno.test("recusa string que nao e URL", () => {
  assert(!(urlDoStoragePermitida("nao-e-url", PROJETO));
  assert(!(urlDoStoragePermitida("", PROJETO));
});

Deno.test("base64 de imagem grande nao estoura a pilha", () => {
  const grande = new Uint8Array(300 * 1024).fill(65);
  const saida = bytesParaBase64(grande);
  assertEquals(saida.length, Math.ceil(grande.length / 3) * 4);
  assert(saida.startsWith("QUFB"));
});

Deno.test("bytesParaBase64 de imagem pequena bate com o btoa direto", () => {
  const bytes = new Uint8Array([1, 2, 3, 4, 5]);
  assertEquals(bytesParaBase64(bytes), btoa(String.fromCharCode(1, 2, 3, 4, 5)));
});

Deno.test("mimeSeguro aceita image/* e cai em png no resto", () => {
  assertEquals(mimeSeguro("image/jpeg"), "image/jpeg");
  assertEquals(mimeSeguro("image/webp; charset=binary"), "image/webp");
  assertEquals(mimeSeguro("text/html"), "image/png");
  assertEquals(mimeSeguro(null), "image/png");
  assertEquals(mimeSeguro(""), "image/png");
});

Deno.test("detecta palavras ignorando caixa e contando todas as ocorrencias", () => {
  const achadas = detectarPalavras("Senha: abc. senha: 123. SENHA.", ["senha"]);
  assertEquals(achadas.length, 1);
  assertEquals(achadas[0].keyword, "senha");
  assertEquals(achadas[0].count, 3);
  assertEquals(achadas[0].positions, [0, 11, 22]);
});

Deno.test("palavra repetida nao sobrepoe ocorrencias", () => {
  const achadas = detectarPalavras("aaa", ["aa"]);
  assertEquals(achadas[0].positions, [0]);
});

Deno.test("palavra-chave vazia ou so espaco nao entra em loop", () => {
  assertEquals(detectarPalavras("qualquer texto", ["", "   "]), []);
});

Deno.test("palavra ausente nao vira achado", () => {
  assertEquals(detectarPalavras("texto limpo", ["senha"]), []);
});

Deno.test("temTextoUtil trata o marcador do provedor como sem texto", () => {
  assert(!(temTextoUtil(SEM_TEXTO));
  assert(!(temTextoUtil(`  ${SEM_TEXTO} `));
  assert(!(temTextoUtil(""));
  assert(!(temTextoUtil("   "));
  assert(temTextoUtil("WhatsApp Web"));
});

Deno.test("cota usa o id do usuario, nunca o IP do cabecalho", () => {
  const req = new Request("https://x/y", { headers: { "x-forwarded-for": "8.8.8.8" } });
  assertEquals(
    identificadorDeCota({ user: { id: "u-1" }, isServiceRole: false }, req),
    "user:u-1",
  );
  assertEquals(
    identificadorDeCota({ user: null, isServiceRole: true }, req),
    "service",
  );
  const comAgente = new Request("https://x/y", {
    headers: { "x-agent-key-id": "k-1" },
  });
  assertEquals(
    identificadorDeCota({ user: null, isServiceRole: true }, comAgente),
    "agent:k-1",
  );
});

Deno.test("teto de imagem e 5 MB", () => {
  assertEquals(MAX_IMAGEM_BYTES, 5 * 1024 * 1024);
});