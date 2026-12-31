import { assert } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { ativarBanco, criarBanco, esperarIpBloqueado } from "../_shared/test_supabase/teste_ip_block.ts";

type Rpc = (n: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;

function preparar(rpc: Rpc) {
  Deno.env.set("SUPABASE_URL", "http://localhost");
  const { banco, chamadas } = criarBanco({}, rpc);
  ativarBanco(banco);
  return chamadas;
}

function postar(ip = "203.0.113.10") {
  return new Request("http://localhost/ingest-collaboration-event", {
    method: "POST",
    headers: { "content-type": "application/json", "x-connector-token": "tok-teste", "x-forwarded-for": ip },
    body: JSON.stringify({ events: [] }),
  });
}

function rpcBloqueia(): Rpc {
  return (nome) => {
    if (nome === "is_ip_blocked") return Promise.resolve({ data: true, error: null });
    return Promise.resolve({ data: [], error: null });
  };
}

function rpcComErro(): Rpc {
  return (nome) => {
    if (nome === "is_ip_blocked") return Promise.resolve({ data: null, error: { message: "rpc fora" } });
    return Promise.resolve({ data: [], error: null });
  };
}

Deno.test("ingest-collaboration-event: IP bloqueado recusa com 403 IP_BLOCKED", async () => {
  const chamadas = preparar(rpcBloqueia());
  const { handleRequest } = await import("./index.ts");
  const res = await handleRequest(postar());
  await esperarIpBloqueado(res, chamadas);
});

Deno.test("ingest-collaboration-event: erro da RPC de IP segue adiante (falha aberta)", async () => {
  const chamadas = preparar(rpcComErro());
  const { handleRequest } = await import("./index.ts");
  const res = await handleRequest(postar());
  assert(chamadas.includes("is_ip_blocked"), "deveria consultar is_ip_blocked");
  assert(res.status !== 403, "erro da RPC nao pode virar 403; veio " + res.status);
});
