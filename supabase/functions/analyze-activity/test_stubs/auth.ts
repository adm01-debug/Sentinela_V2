import { state } from "./db.ts";

export async function requireUserOrServiceRole(req: Request) {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization") ?? "";
  if (!state.authenticated || !header.startsWith("Bearer ")) {
    throw new Error("Missing authorization header");
  }
  if (state.serviceRole) return { user: null, isServiceRole: true };
  return { user: { id: state.userId, email: "admin@empresa.com" }, isServiceRole: false };
}

export async function callerCompanyScope(
  _admin: unknown,
  ctx: { user: { id: string } | null; isServiceRole: boolean }
): Promise<string | null> {
  if (ctx.isServiceRole || !ctx.user) return null;
  return state.companyId
    ? `company_id.is.null,company_id.eq.${state.companyId}`
    : "company_id.is.null";
}

export function withCompanyScope<T>(query: T, scope: string | null): T {
  if (!scope) return query;
  return (query as unknown as { or: (filter: string) => T }).or(scope);
}
export async function callerCompanyId(
  _admin: unknown,
  ctx: { user: { id: string } | null; isServiceRole: boolean }
): Promise<string | null> {
  if (ctx.isServiceRole || !ctx.user) return null;
  return state.companyId;
}
export function companyScope(companyId: string | null | undefined): string {
  return companyId ? `company_id.is.null,company_id.eq.${companyId}` : "company_id.is.null";
}
