// Banco em memoria que imita a parte do supabase-js usada pela edge
// admin-remove-user. Nenhuma rede, nenhuma credencial.

export type Row = Record<string, unknown>;
export type Call = {
  table: string;
  op: "select" | "insert" | "delete";
  filters: Array<[string, unknown]>;
  payload?: Row;
};

export const state: {
  tables: Record<string, Row[]>;
  /** Aceita o nome antigo (`company`) e o novo (`companyId`). */
  company: string | null;
  companyId?: string | null;
  authenticated: boolean;
  calls: Call[];
  adminId: string;
  deleteUserError: string | null;
  deletedUsers: string[];
} = {
  tables: {},
  company: null,
  authenticated: true,
  calls: [],
  adminId: "admin-1",
  deleteUserError: null,
  deletedUsers: [],
};

export function resetState(seed: Record<string, Row[]>) {
  state.tables = seed;
  state.company = "company-1";
  state.companyId = undefined;
  state.authenticated = true;
  state.calls = [];
  state.adminId = "admin-1";
  state.deleteUserError = null;
  state.deletedUsers = [];
}

function matches(row: Row, filters: Array<[string, unknown]>) {
  return filters.every(([column, value]) => String(row[column] ?? "") === String(value ?? ""));
}

function query(table: string) {
  const filters: Array<[string, unknown]> = [];
  const builder: Record<string, unknown> = {
    select() {
      return builder;
    },
    eq(column: string, value: unknown) {
      filters.push([column, value]);
      return builder;
    },
    neq(column: string, value: unknown) {
      filters.push([`neq:${column}`, value]);
      return builder;
    },
    in(column: string, values: unknown[]) {
      filters.push([`in:${column}`, values]);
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
    delete() {
      return {
        eq(column: string, value: unknown) {
          const all: Array<[string, unknown]> = [...filters, [column, value]];
          state.calls.push({ table, op: "delete", filters: all });
          state.tables[table] = (state.tables[table] ?? []).filter((row) => !matches(row, all));
          return Promise.resolve({ error: null });
        },
      };
    },
    insert(payload: Row) {
      state.calls.push({ table, op: "insert", filters: [], payload });
      state.tables[table] = [...(state.tables[table] ?? []), payload];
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
      Promise.resolve({ data: fn === "get_user_company_id" ? state.company : null, error: null }),
    auth: {
      getUser: () =>
        Promise.resolve(
          state.authenticated
            ? { data: { user: { id: state.adminId, email: "admin@empresa.com" } }, error: null }
            : { data: { user: null }, error: { message: "invalid token" } }
        ),
      admin: {
        // `_shared/auth.ts` faz um probe com listUsers para descobrir o papel.
        listUsers: () => Promise.resolve({ data: { users: [] }, error: null }),
        deleteUser: (id: string) => {
          if (state.deleteUserError) {
            return Promise.resolve({ error: { message: state.deleteUserError } });
          }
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
