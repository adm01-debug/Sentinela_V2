// Regras puras da entrega de webhook: para onde a edge pode ir, com que
// cabecalhos, como assina e o que registrar do outro lado.

export const MAX_TIMEOUT_SEGUNDOS = 30;
export const MAX_RESPOSTA_GUARDADA = 4000;

const ESQUEMAS_PERMITIDOS = new Set(["https:", "http:"]);

/**
 * Faixas que nunca devem ser alcancadas por um webhook cadastrado pelo
 * cliente. A edge roda com service_role numa rede que enxerga o metadata do
 * provedor e os servicos internos: um `url` apontando para 169.254.169.254
 * ou 10.x faz o servidor buscar credencial em nome do usuario (SSRF).
 */
export function ehEnderecoInterno(host: string): boolean {
  const limpo = host.replace(/^\[|\]$/g, "").toLowerCase();

  if (limpo === "localhost" || limpo.endsWith(".localhost")) return true;
  if (limpo.endsWith(".internal") || limpo.endsWith(".local")) return true;

  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(limpo);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true; // multicast/reservado
    return false;
  }

  if (limpo === "::1" || limpo === "::" || limpo.startsWith("fc") || limpo.startsWith("fd"))
    return true;
  if (limpo.startsWith("fe80")) return true;
  if (limpo.startsWith("::ffff:")) return ehEnderecoInterno(limpo.slice(7));

  return false;
}

/** URL aceita para entrega: http(s), com host publico e sem credencial embutida. */
export function urlDeWebhookValida(url: unknown): boolean {
  if (typeof url !== "string" || url.trim() === "") return false;

  let destino: URL;
  try {
    destino = new URL(url);
  } catch {
    return false;
  }

  if (!ESQUEMAS_PERMITIDOS.has(destino.protocol)) return false;
  if (destino.username || destino.password) return false;
  if (!destino.hostname) return false;

  return !ehEnderecoInterno(destino.hostname);
}

/** Timeout em segundos aceito na configuracao (1..30). */
export function timeoutSeguro(valor: unknown): number {
  const numero = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) return MAX_TIMEOUT_SEGUNDOS;
  return Math.min(Math.round(numero), MAX_TIMEOUT_SEGUNDOS);
}

/**
 * Cabecalhos extras da configuracao.
 *
 * Nunca podem sobrescrever os que a edge assina/identifica (assinatura, evento
 * ou id de entrega): webhook cadastrado pelo cliente forjaria a origem.
 */
export function cabecalhosDaConfiguracao(extras: unknown): Record<string, string> {
  const resultado: Record<string, string> = {};
  if (!extras || typeof extras !== "object" || Array.isArray(extras)) return resultado;

  for (const [chave, valor] of Object.entries(extras as Record<string, unknown>)) {
    const nome = chave.trim();
    if (!nome || typeof valor !== "string") continue;
    // caracteres de controle quebrariam o cabecalho HTTP
    if (/[\r\n]/.test(nome) || /[\r\n]/.test(valor)) continue;
    const normalizado = nome.toLowerCase();
    if (normalizado.startsWith("x-webhook-")) continue;
    if (normalizado === "content-type") continue;
    if (normalizado === "host" || normalizado === "content-length") continue;
    resultado[nome] = valor;
  }

  return resultado;
}

/** Assinatura HMAC-SHA256 do corpo em hexadecimal, formato esperado pelo receptor. */
export async function assinarCorpo(segredo: string, corpo: string): Promise<string> {
  const encoder = new TextEncoder();
  const chave = await crypto.subtle.importKey(
    "raw",
    encoder.encode(segredo),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const assinatura = await crypto.subtle.sign("HMAC", chave, encoder.encode(corpo));
  return Array.from(new Uint8Array(assinatura))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Corpo da resposta do outro lado, cortado para nao inflar o log. */
export function respostaParaLog(texto: string | null): string | null {
  if (texto === null || texto === undefined) return null;
  if (texto.length <= MAX_RESPOSTA_GUARDADA) return texto;
  return `${texto.slice(0, MAX_RESPOSTA_GUARDADA)}...[truncado]`;
}

/** O evento foi assinado por esta configuracao? */
export function eventoAssinado(eventos: unknown, eventType: string): boolean {
  return Array.isArray(eventos) && eventos.includes(eventType);
}

/** Vale a pena tentar de novo? */
export function deveTentarDeNovo(status: number, tentativa: number, maximo: number): boolean {
  if (status >= 400 && status < 500 && status !== 408 && status !== 429) return false;
  return tentativa < maximo;
}
