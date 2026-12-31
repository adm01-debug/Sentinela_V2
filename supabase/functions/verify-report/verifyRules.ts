/**
 * Regras do portal publico de verificacao de relatorio.
 *
 * Defeito encontrado na execucao:
 *
 * - **A cota era por header, nao por cliente.** `x-forwarded-for` era usado
 *   inteiro (`"ip1, ip2, ip3"`) e o primeiro item e o que o **cliente** manda.
 *   Duas consequencias: quem queria varrer identificadores trocava o header a
 *   cada requisicao e nunca batia no limite de 20/min; e o mesmo cliente atras
 *   de proxy com cadeia variavel ganhava cota nova sem querer. Agora vale o IP
 *   mais confiavel da cadeia (`x-real-ip` do gateway, senao o ULTIMO item do
 *   `x-forwarded-for`, que e o acrescentado pelo proxy mais proximo).
 */

/** Extrai o IP do cliente do jeito menos forjavel disponivel. */
export function ipDoCliente(cabecalhos: {
  realIp?: string | null;
  forwardedFor?: string | null;
}): string {
  const real = (cabecalhos.realIp ?? "").trim();
  if (real) return normalizarIp(real);

  const cadeia = (cabecalhos.forwardedFor ?? "")
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  // O ultimo item foi acrescentado pelo proxy do provedor; os anteriores
  // vieram do cliente e podem ser qualquer coisa.
  const ultimo = cadeia[cadeia.length - 1] ?? "";
  return ultimo ? normalizarIp(ultimo) : "unknown";
}

/** Remove porta e normaliza IPv6 mapeado, para a cota nao variar por formato. */
export function normalizarIp(valor: string): string {
  let t = valor.trim().toLowerCase();
  if (!t) return "unknown";
  // "2001:db8::1" e "[2001:db8::1]:443" sao o mesmo cliente.
  const comColchete = t.match(/^\[([^\]]+)\](?::\d+)?$/);
  if (comColchete) return comColchete[1];
  // IPv4 com porta: "1.2.3.4:5678".
  const comPorta = t.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
  if (comPorta) return comPorta[1];
  t = t.replace(/^::ffff:/, "");
  return t.slice(0, 64);
}

/** Chave da cota: o IP nunca vira string vazia. */
export function chaveDaCota(cabecalhos: {
  realIp?: string | null;
  forwardedFor?: string | null;
}): string {
  return ipDoCliente(cabecalhos) || "unknown";
}
