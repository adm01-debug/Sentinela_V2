/**
 * Regras do mcp-query, separadas do handler para poderem ser provadas sem
 * subir servidor HTTP.
 */

/** Limite que o chamador pode pedir quando nao informa `limit`. */
export const LIMITE_PADRAO = 100;

/**
 * Teto do que um chamador pode pedir.
 *
 * A service_role ignora RLS, entao `limit` arbitrario e uma varredura
 * ilimitada de qualquer tabela. 10k linhas e o bastante para automacao e
 * cabe na memoria da function.
 */
export const LIMITE_MAXIMO = 10_000;

const DESTRUTIVO = /\b(DROP|TRUNCATE|ALTER\s+SYSTEM|RESET\s+ALL)\b/i;
const SELECT_OU_WITH = /^\s*(SELECT|WITH)\b/i;

/**
 * Normaliza o `limit` vindo do JSON.
 *
 * `Number(x) || LIMITE_PADRAO` (o que existia antes) transforma `null`, `0` e
 * `""` em 100, mas deixa passar `-5` (vira `LIMIT -5` no SQL, erro de sintaxe)
 * e `1e9` (varredura ilimitada). Qualquer coisa que nao seja inteiro positivo
 * cai no padrao; acima do teto e truncado.
 */
export function limitEfetivo(bruto: unknown): number {
  const n = Number(bruto);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < 1) return LIMITE_PADRAO;
  return Math.min(n, LIMITE_MAXIMO);
}

export function ehDestrutiva(sql: string): boolean {
  return DESTRUTIVO.test(sql);
}

/** O teto so entra em SELECT/WITH e so quando o SQL ainda nao tem LIMIT. */
export function aplicaLimite(sql: string): boolean {
  return SELECT_OU_WITH.test(sql) && !/\blimit\b/i.test(sql);
}

/** Monta o SQL final aplicando o teto quando cabivel. */
export function comLimite(sql: string, lim: number): string {
  return aplicaLimite(sql) ? `${sql} LIMIT ${limitEfetivo(lim)}` : sql;
}
