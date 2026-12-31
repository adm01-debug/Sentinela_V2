// Banco em memoria que imita a parte do supabase-js usada pela edge
// admin-invite-user (auth.admin.inviteUserByEmail/deleteUser, user_roles,
// user_companies, profiles). Nenhuma rede, nenhuma credencial.

export type Row = Record<string, unknown>;
export type Call = {
  table: string;
  op: "select" | "insert" | "upsert" | "update";
  filters: Array<[string, unknown]>;
  payload?: Row;
};

export const state: {
  tables: Record<string, Row[]>;
  companyId: string | null;
  authenticated: boolean;
  calls: Call[];
  adminId: string;
  inviteError: string | null;
  inviteRoleError: string | null;
  linkError: string | null;
  triggerError: string | null;
  invited: Array<{ email: string; id: string }>;
  deletedUsers: string[];
} = {
  tables: {},
  companyId: null,
  authenticated: true,
  calls: [],
  adminId: "admin-1",
  inviteError: null,
  inviteRoleError: null,
  linkError: null,
  triggerError: null,
  invited: [],
  deletedUsers: [],
};

let seq = 0;

export function resetState(seed: Record<string, Row[]>) {
  state.tables = seed;
  state.companyId = "company-1";
  state.authenticated = true;
  state.calls = [];
  state.adminId = "admin-1";
  state.inviteError = null;
  state.inviteRoleError = null;
  state.linkError = null;
  state.invited = [];
  state.deletedUsers = [];
  seq = 0;
}

function matches(row: Row, filters: Array<[string, unknown]>) {
  return filters.every(([column, value]) => String(row[column] ?? "") === String(value ?? ""));
}

// Chaves unicas que o insert comum do Postgres recusa (e o upsert ignora).
const UNIQUES: Record<string, string[][]> = {
  user_roles: [["user_id", "role"]],
  user_companies: [["user_id", "company_id"]],
};

// Imita o gatilho `handle_new_user`: ao criar o login grava 'user' em
// user_roles e vincula o convidado a empresa (se o modelador da edge usar a
// mesma coluna), antes de a edge devolver o controle.
function dispararGatilho(id: string) {
  if (state.triggerError) return state.triggerError;
  state.tables.user_roles = [...(state.tables.user_roles ?? []), { user_id: id, role: "user" }];
  if (state.companyId) {
    state.tables.user_companies = [
      ...(state.tables.user_companies ?? []),
      { user_id: id, company_id: state.companyId },
    ];
  }
  return null;
}

function query(table: string) {
  const filters: Array<[string, unknown]> = [];
  const builder: Record<string, unknown> = {
    select() {
      state.calls.push({ table, op: "select", filters: [] });
      return builder;
    },
    eq(column: string, value: unknown) {
      filters.push([column, value]);
      return builder;
    },
    limit() {
      return builder;
    },
    maybeSingle() {
      state.calls.push({ table, op: "select", filters: [...filters] });
      const rows = (state.tables[table] ?? []).filter((row) => matches(row, filters));
      return Promise.resolve({ data: rows[0] ?? null, error: null });
    },
    update(payload: Row) {
      const aplicar = (column: string, value: unknown) => {
        state.calls.push({ table, op: "update", filters: [...filters, [column, value]], payload });
        state.tables[table] = (state.tables[table] ?? []).map((row) =>
          matches(row, [...filters, [column, value]]) ? { ...row, ...payload } : row
        );
        return Promise.resolve({ error: null });
      };
      return { eq: aplicar };
    },
    insert(payload: Row) {
      state.calls.push({ table, op: "insert", filters: [], payload });
      const erro = table === "user_roles" ? state.inviteRoleError : state.linkError;
      if (table === "user_companies" && erro) return Promise.resolve({ error: { message: erro } });
      if (table === "user_roles" && erro) return Promise.resolve({ error: { message: erro } });
      const colunas = UNIQUES[table] ?? [];
      const existentes = state.tables[table] ?? [];
      if (colunas.some((cols) => existentes.some((row) => cols.every((c) => String(row[c] ?? "") === String(payload[c] ?? ""))))) {
        return Promise.resolve({ error: { message: "duplicate key value violates unique constraint" } });
      }
      state.tables[table] = [...existentes, payload];
      return Promise.resolve({ error: null });
    },
    upsert(payload: Row, opcoes?: { onConflict?: string; ignoreDuplicates?: boolean }) {
      const alvo = String(opcoes?.onConflict ?? "").split(",").map((c) => c.trim());
      state.calls.push({ table, op: "upsert", filters: [], payload });
      const erro = table === "user_roles" ? state.inviteRoleError : state.linkError;
      if (erro) return Promise.resolve({ error: { message: erro } });
      const existentes = state.tables[table] ?? [];
      const colide = existentes.some((row) => alvo.every((c) => String(row[c] ?? "") === String(payload[c] ?? "")));
      if (colide) {
        if (opcoes?.ignoreDuplicates) return Promise.resolve({ error: null });
        return Promise.resolve({
          error: { message: "duplicate key value violates unique constraint" },
        });
      }
      state.tables[table] = [...existentes, payload];
      return Promise.resolve({ error: null });
    },
    then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
      state.calls.push({ table, op: "select", filters: [...filters] });
      const rows = (state.tables[table] ?? []).filter((row) => matches(row, filters));
      return Promise.resolve({ data: rows, error: null }).then(resolve, reject);
    },
  };
  return builder;
}

export function createClient() {
  return {
    from: (table: string) => query(table),
    rpc: (fn: string) =>
      Promise.resolve({ data: fn === "get_user_company_id" ? state.companyId : null, error: null }),
    auth: {
      getUser: () =>
        Promise.resolve(
          state.authenticated
            ? { data: { user: { id: state.adminId, email: "admin@empresa.com" } }, error: null }
            : { data: { user: null }, error: { message: "invalid token" } }
        ),
      admin: {
        inviteUserByEmail: (email: string) => {
          if (state.inviteError) {
            return Promise.resolve({ data: null, error: { message: state.inviteError } });
          }
          seq += 1;
          const id = `convidado-${seq}`;
          const erroGatilho = dispararGatilho(id);
          if (erroGatilho) return Promise.resolve({ data: null, error: { message: erroGatilho } });
          state.invited.push({ email, id });
          return Promise.resolve({ data: { user: { id, email } }, error: null });
        },
        // `_shared/auth.ts` faz um probe com listUsers para descobrir o papel.
        listUsers: () => Promise.resolve({ data: { users: [] }, error: null }),
        deleteUser: (id: string) => {
          state.deletedUsers.push(id);
          return Promise.resolve({ error: null });
        },
      },
    },
  };
}

export function inserts(table: string) {
  return state.calls.filter((call) => call.op === "insert" && call.table === table);
}
