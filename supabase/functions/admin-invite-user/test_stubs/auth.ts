import { state } from "./db.ts";

export async function requireUserOrServiceRole(req: Request) {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization") ?? "";
  if (!state.authenticated || !header.startsWith("Bearer ")) {
    throw new Error("Missing authorization header");
  }
  return { user: { id: state.adminId, email: "admin@empresa.com" }, isServiceRole: false };
}

export async function callerCompanyId() {
  return state.companyId ?? state.company;
}
