// Banco de dados em memoria que imita a parte do supabase-js usada pela edge
// delete-user-data. Nenhuma rede, nenhuma credencial.

export type Row = Record<string, unknown>;
// Colunas reais de employees (src/integrations/supabase/types.ts). Coluna fora
// desta lista faz o PostgREST responder 42703, como em producao.
export const COLUNAS_EMPLOYEES = new Set([
  "avatar_url",
  "company_id",
  "created_at",
  "created_by",
  "department",
  "email",
  "hire_date",
  "id",
  "name",
  "notes",
  "phone",
  "position",
  "status",
  "team_id",
  "updated_at",
]);

export type Call = {
  table: string;
  op: "select" | "count" | "insert" | "delete";
  filters: Array<[string, unknown]>;
  payload?: Row;
};

export const state: {
  tables: Record<string, Row[]>;
  company: string | null;
  authenticated: boolean;
  calls: Call[];
  adminId: string;
  // Tabelas que este projeto nao tem (o repo nao rastreia migrations e a camada
  // particionada pode nao existir): o PostgREST responde erro, nao lista vazia.
  ausentes: Set<string>;
} = {
  tables: {},
  company: null,
  authenticated: true,
  calls: [],
  adminId: "admin-1",
  ausentes: new Set(),
};

export function resetState(seed: Record<string, Row[]>, ausentes: string[] = []) {
  state.tables = seed;
  state.company = "company-1";
  state.authenticated = true;
  state.calls = [];
  state.ausentes = new Set(ausentes);
}

function erroColunaDesconhecida(column: string) {
  return {
    message: `column ${column} does not exist`,
    code: "42703",
  };
}

function erroTabelaAusente(table: string) {
  return {
    message: `Could not find the table 'public.${table}' in the schema cache`,
    code: "42P01",
  };
}

function matches(row: Row, filters: Array<[string, unknown]>) {
  return filters.every(([column, value]) => String(row[column] ?? "") === String(value ?? ""));
}

function query(table: string) {
  const filters: Array<[string, unknown]> = [];
  let countMode = false;
  let headMode = false;
  let colunaDesconhecida: string | null = null;
  const builder: Record<string, unknown> = {
    select(_columns?: string, options?: { count?: string; head?: boolean }) {
      countMode = options?.count !== undefined;
      headMode = options?.head === true;
      if (table === "employees" && typeof _columns === "string" && _columns.trim() !== "*") {
        const pedidas = _columns.split(",").map((c) => c.trim()).filter(Boolean);
        const desconhecida = pedidas.find((c) => !COLUNAS_EMPLOYEES.has(c));
        if (desconhecida) {
          colunaDesconhecida = desconhecida;
        }
      }
      return builder;
    },
    eq(column: string, value: unknown) {
      filters.push([column, value]);
      return builder;
    },
    maybeSingle() {
      state.calls.push({ table, op: "select", filters: [...filters] });
      if (colunaDesconhecida) {
        return Promise.resolve({ data: null, error: erroColunaDesconhecida(colunaDesconhecida) });
      }
      const rows = (state.tables[table] ?? []).filter((row) => matches(row, filters));
      return Promise.resolve({ data: rows[0] ?? null, error: null });
    },
    delete() {
      return {
        eq(column: string, value: unknown) {
          const all: Array<[string, unknown]> = [...filters, [column, value]];
          state.calls.push({ table, op: "delete", filters: all });
          if (state.ausentes.has(table)) {
            return Promise.resolve({ error: erroTabelaAusente(table) });
          }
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
      state.calls.push({ table, op: countMode ? "count" : "select", filters: [...filters] });
      if (state.ausentes.has(table)) {
        return Promise.resolve({
          data: null,
          count: null,
          error: erroTabelaAusente(table),
        }).then(resolve, reject);
      }
      if (colunaDesconhecida) {
        return Promise.resolve({
          data: null,
          count: null,
          error: erroColunaDesconhecida(colunaDesconhecida),
        }).then(resolve, reject);
      }
      const rows = (state.tables[table] ?? []).filter((row) => matches(row, filters));
      const data = headMode ? null : rows;
      return Promise.resolve({ data, count: countMode ? rows.length : null, error: null }).then(
        resolve,
        reject
      );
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
      admin: { listUsers: () => Promise.resolve({ data: null, error: { message: "no" } }) },
    },
  };
}

export function deletes() {
  return state.calls.filter((call) => call.op === "delete");
}
