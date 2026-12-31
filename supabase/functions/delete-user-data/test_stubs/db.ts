// Banco de dados em memoria que imita a parte do supabase-js usada pela edge
// delete-user-data. Nenhuma rede, nenhuma credencial.

export type Row = Record<string, unknown>;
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
  // Colunas de cada tabela. O PostgREST recusa um select com coluna que nao
  // existe (42703), entao o banco falso precisa fazer o mesmo: sem isso uma
  // consulta com coluna inventada passava no teste e quebrava em producao.
  colunas: Record<string, string[]>;
} = {
  tables: {},
  company: null,
  authenticated: true,
  calls: [],
  adminId: "admin-1",
  ausentes: new Set(),
  colunas: {},
};

export function resetState(
  seed: Record<string, Row[]>,
  ausentes: string[] = [],
  colunas: Record<string, string[]> = {}
) {
  state.tables = seed;
  state.company = "company-1";
  state.authenticated = true;
  state.calls = [];
  state.ausentes = new Set(ausentes);
  state.colunas = colunas;
}

function erroColunaDesconhecida(table: string, coluna: string) {
  return {
    message: `column ${table}.${coluna} does not exist`,
    code: "42703",
  };
}

/** Colunas de `employees` conforme docs/contexto (15 colunas, sem full_name). */
export const COLUNAS_EMPLOYEES = [
  "id",
  "name",
  "email",
  "department",
  "position",
  "team_id",
  "status",
  "hire_date",
  "phone",
  "avatar_url",
  "notes",
  "created_at",
  "updated_at",
  "created_by",
  "company_id",
];

/** Primeira coluna pedida no select que a tabela nao tem, ou null. */
function colunaInvalida(table: string, columns?: string) {
  const conhecidas = state.colunas[table];
  if (!conhecidas || !columns) return null;
  const pedidas = columns
    .split(",")
    .map((c) => c.trim())
    .filter((c) => c.length > 0 && c !== "*" && !c.includes("("));
  return pedidas.find((c) => !conhecidas.includes(c)) ?? null;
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
  let erroDoSelect: { message: string; code: string } | null = null;
  const builder: Record<string, unknown> = {
    select(columns?: string, options?: { count?: string; head?: boolean }) {
      countMode = options?.count !== undefined;
      headMode = options?.head === true;
      const invalida = colunaInvalida(table, columns);
      erroDoSelect = invalida ? erroColunaDesconhecida(table, invalida) : null;
      return builder;
    },
    eq(column: string, value: unknown) {
      filters.push([column, value]);
      return builder;
    },
    maybeSingle() {
      state.calls.push({ table, op: "select", filters: [...filters] });
      if (erroDoSelect) return Promise.resolve({ data: null, error: erroDoSelect });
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
