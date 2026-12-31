type G = { __bancoFalso?: unknown };

export type SupabaseClient = Record<string, unknown>;

export function createClient(..._args: unknown[]): SupabaseClient {
  const banco = (globalThis as unknown as G).__bancoFalso;
  if (!banco) throw new Error("banco falso nao configurado");
  return banco as SupabaseClient;
}
