// Banco em memoria que imita a parte do supabase-js usada pela predict-anomaly:
// select com gte, ordem, limite e o filtro `or` do escopo de empresa.

export type Row = Record<string, unknown>;
export type Call = { table: string; columns: string; scope: string | null };

export const state: {
  tables: Record<string, Row[]>;
  calls: Call[];
  userId: string;
  companyId: string | null;
  queryError: string | null;
} = {
  tables: {},
  calls: [],
  userId: "11111111-1111-4111-8111-111111111111",
  companyId: "company-1",
  queryError: null,
};

export function resetState(seed: Record<string, Row[]>) {
  state.tables = seed;
  state.calls = [];
  state.userId = "11111111-1111-4111-8111-111111111111";
  state.companyId = "company-1";
  state.queryError = null;
}

function matchesScope(row: Row, scope: string | null) {
  if (!scope) return true;
  const empresa = row.company_id;
  if (empresa === null || empresa === undefined) return scope.includes("company_id.is.null");
  const alvo = /company_id\.eq\.([^,]+)/.exec(scope)?.[1];
  return empresa === alvo;
}

function query(table: string) {
  let columns = "*";
  let scope: string | null = null;
  let desde: string | null = null;
  let limite = Infinity;
  let decrescente = false;

  const avaliar = (): Row[] => {
    let linhas = (state.tables[table] ?? []).filter((row) => matchesScope(row, scope));
    if (desde) linhas = linhas.filter((row) => String(row.recorded_at ?? "") >= desde!);
    if (decrescente) {
      linhas = [...linhas].sort((a, b) =>
        String(b.recorded_at ?? "").localeCompare(String(a.recorded_at ?? ""))
      );
    }
    return linhas.slice(0, limite);
  };

  const builder: Record<string, unknown> = {
    then(resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) {
      state.calls.push({ table, columns, scope });
      const data = state.queryError ? null : avaliar();
      return Promise.resolve({
        data,
        error: state.queryError ? { message: state.queryError, code: "57014" } : null,
      }).then(resolve, reject);
    },
    select(colunas?: string) {
      if (typeof colunas === "string") columns = colunas;
      return builder;
    },
    gte(column: string, value: string) {
      if (column === "recorded_at") desde = value;
      return builder;
    },
    order(_column: string, opcoes?: { ascending?: boolean }) {
      decrescente = opcoes?.ascending === false;
      return builder;
    },
    limit(quantidade: number) {
      limite = quantidade;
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
    from: (table: string) => query(table),
    rpc: (fn: string) =>
      Promise.resolve({ data: fn === "get_user_company_id" ? state.companyId : null, error: null }),
    auth: {
      getUser: () => Promise.resolve({ data: { user: { id: state.userId } }, error: null }),
      admin: { listUsers: () => Promise.resolve({ data: { users: [] }, error: null }) },
    },
  };
}
