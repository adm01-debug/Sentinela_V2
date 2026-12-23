import { assertEquals, assertNotEquals, assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  idStixEstavel,
  indicadorDaViolacao,
  montarBundle,
  nivelStix,
  observavelDeHost,
  observavelDeIp,
  padraoStix,
  semObservavel,
  type ViolacaoParaStix,
} from "./stix.ts";

const AGORA = "2026-12-23T12:00:00.000Z";

function v(extra: Partial<ViolacaoParaStix> = {}): ViolacaoParaStix {
  return {
    id: "aaaaaaaa-1111-2222-3333-444444444444",
    policy_name: "Dados sigilosos",
    violation_type: "upload",
    severity: "high",
    description: "tentou subir planilha",
    device: "PC-FIN-01",
    ip_address: "203.0.113.10",
    source: "endpoint",
    created_at: "2026-12-20T10:00:00Z",
    ...extra,
  };
}

Deno.test("ip valido vira ipv4-addr e e normalizado", () => {
  assertEquals(observavelDeIp("203.0.113.10"), { tipo: "ipv4-addr", valor: "203.0.113.10" });
  assertEquals(observavelDeIp("  203.0.113.10  ")?.valor, "203.0.113.10");
});

Deno.test("ip que nao identifica ativo e recusado", () => {
  // Publicar 127.0.0.1 como IOC faz todo consumidor casar com tudo.
  for (const ruim of [
    "127.0.0.1",
    "0.0.0.0",
    "255.255.255.255",
    "169.254.1.1",
    "999.1.1.1",
    "abc",
    "",
    null,
  ]) {
    assertEquals(observavelDeIp(ruim), null, `deveria recusar ${ruim}`);
  }
});

Deno.test("host com tld publico vira domain-name, nome de maquina vira hostname", () => {
  assertEquals(observavelDeHost("exemplo.com")?.tipo, "domain-name");
  assertEquals(observavelDeHost("PC-FIN-01")?.tipo, "hostname");
  assertEquals(observavelDeHost("srv01.corp.local")?.tipo, "domain-name");
  assertEquals(observavelDeHost("PC-FIN-01")?.valor, "pc-fin-01");
});

Deno.test("host invalido e recusado", () => {
  for (const ruim of ["", " ", "com espaco", "a..b", "-comeca-hifen", "x".repeat(300), null]) {
    assertEquals(observavelDeHost(ruim), null, `deveria recusar ${JSON.stringify(ruim)}`);
  }
});

Deno.test("padrao STIX escapa aspas simples", () => {
  const p = padraoStix({ tipo: "hostname", valor: "nome'com'aspas" });
  assertEquals(p, "[domain-name:value = 'nome\\'com\\'aspas']");
  const ok = padraoStix({ tipo: "ipv4-addr", valor: "203.0.113.10" });
  assertEquals(ok, "[ipv4-addr:value = '203.0.113.10']");
});

Deno.test("id STIX e estavel para a mesma entrada e muda quando a entrada muda", () => {
  const a = idStixEstavel("indicator", "x|y");
  const b = idStixEstavel("indicator", "x|y");
  const c = idStixEstavel("indicator", "x|z");
  assertEquals(a, b);
  assertNotEquals(a, c);
  assert(a.startsWith("indicator--"), a);
  // Formato UUID com versao 5 no terceiro grupo.
  assert(/^indicator--[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/.test(a), a);
});

Deno.test("severidade vira nivel STIX e desconhecida cai no meio", () => {
  assertEquals(nivelStix("low"), 25);
  assertEquals(nivelStix("critical"), 90);
  assertEquals(nivelStix("CRITICAL"), 90);
  assertEquals(nivelStix("seilaoque"), 50);
  assertEquals(nivelStix(""), 50);
});

Deno.test("violacao sem observavel nao gera indicador", () => {
  assertEquals(indicadorDaViolacao(v({ ip_address: null, device: null }), AGORA), null);
  assertEquals(indicadorDaViolacao(v({ ip_address: "127.0.0.1", device: "" }), AGORA), null);
});

Deno.test("o indicador nao carrega nome de pessoa", () => {
  const par = indicadorDaViolacao(v(), AGORA)!;
  const texto = JSON.stringify(par.indicador);
  assert(!texto.includes("employee"), "nao pode expor campo de funcionario: " + texto);
  assertEquals(par.indicador.x_sentinela_violation_ids, ["aaaaaaaa-1111-2222-3333-444444444444"]);
  assertEquals(par.indicador.x_sentinela_exported_at, AGORA);
  assertEquals(par.indicador.pattern, "[ipv4-addr:value = '203.0.113.10']");
});

Deno.test("ip tem precedencia sobre hostname como observavel", () => {
  const par = indicadorDaViolacao(v({ ip_address: "203.0.113.10", device: "pc-x" }), AGORA)!;
  assert(String(par.indicador.pattern).includes("ipv4-addr"));
});

Deno.test("bundle deduplica o mesmo indicador repetido", () => {
  const bundle = montarBundle([v(), v({ id: "outra" })], AGORA);
  const indicadores = bundle.objects.filter((o) => o.type === "indicator");
  // Mesmo IP + mesma policy = mesmo padrao. O segundo colapsa: o padrao so
  // depende do observavel, entao os dois viram o mesmo id.
  assertEquals(indicadores.length, 1);
  // As duas violacoes ficam registradas no mesmo indicador.
  assertEquals(indicadores[0].x_sentinela_violation_ids, [
    "aaaaaaaa-1111-2222-3333-444444444444",
    "outra",
  ]);
  assertEquals(bundle.objects.filter((o) => o.type === "identity").length, 1);
});

Deno.test("bundle ordena objetos por id para sair igual byte a byte", () => {
  const a = montarBundle([v(), v({ id: "b", ip_address: "198.51.100.7" })], AGORA);
  const b = montarBundle([v({ id: "b", ip_address: "198.51.100.7" }), v()], AGORA);
  assertEquals(JSON.stringify(a), JSON.stringify(b));
  const ids = a.objects.map((o) => o.id);
  assertEquals(ids, [...ids].sort());
});

Deno.test("bundle vazio nao quebra", () => {
  const b = montarBundle([], AGORA);
  assertEquals(b.objects, []);
  assertEquals(b.type, "bundle");
});

Deno.test("semObservavel conta o que ficou de fora", () => {
  assertEquals(semObservavel([v(), v({ ip_address: null, device: null })]), 1);
});
