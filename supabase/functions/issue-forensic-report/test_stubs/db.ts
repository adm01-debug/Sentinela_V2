// Banco em memoria com a parte do supabase-js que issue-forensic-report usa.
// Nenhuma rede, nenhuma credencial.

export type Row = Record<string, unknown>;

const inicial = () => ({
  tables: {} as Record<string, Row[]>,
  /** `null` = token invalido. */
  userId: "admin-1" as string | null,
  isAdmin: true,
  companyId: "11111111-1111-4111-8111-111111111111" as string | null,
  /** Tabelas cujo insert falha. */
  falhaNoInsert: [] as string[],
});

export const state = inicial();

export function resetState(tables: Record<string, Row[]>, userId: string) {
  Object.assign(state, inicial(), { tables, userId });
}

function consulta(table: string) {
  const filtros: Array<[string, unknown]> = [];
  let apagar = false;
  const casa = (row: Row) => filtros.every(([c, v]) => row[c] === v);
  const linhas = () => (state.tables[table] ?? []).filter(casa);
  const builder = {
    select: () => builder,
    order: () => builder,
    limit: () => builder,
    eq(coluna: string, valor: unknown) {
      filtros.push([coluna, valor]);
      return builder;
    },
    delete() {
      apagar = true;
      return builder;
    },
    insert(row: Row) {
      if (state.falhaNoInsert.includes(table)) {
        return Promise.resolve({ error: { message: "falha simulada" } });
      }
      state.tables[table] = [...(state.tables[table] ?? []), row];
      return Promise.resolve({ error: null });
    },
    maybeSingle: () => Promise.resolve({ data: linhas()[0] ?? null, error: null }),
    then(resolve: (valor: unknown) => unknown, reject?: (motivo: unknown) => unknown) {
      const data = linhas();
      if (apagar) state.tables[table] = (state.tables[table] ?? []).filter((r) => !casa(r));
      return Promise.resolve({ data, error: null }).then(resolve, reject);
    },
  };
  return builder;
}

export function createClient() {
  return {
    from: consulta,
    rpc: (fn: string) =>
      Promise.resolve({
        data: fn === "has_role" ? state.isAdmin : state.companyId,
        error: null,
      }),
    auth: {
      getUser: () =>
        Promise.resolve({
          data: { user: state.userId ? { id: state.userId } : null },
          error: null,
        }),
      admin: {
        listUsers: () => Promise.resolve({ data: null, error: { message: "nao e service_role" } }),
      },
    },
  };
}
