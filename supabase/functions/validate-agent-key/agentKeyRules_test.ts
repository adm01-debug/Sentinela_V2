import { assertEquals, assert } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  chaveNormalizada,
  configuracaoDoAgente,
  hashDaChave,
  identificadorDeTentativa,
  ipDoGateway,
  mensagemDaRecusa,
  resumirDispositivo,
} from "./agentKeyRules.ts";

Deno.test("chaveNormalizada aceita chave opaca normal", () => {
  assertEquals(chaveNormalizada("  agk_1234567890abcdef  "), "agk_1234567890abcdef");
});

Deno.test("chaveNormalizada recusa curta, longa e com caractere de controle", () => {
  assertEquals(chaveNormalizada("abc"), null);
  assertEquals(chaveNormalizada("a".repeat(201)), null);
  assertEquals(chaveNormalizada("chave-com\tespaco"), null);
  assertEquals(chaveNormalizada("chave-com\nquebra"), null);
  assertEquals(chaveNormalizada("   "), null);
  assertEquals(chaveNormalizada(""), null);
});

Deno.test("chaveNormalizada recusa acento e caractere fora de ASCII", () => {
  assertEquals(chaveNormalizada("chaveçao123"), null);
});

Deno.test("hashDaChave e SHA-256 estavel e nao devolve a chave", async () => {
  const h1 = await hashDaChave("agk_1234567890abcdef");
  const h2 = await hashDaChave("agk_1234567890abcdef");
  assertEquals(h1, h2);
  assertEquals(h1.length, 64);
  assert(/^[0-9a-f]{64}$/.test(h1));
  assert(!h1.includes("agk"));
});

Deno.test("hashDaChave muda por completo com um caractere a mais", async () => {
  const a = await hashDaChave("agk_1234567890abcdef");
  const b = await hashDaChave("agk_1234567890abcdeg");
  assert(a !== b);
});

Deno.test("resumirDispositivo mantem so os tres campos da auditoria", () => {
  const r = resumirDispositivo({
    hostname: "PC-01",
    platform: "win32",
    arch: "x64",
    senha: "nao-deveria-passar",
    lixo: { aninhado: true },
  });
  assertEquals(r, { hostname: "PC-01", plataforma: "win32", arquitetura: "x64" });
});

Deno.test("resumirDispositivo corta campo gigante em 120", () => {
  const r = resumirDispositivo({ hostname: "h".repeat(500) });
  assertEquals(r.hostname?.length, 120);
});

Deno.test("resumirDispositivo aceita ausencia e tipo errado", () => {
  assertEquals(resumirDispositivo(undefined), {
    hostname: null,
    plataforma: null,
    arquitetura: null,
  });
  assertEquals(resumirDispositivo("texto"), {
    hostname: null,
    plataforma: null,
    arquitetura: null,
  });
  assertEquals(resumirDispositivo({ hostname: 42 }), {
    hostname: null,
    plataforma: null,
    arquitetura: null,
  });
});

Deno.test("identificadorDeTentativa separa por chave, nao por IP", () => {
  const a = identificadorDeTentativa("chave-1234", "1.2.3.4");
  const b = identificadorDeTentativa("chave-1234", "5.6.7.8");
  assert(a !== b);
  assert(a.startsWith("tentativa:"));
  // A mesma chave de IPs diferentes cai em baldes diferentes, mas a chave
  // aparece no identificador (hasheada), entao a varredura de UMA chave
  // a partir de varios IPs ainda e limitada pelo lado do IP.
  assert(!a.includes("chave-1234"));
});

Deno.test("identificadorDeTentativa com IP invalido nao confia no cabecalho", () => {
  assertEquals(
    identificadorDeTentativa("chave-1234", "<script>"),
    identificadorDeTentativa("chave-1234", null)
  );
});

Deno.test("identificadorDeTentativa sem chave agrupa as invalidas", () => {
  const a = identificadorDeTentativa(null, "1.2.3.4");
  const b = identificadorDeTentativa(null, "1.2.3.4");
  assertEquals(a, b);
  assert(a.includes("invalida"));
});

Deno.test("mensagemDaRecusa distingue revogada de invalida", () => {
  assertEquals(mensagemDaRecusa(true).code, "agent_key_inactive");
  assertEquals(mensagemDaRecusa(false).code, "agent_key_invalid");
  assert(mensagemDaRecusa(true).error !== mensagemDaRecusa(false).error);
});

Deno.test("configuracaoDoAgente le o formato real de monitoring_settings", () => {
  const linhas = [
    { setting_key: "screen_capture", setting_value: { enabled: true, interval_minutes: 5 } },
    { setting_key: "keystroke_monitoring", setting_value: { enabled: true } },
  ];
  assertEquals(configuracaoDoAgente(linhas), {
    screenshotInterval: 300,
    keystrokeLogging: true,
  });
});

Deno.test("configuracaoDoAgente respeita intervalo configurado", () => {
  const r = configuracaoDoAgente([
    { setting_key: "screen_capture", setting_value: { enabled: true, interval_minutes: 1 } },
  ]);
  assertEquals(r.screenshotInterval, 60);
});

Deno.test("captura desligada pela politica vira intervalo zero", () => {
  const r = configuracaoDoAgente([
    { setting_key: "screen_capture", setting_value: { enabled: false, interval_minutes: 5 } },
  ]);
  assertEquals(r.screenshotInterval, 0);
});

Deno.test("teclado desligado pela politica nao vira logging ligado", () => {
  const r = configuracaoDoAgente([
    { setting_key: "keystroke_monitoring", setting_value: { enabled: false } },
  ]);
  assertEquals(r.keystrokeLogging, false);
});

Deno.test("configuracaoDoAgente cai no padrao seguro sem configuracao", () => {
  const padrao = { screenshotInterval: 300, keystrokeLogging: false };
  assertEquals(configuracaoDoAgente(undefined), padrao);
  assertEquals(configuracaoDoAgente([]), padrao);
  assertEquals(configuracaoDoAgente(null), padrao);
  assertEquals(
    configuracaoDoAgente([
      { setting_key: "screen_capture", setting_value: { enabled: true, interval_minutes: 0 } },
    ]),
    padrao
  );
  assertEquals(
    configuracaoDoAgente([
      { setting_key: "screen_capture", setting_value: { enabled: true, interval_minutes: 999 } },
    ]),
    padrao
  );
  assertEquals(
    configuracaoDoAgente([
      { setting_key: "keystroke_monitoring", setting_value: { enabled: "true" } },
    ]).keystrokeLogging,
    false
  );
});

Deno.test("ipDoGateway so aceita IP de verdade", () => {
  const comIp = new Request("https://x/y", {
    headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" },
  });
  assertEquals(ipDoGateway(comIp), "203.0.113.9");
  const lixo = new Request("https://x/y", { headers: { "x-forwarded-for": "nao-e-ip" } });
  assertEquals(ipDoGateway(lixo), null);
  assertEquals(ipDoGateway(new Request("https://x/y")), null);
});
