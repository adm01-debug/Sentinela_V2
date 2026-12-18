import { assertEquals } from "jsr:@std/assert@1";
import { ipBloqueado, ipDaRequisicao } from "./ipGuard.ts";

type Resposta = { data: unknown; error: { message: string } | null };

function clienteFalso(respostas: Record<string, Resposta>) {
  const chamadas: string[] = [];
  return {
    chamadas,
    cliente: {
      rpc(nome: string) {
        chamadas.push(nome);
        return Promise.resolve(respostas[nome] ?? { data: null, error: { message: "sem stub" } });
      },
      // deno-lint-ignore no-explicit-any
    } as any,
  };
}

Deno.test("ipDaRequisicao prefere cf-connecting-ip", () => {
  const req = new Request("https://x.dev", {
    headers: { "cf-connecting-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9" },
  });
  assertEquals(ipDaRequisicao(req), "1.2.3.4");
});

Deno.test("ipDaRequisicao usa o primeiro salto de x-forwarded-for", () => {
  const req = new Request("https://x.dev", {
    headers: { "x-forwarded-for": "1.1.1.1, 2.2.2.2" },
  });
  assertEquals(ipDaRequisicao(req), "1.1.1.1");
});

Deno.test("ipDaRequisicao devolve null sem cabecalho de origem", () => {
  assertEquals(ipDaRequisicao(new Request("https://x.dev")), null);
});

Deno.test("ipBloqueado sem IP nao consulta o banco", async () => {
  const { cliente, chamadas } = clienteFalso({});
  assertEquals(await ipBloqueado(cliente, null), false);
  assertEquals(chamadas.length, 0);
});

Deno.test("ipBloqueado libera IP que nao esta na lista", async () => {
  const { cliente, chamadas } = clienteFalso({
    is_ip_blocked: { data: false, error: null },
  });
  assertEquals(await ipBloqueado(cliente, "1.2.3.4"), false);
  assertEquals(chamadas, ["is_ip_blocked"]);
});

Deno.test("ipBloqueado bloqueia IP listado e fora da whitelist", async () => {
  const { cliente, chamadas } = clienteFalso({
    is_ip_blocked: { data: true, error: null },
    is_ip_whitelisted: { data: false, error: null },
  });
  assertEquals(await ipBloqueado(cliente, "1.2.3.4"), true);
  assertEquals(chamadas, ["is_ip_blocked", "is_ip_whitelisted"]);
});

Deno.test("ipBloqueado libera IP listado que esta na whitelist", async () => {
  const { cliente } = clienteFalso({
    is_ip_blocked: { data: true, error: null },
    is_ip_whitelisted: { data: true, error: null },
  });
  assertEquals(await ipBloqueado(cliente, "1.2.3.4"), false);
});

Deno.test("ipBloqueado falha aberto quando is_ip_blocked da erro", async () => {
  const { cliente } = clienteFalso({
    is_ip_blocked: { data: null, error: { message: "timeout" } },
  });
  assertEquals(await ipBloqueado(cliente, "1.2.3.4"), false);
});

Deno.test("ipBloqueado mantem bloqueio quando a whitelist da erro", async () => {
  const { cliente } = clienteFalso({
    is_ip_blocked: { data: true, error: null },
    is_ip_whitelisted: { data: null, error: { message: "timeout" } },
  });
  assertEquals(await ipBloqueado(cliente, "1.2.3.4"), true);
});
