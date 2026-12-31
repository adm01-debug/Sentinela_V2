// Regras do upload de trecho de gravacao. Ficam fora do handler porque cada uma
// decide se um arquivo entra ou nao na evidencia da empresa, e porque a ordem
// entre elas e o que impede abuso de memoria.
//
// Teto de 12 MB por trecho: 60s de webm VP8 a ~1.5 Mbps com folga.

export const MAX_CHUNK_BYTES = 12 * 1024 * 1024;

// Base64 cresce 4/3 e o padding e implicito: um trecho de 12 MB chega como
// ~16 MB de texto. Checar o texto ANTES de decodificar evita alocar gigabytes
// na memoria da funcao para depois recusar.
export function maxBase64Length(maxBytes: number = MAX_CHUNK_BYTES): number {
  return Math.ceil(maxBytes / 3) * 4;
}

export type RecusaBase64 = "grande_demais" | "invalido" | "vazio";

export interface Decodificado {
  ok: true;
  bytes: Uint8Array<ArrayBuffer>;
}

export type ResultadoDecodificacao = Decodificado | { ok: false; motivo: RecusaBase64 };

// Aceita o padrao de base64 com padding e o RFC 4648 (sem padding, usado por
// alguns clientes). Rejeita URL-safe (- e _): o contentor guarda binario puro,
// e aceitar os dois alfabetos deixaria passar conteudo que nao e o que o cliente
// declarou.
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

export function decodificarChunk(
  valor: unknown,
  maxBytes: number = MAX_CHUNK_BYTES
): ResultadoDecodificacao {
  if (typeof valor !== "string" || valor.length === 0) return { ok: false, motivo: "vazio" };

  // Antes de qualquer atob: o teto em texto barra o payload gigante sem aloca-lo.
  if (valor.length > maxBase64Length(maxBytes)) return { ok: false, motivo: "grande_demais" };

  if (!BASE64_RE.test(valor)) return { ok: false, motivo: "invalido" };

  let binario: string;
  try {
    binario = atob(valor);
  } catch {
    return { ok: false, motivo: "invalido" };
  }

  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);

  // Depois de decodificar, confere o tamanho real: base64 valido ainda pode
  // passar do teto em bytes quando o teto de texto foi calculado com folga.
  if (bytes.byteLength === 0) return { ok: false, motivo: "vazio" };
  if (bytes.byteLength > maxBytes) return { ok: false, motivo: "grande_demais" };

  return { ok: true, bytes };
}

export function statusDaRecusa(motivo: RecusaBase64): number {
  return motivo === "invalido" ? 422 : 413;
}

export function statusDoChecksum(divergiu: boolean): number {
  return divergiu ? 422 : 200;
}

// Comparacao insensivel a caixa: alguns clientes mandam SHA-256 em maiusculas.
export function checksumConfere(esperado: string | undefined, calculado: string): boolean {
  if (!esperado) return true;
  return esperado.toLowerCase() === calculado.toLowerCase();
}
