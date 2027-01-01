/**
 * Link individual de aceite de politica, enviado por e-mail para quem nao tem
 * push (E059).
 *
 * Assinatura HMAC-SHA-256 sobre `employee_id`, `policy_id` e prazo de validade.
 * O token e autossuficiente de proposito: a edge que emite (service_role) e a
 * que confere (rota publica, sem login) nao compartilham banco de sessoes, e a
 * tabela `policy_acknowledgments` nao pode guardar link pendente sem expor quem
 * ainda nao assinou (o SELECT dela e admin-only).
 */

export const ACK_LINK_TTL_DAYS = 14;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface PayloadDoLink {
  funcionario: string;
  politica: string;
  /** epoch em segundos */
  expira: number;
}

export interface LinkDecodificado extends PayloadDoLink {
  assinatura: string;
}

function b64url(bytes: Uint8Array): string {
  let binario = "";
  for (const byte of bytes) binario += String.fromCharCode(byte);
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function deB64url(texto: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(texto)) return null;
  const base64 = texto.replace(/-/g, "+").replace(/_/g, "/");
  try {
    const binario = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const bytes = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

/** Mesma sequencia de bytes nos dois lados: campos separados por `|`. */
function mensagemCanonica(payload: PayloadDoLink): ArrayBuffer {
  const texto = `aceite-politica|${payload.funcionario}|${payload.politica}|${payload.expira}`;
  return new TextEncoder().encode(texto).buffer as ArrayBuffer;
}

async function chaveHmac(segredo: string): Promise<CryptoKey> {
  return await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(segredo),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

export async function assinarLink(payload: PayloadDoLink, segredo: string): Promise<string> {
  const bruto = new Uint8Array(
    await crypto.subtle.sign("HMAC", await chaveHmac(segredo), mensagemCanonica(payload))
  );
  return `${payload.funcionario}.${payload.politica}.${payload.expira}.${b64url(bruto)}`;
}

/**
 * Devolve o pedido quando o token esta integro e dentro do prazo, ou `null`.
 * Token alterado, segredo errado, campo fora do formato e link vencido caem no
 * mesmo `null`: o chamador responde 401 e nao grava nada.
 */
export async function lerLink(
  token: string | null | undefined,
  segredo: string,
  agora: number
): Promise<PayloadDoLink | null> {
  if (!token || !segredo) return null;
  const partes = token.split(".");
  if (partes.length !== 4) return null;
  const [funcionario, politica, expiraTexto, assinatura] = partes;
  if (!UUID.test(funcionario) || !UUID.test(politica)) return null;
  if (!/^\d{1,12}$/.test(expiraTexto)) return null;
  const expira = Number(expiraTexto);
  const bytes = deB64url(assinatura);
  if (!bytes || bytes.length !== 32) return null;

  const esperado = new Uint8Array(
    await crypto.subtle.sign(
      "HMAC",
      await chaveHmac(segredo),
      mensagemCanonica({ funcionario, politica, expira })
    )
  );
  // Comparacao em tempo constante: XOR acumulado em vez de quebra no primeiro
  // byte diferente.
  let diferenca = 0;
  for (let i = 0; i < esperado.length; i += 1) diferenca |= esperado[i] ^ bytes[i];
  if (diferenca !== 0) return null;
  if (expira * 1000 <= agora) return null;
  return { funcionario, politica, expira };
}

export interface DestinoDoAviso {
  email: string | null;
  /** `true` quando encontramos o login do funcionario (user_id). */
  temLogin: boolean;
  /** `true` quando o login tem assinatura de push no navegador. */
  temPush: boolean;
}

export type CanalDoAviso = "push" | "email" | "sem_canal" | "sem_email";

/**
 * Quem recebe o que. Push tem precedencia: o funcionario ja escolheu ser
 * avisado pelo aparelho e o link por e-mail fica como plano B.
 */
export function canalDoAviso(destino: DestinoDoAviso): CanalDoAviso {
  if (destino.temLogin && destino.temPush) return "push";
  if (destino.email) return "email";
  return destino.temLogin ? "sem_canal" : "sem_email";
}

export interface ContagemDeCanais {
  push: number;
  email: number;
  sem_canal: number;
  sem_email: number;
}

/** Contagem que a tela mostra depois do envio (E059, item 4 do escopo). */
export function contarCanais(canais: CanalDoAviso[]): ContagemDeCanais {
  const total: ContagemDeCanais = { push: 0, email: 0, sem_canal: 0, sem_email: 0 };
  for (const canal of canais) total[canal] += 1;
  return total;
}
