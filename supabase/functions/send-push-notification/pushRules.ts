/**
 * Regras do send-push-notification, separadas do handler para poderem ser
 * provadas sem subir servidor HTTP.
 */

export const MAX_AUTH_USERS_PAGES = 5;
export const AUTH_USERS_PER_PAGE = 1000;

/**
 * Quem pode mandar push para fora de si.
 *
 * O enum `public.app_role` tem variantes em maiuscula; por isso os dois.
 */
export const ELEVATED_ROLES = ["admin", "Admin", "Manager"] as const;

/** RFC 8030: topic aceita [A-Za-z0-9-_] com ate 32 caracteres. */
const TOPIC_PATTERN = /^[A-Za-z0-9_-]{1,32}$/;

export function tagValida(tag: string | null | undefined): string | undefined {
  return tag && TOPIC_PATTERN.test(tag) ? tag : undefined;
}

/** E-mail de employee normalizado; vazio vira null. */
export function emailNormalizado(bruto: unknown): string | null {
  if (typeof bruto !== "string") return null;
  const e = bruto.toLowerCase().trim();
  return e || null;
}

/** Conjunto de e-mails que precisam ser resolvidos em user_id. */
export function emailsProcurados(employees: Array<{ email?: unknown }> | null): Set<string> {
  const out = new Set<string>();
  for (const employee of employees ?? []) {
    const e = emailNormalizado(employee?.email);
    if (e) out.add(e);
  }
  return out;
}

/** Deve encerrar a paginacao de auth.users? */
export function fimDaPaginacao(pagina: number, achados: number, alvo: number): boolean {
  if (pagina >= MAX_AUTH_USERS_PAGES) return true;
  return achados >= alvo;
}

export interface PedidoComoChamador {
  alvoEhSoEleMesmo: boolean;
  temPapelElevado: boolean;
}

/**
 * Pode disparar push para este alvo?
 *
 * A regra ANTES era: ser atendido quando `targetUserIds` existe e todo ele e o
 * proprio chamador, OU quando o chamador tem papel elevado. Ficavam de fora os
 * caminhos que NAO passam por `targetUserIds`:
 *
 *   device_id nulo + user_ids [] + device_tokens ["<token de outra pessoa>"]
 *
 * que nao sao "so ele mesmo" (lista vazia) e iam direto para o FCM com a
 * service_role, sem checar papel nenhum. Qualquer usuario autenticado
 * disparava notificacao push para qualquer aparelho cujo token soubesse, e o
 * proprio token do app e visivel na instalacao.
 *
 * Regra correta: so admin/gerente alcanca qualquer aparelho; o usuario comum
 * manda push apenas para aparelhos dele.
 */
export function podeDisparar(pedido: PedidoComoChamador, temAlvoForaDeSi: boolean): boolean {
  if (!temAlvoForaDeSi) return true;
  return pedido.temPapelElevado;
}

/**
 * Decide se o pedido alcanca alguem alem do chamador.
 *
 * `device_tokens` e `device_id` sao caminhos para aparelho, nao para pessoa:
 * qualquer um deles presente e "fora de si" ate a checagem de empresa
 * confirmar que o aparelho e do chamador.
 */
export function alcancaTerceiros(entrada: {
  targetUserIds: readonly string[];
  callerId: string;
  deviceTokens: readonly string[];
  deviceId: string | null | undefined;
}): boolean {
  const algumUsuarioForaDeSi = entrada.targetUserIds.some((id) => id !== entrada.callerId);
  return algumUsuarioForaDeSi || entrada.deviceTokens.length > 0 || Boolean(entrada.deviceId);
}

/**
 * Identificador do rate limit.
 *
 * Era `x-forwarded-for || "unknown"`: header ausente juntava TODO mundo na
 * mesma cota (`unknown`) e header forjado dava cota nova por requisicao. O
 * usuario autenticado e estavel; IP fica como fallback para service_role.
 */
/**
 * IP do cliente a partir dos cabecalhos do gateway.
 *
 * O **primeiro** item de `x-forwarded-for` e o que o proprio cliente manda:
 * como chave de cota ele dava cota nova a cada requisicao (o rate limit nao
 * existia na pratica) e, em edges de admin, deixava todo mundo atras do mesmo
 * NAT dividindo o limite. A ordem correta e `x-real-ip` do gateway e, na falta
 * dele, o **ultimo** item da cadeia (o que o proxy do provedor acrescentou).
 */
export function ipDoCliente(headers: Headers): string {
  const real = (headers.get("x-real-ip") ?? "").trim();
  if (real) return normalizarIp(real);
  const cadeia = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((parte) => parte.trim())
    .filter(Boolean);
  if (cadeia.length) return normalizarIp(cadeia[cadeia.length - 1]);
  return "unknown";
}

/** Tira porta IPv4, `[ipv6]:porta` e prefixo `::ffff:`. */
export function normalizarIp(valor: string): string {
  let ip = valor.trim();
  if (!ip) return "unknown";
  if (ip.startsWith("[")) {
    const fim = ip.indexOf("]");
    if (fim > 0) ip = ip.slice(1, fim);
  } else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(ip)) {
    ip = ip.slice(0, ip.lastIndexOf(":"));
  }
  if (ip.toLowerCase().startsWith("::ffff:")) ip = ip.slice(7);
  return ip || "unknown";
}

export function identificadorDeLimite(
  userId: string | null | undefined,
  forwardedFor: string | null | Headers
): string {
  if (userId) return `user:${userId}`;
  if (forwardedFor instanceof Headers) return `ip:${ipDoCliente(forwardedFor)}`;
  // Chamador antigo: so o cabecalho. O primeiro item e do cliente, entao vale o ultimo.
  const partes = (forwardedFor ?? "")
    .split(",")
    .map((parte) => parte.trim())
    .filter(Boolean);
  return `ip:${partes.length ? normalizarIp(partes[partes.length - 1]) : "unknown"}`;
}
