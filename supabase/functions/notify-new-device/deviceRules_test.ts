import { assertEquals, assert } from "jsr:@std/assert@1";
import {
  ASSUNTO_DISPOSITIVO,
  campoDispositivo,
  corpoDoAlerta,
  dataLogin,
  escaparHtml,
  fingerprint,
  formatarDataLogin,
  ipDoCabecalho,
  ipValido,
  temDadosSuficientes,
} from "./deviceRules.ts";

Deno.test("escaparHtml neutraliza marcacao e atributo", () => {
  assertEquals(escaparHtml('<img src=x onerror="a">'), "&lt;img src=x onerror=&quot;a&quot;&gt;");
});

Deno.test("escaparHtml aguenta nulo", () => {
  assertEquals(escaparHtml(null), "");
});

Deno.test("campoDispositivo marca ausente como nao informado", () => {
  assertEquals(campoDispositivo(undefined), "N\u00e3o informado");
  assertEquals(campoDispositivo("undefined"), "N\u00e3o informado");
  assertEquals(campoDispositivo("   "), "N\u00e3o informado");
});

Deno.test("campoDispositivo escapa o valor", () => {
  assertEquals(campoDispositivo("<b>x</b>"), "&lt;b&gt;x&lt;/b&gt;");
});

Deno.test("campoDispositivo colapsa espaco e corta", () => {
  const valor = campoDispositivo("a\n\n   b".padEnd(400, "z"));
  assert(!valor.includes("\n"));
  assert(valor.length <= 120);
});

Deno.test("dataLogin com data valida preserva o instante", () => {
  assertEquals(dataLogin("2026-12-17T12:00:00Z").toISOString(), "2026-12-17T12:00:00.000Z");
});

Deno.test("dataLogin com lixo cai para agora", () => {
  const d = dataLogin("nao-e-data");
  assert(!Number.isNaN(d.getTime()));
});

Deno.test("formatarDataLogin sem Invalid Date", () => {
  const texto = formatarDataLogin("nao-e-data");
  assertEquals(texto.includes("Invalid"), false);
  assert(texto.length > 5);
});

Deno.test("formatarDataLogin usa o fuso de Sao Paulo", () => {
  const texto = formatarDataLogin("2026-12-17T15:00:00Z");
  assert(texto.includes("12:00"));
});

Deno.test("fingerprint nao colapsa campos vazios em --", () => {
  assertEquals(fingerprint({}), "?-?-?");
});

Deno.test("fingerprint junta os tres campos", () => {
  assertEquals(
    fingerprint({ browserName: "Chrome", osName: "Windows", ipAddress: "1.2.3.4" }),
    "Chrome-Windows-1.2.3.4"
  );
});

Deno.test("fingerprint corta o tamanho", () => {
  const f = fingerprint({ browserName: "a".repeat(400) });
  assert(f.length <= 256);
});

Deno.test("ipValido aceita IPv4", () => {
  assertEquals(ipValido("192.168.0.1"), "192.168.0.1");
});

Deno.test("ipValido recusa octeto acima de 255", () => {
  assertEquals(ipValido("999.1.1.1"), null);
});

Deno.test("ipValido aceita IPv6", () => {
  assertEquals(ipValido("2001:db8::1"), "2001:db8::1");
});

Deno.test("ipValido aceita IPv4 mapeado em IPv6", () => {
  assertEquals(ipValido("::ffff:192.168.0.1"), "::ffff:192.168.0.1");
});

Deno.test("ipValido recusa texto arbitrario", () => {
  assertEquals(ipValido("not-an-ip"), null);
  assertEquals(ipValido(""), null);
  assertEquals(ipValido(null), null);
});

Deno.test("temDadosSuficientes exige IP ou navegador", () => {
  assertEquals(temDadosSuficientes({}), false);
  assert(temDadosSuficientes({ ipAddress: "1.2.3.4" }));
  assert(temDadosSuficientes({ browserName: "Chrome" }));
});

Deno.test("corpoDoAlerta escapa o navegador", () => {
  const html = corpoDoAlerta({ browserName: "<script>alert(1)</script>" }, "agora");
  assertEquals(html.includes("<script>"), false);
  assert(html.includes("&lt;script&gt;"));
});

Deno.test("corpoDoAlerta esconde a linha de local sem local", () => {
  const html = corpoDoAlerta({ browserName: "Chrome" }, "agora");
  assertEquals(html.includes("Local:"), false);
});

Deno.test("corpoDoAlerta mostra o local quando informado", () => {
  const html = corpoDoAlerta({ browserName: "Chrome", location: "Sao Paulo, BR" }, "agora");
  assert(html.includes("Sao Paulo, BR"));
});

Deno.test("corpoDoAlerta nao tem mojibake", () => {
  const html = corpoDoAlerta({ browserName: "Chrome" }, "agora");
  assertEquals(html.includes("??"), false);
  assertEquals(html.includes("undefined"), false);
});

Deno.test("corpoDoAlerta traz o acento correto", () => {
  const html = corpoDoAlerta({ browserName: "Chrome" }, "agora");
  assert(html.includes("Ol\u00e1"));
  assert(html.includes("Seguran\u00e7a"));
});

Deno.test("ASSUNTO_DISPOSITIVO sem emoji quebrado", () => {
  assert(ASSUNTO_DISPOSITIVO.startsWith("Novo dispositivo"));
});

Deno.test("ipDoCabecalho prefere cf-connecting-ip", () => {
  const h = new Headers({
    "cf-connecting-ip": "200.10.20.30",
    "x-real-ip": "10.0.0.1",
    "x-forwarded-for": "10.0.0.2, 10.0.0.3",
  });
  assertEquals(ipDoCabecalho(h), "200.10.20.30");
});

Deno.test("ipDoCabecalho usa x-real-ip quando nao ha cf", () => {
  const h = new Headers({ "x-real-ip": "200.10.20.30", "x-forwarded-for": "10.0.0.2" });
  assertEquals(ipDoCabecalho(h), "200.10.20.30");
});

Deno.test("ipDoCabecalho usa o primeiro de x-forwarded-for", () => {
  const h = new Headers({ "x-forwarded-for": "200.10.20.30, 10.0.0.2" });
  assertEquals(ipDoCabecalho(h), "200.10.20.30");
});

Deno.test("ipDoCabecalho ignora valor invalido e cai no proximo", () => {
  const h = new Headers({ "cf-connecting-ip": "nao-e-ip", "x-real-ip": "200.10.20.30" });
  assertEquals(ipDoCabecalho(h), "200.10.20.30");
});

Deno.test("ipDoCabecalho sem cabecalho valido devolve null", () => {
  assertEquals(ipDoCabecalho(new Headers()), null);
});
