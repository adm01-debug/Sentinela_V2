import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";

export type Rpc = (nome: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;

export function criarBanco(tabelas: Record<string, { data: unknown; error: unknown }>, rpc: Rpc) {
  const chamadas: string[] = [];
  const banco = {
    from: (t: string) => {
      const alvo = tabelas[t] ?? { data: null, error: null };
      const b: Record<string, unknown> = {};
      for (const m of ["select", "eq", "is", "order", "limit", "update", "delete"]) b[m] = () => b;
      b.maybeSingle = () => Promise.resolve(alvo);
      b.single = () => Promise.resolve(alvo);
      b.insert = () => Promise.resolve({ data: null, error: null });
      b.then = (ok: (v: unknown) => unknown, fail?: (e: unknown) => unknown) => Promise.resolve(alvo).then(ok, fail);
      return b;
    },
    rpc: (nome: string, args?: Record<string, unknown>) => {
      chamadas.push(nome);
      return rpc(nome, args);
    },
    auth: { getUser: () => Promise.resolve({ data: { user: null }, error: null }) },
  };
  return { banco, chamadas };
}

export function ativarBanco(banco: unknown) {
  (globalThis as unknown as { __bancoFalso?: unknown }).__bancoFalso = banco;
}

export async function esperarIpBloqueado(res: Response, chamadas: string[]) {
  assertEquals(res.status, 403);
  const corpo = await res.json();
  assertEquals(corpo.code, "IP_BLOCKED");
  assert(chamadas.includes("is_ip_blocked"), "deveria consultar is_ip_blocked");
}
