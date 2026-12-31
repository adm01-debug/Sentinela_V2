import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { ativarBanco, criarBanco, esperarIpBloqueado } from "../_shared/test_supabase/teste_ip_block.ts";

const originalFetch = globalThis.fetch;
const originalEnv = Deno.env.get("SUPABASE_URL");

function postar(corpo: unknown, ip = "203.0.113.10") {
  return new Request("http://localhost/upload-recording-chunk", {
    method: "POST",
    headers: { "content-type": "application/json", "x-agent-key": "chave-teste", "x-forwarded-for": ip },
    body: JSON.stringify(corpo),
  });
}

function corpo() {
  return {
    sequence: 1,
    started_at: new Date().toISOString(),
    chunk_base64: "AAAA",
  };
}

function preparar(rpc: (n: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>) {
  Deno.env.set("SUPABASE_URL", "http://localhost");
  const { banco, chamadas } = criarBanco({ agent_keys: { data: { id: "k1", company_id: "c1" }, error: null } }, rpc);
  ativarBanco(banco);
  return chamadas;
}

function rpcBloqueia(): (n: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }> {
  return (nome) => {
    if (nome === "is_ip_blocked") return Promise.resolve({ data: true, error: null });
    if (nome === "is_ip_whitelisted") return Promise.resolve({ data: false, error: null });
    if (nome === "is_ip_whitelisted_rate_limit") return Promise.resolve({ data: false, error: null });
    return Promise.resolve({ data: [], error: null });
  };
}

function rpcComErro(): (n: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }> {
  return (nome) => {
    if (nome === "is_ip_blocked") return Promise.resolve({ data: null, error: { message: "rpc fora" } });
    return Promise.resolve({ data: [], error: null });
  };
}

Deno.test("upload-recording-chunk: IP bloqueado recusa com 403 IP_BLOCKED", async () => {
  const chamadas = preparar(rpcBloqueia());
  try {
    const { handleRequest } = await import("./index.ts");
    const res = await handleRequest(postar(corpo()));
    await esperarIpBloqueado(res, chamadas);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalEnv === undefined) Deno.env.delete("SUPABASE_URL"); else Deno.env.set("SUPABASE_URL", originalEnv);
  }
});

Deno.test("upload-recording-chunk: erro da RPC de IP segue adiante (falha aberta)", async () => {
  const chamadas = preparar(rpcComErro());
  try {
    const { handleRequest } = await import("./index.ts");
    const res = await handleRequest(postar(corpo()));
    assert(chamadas.includes("is_ip_blocked"), "deveria consultar is_ip_blocked");
    assert(res.status !== 403, "erro da RPC nao pode virar 403; veio " + res.status);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalEnv === undefined) Deno.env.delete("SUPABASE_URL"); else Deno.env.set("SUPABASE_URL", originalEnv);
  }
});
