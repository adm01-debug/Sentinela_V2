// O painel de seguranca (src/components/BlockedIPsPanel.tsx) grava em
// `blocked_ips` e o banco ja tem `is_ip_blocked`/`is_ip_whitelisted`, mas
// nenhuma edge consultava essas funcoes: o admin bloqueava um IP e a coleta
// continuava aceitando os dados dele. Este modulo e o ponto unico de consulta.

/**
 * So o que este modulo usa do cliente Supabase: a chamada de RPC. Tipar pelo
 * uso deixa o teste montar um duble sem precisar do cliente inteiro.
 */
export type ClienteRpc = {
  rpc(
    nome: string,
    args?: Record<string, unknown>
  ): PromiseLike<{ data: unknown; error: { message: string } | null }>;
};

/** Extrai o IP de origem dos cabecalhos do gateway. */
export function ipDaRequisicao(req: Request): string | null {
  const bruto =
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-real-ip") ??
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0];
  const ip = (bruto ?? "").trim();
  return /^[0-9a-f.:]{3,45}$/.test(ip) ? ip : null;
}

/**
 * `true` quando o IP esta bloqueado e nao esta na whitelist.
 *
 * Falha aberta (devolve `false`) em erro de RPC, igual ao rate limit em
 * `rateLimiting.ts`: indisponibilidade do banco nao pode derrubar a coleta
 * inteira. A whitelist so e consultada quando o bloqueio da positivo, para
 * manter o caminho feliz em uma unica ida ao banco.
 */
export async function ipBloqueado(supabase: ClienteRpc, ip: string | null): Promise<boolean> {
  if (!ip) return false;

  try {
    const { data: bloqueado, error } = await supabase.rpc("is_ip_blocked", {
      p_ip_address: ip,
    });
    if (error) {
      console.error("ipGuard: is_ip_blocked falhou", error.message);
      return false;
    }
    if (bloqueado !== true) return false;

    const { data: naWhitelist, error: erroWhitelist } = await supabase.rpc("is_ip_whitelisted", {
      p_ip_address: ip,
    });
    if (erroWhitelist) {
      console.error("ipGuard: is_ip_whitelisted falhou", erroWhitelist.message);
      // Bloqueio ja confirmado; sem conseguir ler a whitelist, mantem o bloqueio.
      return true;
    }
    return naWhitelist !== true;
  } catch (err) {
    console.error("ipGuard: erro inesperado", err);
    return false;
  }
}
