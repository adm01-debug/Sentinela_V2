/**
 * Regras puras de retencao usadas pela rotina de expurgo.
 *
 * Ficam fora do `index.ts` para poderem ser provadas sem subir a edge: um
 * erro aqui apaga dado de cliente antes da hora, e isso nao e reversivel.
 */

export interface RetentionPolicy {
  company_id: string | null;
  retention_days: number;
}

/** Data de corte ISO a partir da qual o registro e considerado vencido. */
export function cutoffIso(retentionDays: number, now: number = Date.now()): string {
  return new Date(now - retentionDays * 86_400_000).toISOString();
}

/**
 * Separa as politicas cadastradas entre a global e as especificas por empresa.
 *
 * Regra de negocio: `company_id IS NULL` e a politica global. Empresa que tem
 * politica propria usa a dela — a global nunca se aplica por cima.
 */
export function splitPolicies(
  policies: RetentionPolicy[] | null | undefined,
  defaultDays: number
): { globalDays: number; perCompany: RetentionPolicy[] } {
  const list = policies ?? [];
  const globalDays = list.find((p) => p.company_id === null)?.retention_days ?? defaultDays;
  const perCompany = list.filter((p) => p.company_id !== null);
  return { globalDays, perCompany };
}

/**
 * Filtro PostgREST do expurgo global: pega todo mundo MENOS as empresas que
 * ja foram tratadas pela politica propria. Sem ele, uma empresa com retencao
 * longa teria dado apagado pela regra global mais curta.
 *
 * Retorna `null` quando nao ha exclusao a fazer.
 */
export function globalCompanyFilter(perCompany: RetentionPolicy[]): string | null {
  const excluded = perCompany.map((p) => p.company_id).filter((id): id is string => id !== null);
  if (excluded.length === 0) return null;
  return `company_id.is.null,company_id.not.in.(${excluded.join(",")})`;
}
