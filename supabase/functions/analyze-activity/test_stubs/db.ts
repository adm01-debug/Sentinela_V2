// Banco em memoria que imita a parte do supabase-js usada pela edge
// analyze-activity: select com eq/gte/lte e o filtro `or` do escopo de empresa.

export type Row = Record<string, unknown>;
export type Call = {
  table: string;
  columns: string;
  filters: Array<[string, unknown]>;
  scope: string | null;
};

export const state: {
  tables: Record<string, Row[]>;
  calls: Call[];
  authenticated: boolean;
  serviceRole: boolean;
  userId: string;
  companyId: string | null;
  rateAllowed: boolean;
  rateLimitKeys: string[];
  queryErrors: Record<string, string>;
} = {
  tables: {},
  calls: [],
  authenticated: true,
  serviceRole: false,
  userId: "11111111-1111-4111-8111-111111111111",
  companyId: "company-1",
  rateAllowed: true,
  rateLimitKeys: [],
  queryErrors: {},
};

export function resetState(seed: Record<string, Row[]>) {
  state.tables = seed;
  state.calls = [];
  state.authenticated = true;
  state.serviceRole = false;
  state.userId = "11111111-1111-4111-8111-111111111111";
  state.companyId = "company-1";
  state.rateAllowed = true;
  state.rateLimitKeys = [];
  state.queryErrors = {};
}

/** `company_id.is.null,company_id.eq.<id>` */
function matchesScope(row: Row, scope: string | null) {
  if (!scope) return true;
  const empresa = row.company_id;
  if (empresa === null || empresa === undefined) return scope.includes("company_id.is.null");
  const alvo = /company_id\.eq\.([^,]+)/.exec(scope)?.[1];
  return empresa === alvo;
}

function query(table: string, columns: string) {
  const filters: Array<[string, unknown]> = [];
  let scope: string | null = null;

  const avaliar = (): Row[] => {
    const erro = state.queryErrors[table];
    if (erro) return [];
    return (state.tables[table] ?? []).filter((row) => {
      if (!matchesScope(row, scope)) return false;
      return filters.every(([column, value]) => {
        const atual = row[column];
        if (column.endsWith("_gte")) return String(atual ?? "") >= String(value ?? "");
        if (column.endsWith("_lte")) return String(atual ?? "") <= String(value ?? "");
        return String(atual ?? "") === String(value ?? "");
      });
    });
  };

  const builder: Record<string, unknown> = {
    then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
      state.calls.push({ table, columns, filters: [...filters], scope });
      const erro = state.queryErrors[table];
      const data = erro ? null : avaliar();
      return Promise.resolve({ data, error: erro ? { message: erro } : null }).then(resolve, reject);
    },
    select() {
      return builder;
    },
    eq(column: string, value: unknown) {
      filters.push([column, value]);
      return builder;
    },
    gte(column: string, value: unknown) {
      filters.push([`${column}_gte`, value]);
      return builder;
    },
    lte(column: string, value: unknown) {
      filters.push([`${column}_lte`, value]);
      return builder;
    },
    or(expressao: string) {
      scope = expressao;
      return builder;
    },
  };

  return builder;
}

export function createClient() {
  return {
    from: (table: string) => ({
      select: (columns: string) => query(table, columns),
    }),
    rpc: (fn: string) =>
      Promise.resolve({ data: fn === "get_user_company_id" ? state.companyId : null, error: null }),
    // `_shared/auth.ts` real: valida o JWT de usuario e prova a service_role
    // com um probe na API admin.
    auth: {
      getUser: (_token?: string) =>
        Promise.resolve(
          state.authenticated
            ? { data: { user: { id: state.userId, email: "admin@empresa.com" } }, error: null }
            : { data: { user: null }, error: { message: "invalid token" } }
        ),
      admin: {
        listUsers: () => Promise.resolve({ data: { users: [] }, error: null }),
      },
    },
  };
}
