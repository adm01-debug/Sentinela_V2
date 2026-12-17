import { assertEquals } from "jsr:@std/assert@1";
import {
  AUTH_USERS_PER_PAGE,
  MAX_AUTH_USERS_PAGES,
  alcancaTerceiros,
  emailNormalizado,
  emailsProcurados,
  fimDaPaginacao,
  identificadorDeLimite,
  ipDoCliente,
  normalizarIp,
  podeDisparar,
  tagValida,
} from "./pushRules.ts";

Deno.test("topic invalido e descartado em vez de quebrar o envio", () => {
  assertEquals(tagValida("alerta-turno"), "alerta-turno");
  assertEquals(tagValida("a_b-1"), "a_b-1");
  assertEquals(tagValida("a".repeat(32)), "a".repeat(32));
  assertEquals(tagValida("a".repeat(33)), undefined);
  assertEquals(tagValida("com espaço"), undefined);
  assertEquals(tagValida("com:dois-pontos"), undefined);
  assertEquals(tagValida(""), undefined);
  assertEquals(tagValida(null), undefined);
  assertEquals(tagValida(undefined), undefined);
});

Deno.test("email de employee e normalizado; vazio vira null", () => {
  assertEquals(emailNormalizado("  Maria@ACME.com "), "maria@acme.com");
  assertEquals(emailNormalizado(""), null);
  assertEquals(emailNormalizado("   "), null);
  assertEquals(emailNormalizado(null), null);
  assertEquals(emailNormalizado(123), null);
});

Deno.test("emails procurados ignora nulos e repetidos", () => {
  const s = emailsProcurados([{ email: "a@x.com" }, { email: "A@X.com" }, { email: null }, {}]);
  assertEquals([...s], ["a@x.com"]);
  assertEquals(emailsProcurados(null).size, 0);
});

Deno.test("paginacao para quando acha todos ou quando chega no teto", () => {
  assertEquals(fimDaPaginacao(1, 2, 3), false);
  assertEquals(fimDaPaginacao(1, 3, 3), true);
  assertEquals(fimDaPaginacao(MAX_AUTH_USERS_PAGES, 1, 3), true);
  assertEquals(AUTH_USERS_PER_PAGE, 1000);
});

Deno.test("alvo dentro de si mesmo passa sempre", () => {
  assertEquals(podeDisparar({ alvoEhSoEleMesmo: true, temPapelElevado: false }, false), true);
});

Deno.test("admin/gerente alcanca terceiros", () => {
  assertEquals(podeDisparar({ alvoEhSoEleMesmo: false, temPapelElevado: true }, true), true);
});

Deno.test("usuario comum NAO alcanca terceiros", () => {
  assertEquals(podeDisparar({ alvoEhSoEleMesmo: false, temPapelElevado: false }, true), false);
});

Deno.test("device_tokens de outra pessoa conta como fora de si (o bug)", () => {
  assertEquals(
    alcancaTerceiros({
      targetUserIds: [],
      callerId: "user-1",
      deviceTokens: ["token-de-outra-pessoa"],
      deviceId: null,
    }),
    true
  );
});

Deno.test("device_id sozinho conta como fora de si ate a checagem de empresa", () => {
  assertEquals(
    alcancaTerceiros({ targetUserIds: [], callerId: "u1", deviceTokens: [], deviceId: "dev-1" }),
    true
  );
});

Deno.test("push para si mesmo nao conta como terceiro", () => {
  assertEquals(
    alcancaTerceiros({ targetUserIds: ["u1"], callerId: "u1", deviceTokens: [], deviceId: null }),
    false
  );
});

Deno.test("um unico user_id diferente ja e terceiro", () => {
  assertEquals(
    alcancaTerceiros({
      targetUserIds: ["u1", "u2"],
      callerId: "u1",
      deviceTokens: [],
      deviceId: null,
    }),
    true
  );
});

Deno.test("rate limit usa o usuario quando ha sessao", () => {
  assertEquals(identificadorDeLimite("abc", "1.2.3.4"), "user:abc");
  assertEquals(identificadorDeLimite("abc", null), "user:abc");
});

// O primeiro item de `x-forwarded-for` e o que o cliente manda; usar ele como
// chave dava cota nova a cada requisicao. Vale o ultimo (o que o proxy add).
Deno.test("sem usuario, cai no ULTIMO IP do header", () => {
  assertEquals(identificadorDeLimite(null, "1.2.3.4, 5.6.7.8"), "ip:5.6.7.8");
  assertEquals(identificadorDeLimite(undefined, "  9.9.9.9 "), "ip:9.9.9.9");
});

Deno.test("sem usuario e sem header o identificador e explicito", () => {
  assertEquals(identificadorDeLimite(null, null), "ip:unknown");
  assertEquals(identificadorDeLimite(null, ""), "ip:unknown");
});

// --- IP do cliente para a cota -------------------------------------------

Deno.test("x-real-ip do gateway tem precedencia sobre o header do cliente", () => {
  const h = new Headers({ "x-real-ip": "203.0.113.9", "x-forwarded-for": "1.2.3.4" });
  assertEquals(ipDoCliente(h), "203.0.113.9");
});

Deno.test("sem x-real-ip vale o ULTIMO item da cadeia, nao o do cliente", () => {
  const h = new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1, 203.0.113.9" });
  assertEquals(ipDoCliente(h), "203.0.113.9");
});

Deno.test("porta IPv4 e prefixo mapeado saem do IP", () => {
  assertEquals(normalizarIp("203.0.113.9:51234"), "203.0.113.9");
  assertEquals(normalizarIp("[2001:db8::1]:443"), "2001:db8::1");
  assertEquals(normalizarIp("::ffff:203.0.113.9"), "203.0.113.9");
});

Deno.test("sem cabecalho de IP a cota cai em unknown", () => {
  assertEquals(ipDoCliente(new Headers()), "unknown");
});

Deno.test("identificador prefere o usuario e aceita Headers", () => {
  assertEquals(identificadorDeLimite("u1", new Headers()), "user:u1");
  assertEquals(
    identificadorDeLimite(null, new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2" })),
    "ip:2.2.2.2"
  );
});
