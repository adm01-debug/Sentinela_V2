export interface ChamadaRpc {
  nome: string;
  args: Record<string, unknown> | undefined;
}

export type Tabelas = Record<string, { data: unknown; error: { message: string } | null }>;

export function criarBancoFalso(inicial: Tabelas = {}) {
  const registrados: Record<string, Tabelas> = {};
  let proximo = 0;
  const chamadas: { cliente: string; rpc: ChamadaRpc[] }[] = [];

  function resolverRpc(nome: string): Promise<{ data: unknown; error: { message: string } | null }> {
    if (nome === "is_ip_blocked") return Promise.resolve({ data: true, error: null });
    if (nome === "is_ip_whitelisted") return Promise.resolve({ data: false, error: null });
    if (nome === "is_ip_whitelisted_rate_limit") return Promise.resolve({ data: false, error: null });
    if (nome === "consume_rate_limit") return Promise.resolve({ data: null, error: { message: "sem balde" } });
    return Promise.resolve({ data: null, error: null });
  }

  function novoCliente(id: string, tabelas: Tabelas) {
    const rpcs: ChamadaRpc[] = [];
    chamadas.push({ cliente: id, rpc: rpcs });
    const responder = (tabela: string) => {
      const alvo = tabelas[tabela] ?? { data: null, error: null };
      const builder: Record<string, unknown> = {};
      builder.select = () => builder;
      builder.eq = () => builder;
      builder.is = () => builder;
      builder.order = () => builder;
      builder.limit = () => builder;
      builder.maybeSingle = () => Promise.resolve(alvo);
      builder.single = () => Promise.resolve(alvo);
      builder.insert = () => Promise.resolve({ data: null, error: null });
      builder.update = () => builder;
      builder.delete = () => builder;
      builder.then = (ok: (v: unknown) => unknown, fail?: (e: unknown) => unknown) =>
        Promise.resolve(alvo).then(ok, fail);
      return builder;
    };
    return {
      rpcs,
      cliente: {
        from: (tabela: string) => responder(tabela),
        rpc: (nome: string, args?: Record<string, unknown>) => {
          rpcs.push({ nome, args });
          return resolverRpc(nome);
        },
        auth: { getUser: () => Promise.resolve({ data: { user: null }, error: null }) },
      },
    };
  }

  function novo(): string {
    const id = "n" + proximo++;
    registrados[id] = inicial;
    return id;
  }

  return { novo, chamadas, __registro: registrados };
}
