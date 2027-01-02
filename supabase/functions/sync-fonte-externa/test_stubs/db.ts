// Banco em memoria que imita a parte do supabase-js usada pela edge
// sync-fonte-externa. O cliente e escolhido pela URL: o destino (SUPABASE_URL)
// grava nas tabelas de `state`, as origens (SINGU/DP/PROMO_GIFTS) leem de
// `state.origens[url]`. O indice unico parcial `fonte_sync_runs_uma_em_andamento`
// e simulado: segundo insert `em_andamento` da mesma fonte devolve 23505.

export type Row = Record<string, unknown>;
export type Call = { table: string; kind: string; url: string };

type Filtro = { coluna: string; operador: "eq" | "is" | "gt"; valor: unknown };
type Resultado = { data: unknown; error: { message: string; code?: string } | null };

export const state: {
  tables: Record<string, Row[]>;
  origens: Record<string, Record<string, Row[]>>;
  calls: Call[];
  origemErro: Record<string, string | null>;
  origemErroNaPagina: Record<string, number | null>;
  leituras: Record<string, number>;
  seq: number;
  clientes: string[];
  /** Tokens que a API admin do GoTrue reconhece como service role. */
  serviceTokens: Set<string>;
} = {
  tables: {},
  origens: {},
  calls: [],
  origemErro: {},
  origemErroNaPagina: {},
  leituras: {},
  seq: 0,
  clientes: [],
  serviceTokens: new Set(),
};

export function resetState(seed?: Record<string, Row[]>) {
  state.tables = { cron_secrets: [], fonte_sync_runs: [], ...(seed ?? {}) };
  state.origens = {};
  state.calls = [];
  state.origemErro = {};
  state.origemErroNaPagina = {};
  state.leituras = {};
  state.seq = 0;
  state.clientes = [];
  state.serviceTokens = new Set();
}

export function seedOrigem(url: string, tabelas: Record<string, Row[]>) {
  state.origens[url] = tabelas;
}

function urlAtual(): string {
  return (globalThis as Record<string, unknown>).__supabaseUrl as string;
}

function crud(tabela: string, url: string) {
  const ehOrigem = url !== urlAtual();
  const linhas = (): Row[] => {
    if (ehOrigem) {
      if (!state.origens[url]) state.origens[url] = {};
      if (!state.origens[url][tabela]) state.origens[url][tabela] = [];
      return state.origens[url][tabela];
    }
    if (!state.tables[tabela]) state.tables[tabela] = [];
    return state.tables[tabela];
  };

  let tipo: "select" | "insert" | "update" | "upsert" | "delete" = "select";
  let filtros: Filtro[] = [];
  let ordem: { coluna: string; asc: boolean } | null = null;
  let limite: number | null = null;
  let modo: "many" | "single" | "maybeSingle" = "many";
  let payload: Row | Row[] | null = null;
  let onConflict = "";
  let defaultToNull = true;
  let erroDaVez: { code: string; message: string } | null = null;

  const passa = (r: Row): boolean =>
    filtros.every((f) => {
      const v = r[f.coluna];
      const alvoF = f.valor;
      if (f.operador === "eq") return v === alvoF;
      if (f.operador === "is") return alvoF === null ? v === null || v === undefined : v === alvoF;
      if (f.operador === "gt") return String(v ?? "") > String(alvoF ?? "");
      return true;
    });

  const selecionadas = (): Row[] => {
    let r = linhas().filter(passa);
    if (ordem) {
      const { coluna, asc } = ordem;
      r = [...r].sort((a, b) => {
        const va = String(a[coluna] ?? "");
        const vb = String(b[coluna] ?? "");
        return asc ? (va < vb ? -1 : va > vb ? 1 : 0) : va > vb ? -1 : va < vb ? 1 : 0;
      });
    }
    if (limite !== null) r = r.slice(0, limite);
    return r;
  };

  const chave = (r: Row, cols: string[]): string => JSON.stringify(cols.map((c) => r[c] ?? null));

  const executar = (): Resultado => {
    if (erroDaVez) return { data: null, error: erroDaVez };
    if (tipo === "select") {
      if (ehOrigem) {
        const n = (state.leituras[tabela] ?? 0) + 1;
        state.leituras[tabela] = n;
        const falha = state.origemErro[tabela];
        if (falha) return { data: null, error: { message: falha, code: "57014" } };
        const paginaFalha = state.origemErroNaPagina[tabela];
        if (paginaFalha && n === paginaFalha) {
          return { data: null, error: { message: `falha simulada na pagina ${n}`, code: "57014" } };
        }
      }
      const r = selecionadas();
      if (modo === "single") {
        return r.length
          ? { data: r[0], error: null }
          : { data: null, error: { message: "PGRST116", code: "PGRST116" } };
      }
      if (modo === "maybeSingle") return { data: r[0] ?? null, error: null };
      return { data: r, error: null };
    }
    if (tipo === "insert") {
      const lista = Array.isArray(payload) ? payload : [payload ?? {}];
      const novos: Row[] = [];
      for (const dado of lista) {
        const linha: Row = { ...dado };
        if (linha.id === undefined) linha.id = `run-${++state.seq}`;
        if (tabela === "fonte_sync_runs" && linha.status === "em_andamento") {
          const ja = linhas().some((r) => r.fonte === linha.fonte && r.status === "em_andamento");
          if (ja) {
            return {
              data: null,
              error: {
                code: "23505",
                message:
                  'duplicate key value violates unique constraint "fonte_sync_runs_uma_em_andamento"',
              },
            };
          }
        }
        if (tabela === "fonte_sync_runs") {
          linha.entidade ??= "execucao";
          linha.iniciado_em ??= new Date().toISOString();
          linha.status ??= "em_andamento";
          linha.registros_lidos ??= 0;
          linha.registros_gravados ??= 0;
          linha.registros_ignorados ??= 0;
          linha.detalhes ??= {};
        }
        linhas().push(linha);
        novos.push(linha);
      }
      return { data: modo === "many" ? novos : (novos[0] ?? null), error: null };
    }
    if (tipo === "update") {
      const alteradas: Row[] = [];
      for (const r of linhas()) {
        if (!passa(r)) continue;
        Object.assign(r, payload as Row);
        alteradas.push(r);
      }
      return { data: modo === "many" ? alteradas : (alteradas[0] ?? null), error: null };
    }
    if (tipo === "upsert") {
      const lista = Array.isArray(payload) ? payload : [payload ?? {}];
      const cols = onConflict
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
      for (const item of lista) {
        if (cols.some((c) => item[c] === undefined || item[c] === null)) {
          erroDaVez = { code: "23502", message: `chave de conflito ausente (${onConflict})` };
          return { data: null, error: erroDaVez };
        }
        const existente = linhas().find((r) => chave(r, cols) === chave(item, cols));
        if (existente) {
          if (defaultToNull) {
            for (const k of Object.keys(existente)) if (!(k in item)) existente[k] = null;
          }
          Object.assign(existente, item);
        } else {
          const novo: Row = { id: `id-${++state.seq}`, ...item };
          if (tabela === "employees") {
            novo.company_id ??= null;
            novo.team_id ??= null;
            novo.phone ??= null;
            novo.notes ??= null;
            novo.avatar_url ??= null;
            novo.created_by ??= null;
            novo.created_at ??= new Date().toISOString();
            novo.updated_at ??= new Date().toISOString();
          }
          linhas().push(novo);
        }
      }
      return { data: null, error: null };
    }
    if (tipo === "delete") {
      const lista = linhas();
      const ficam = lista.filter((r) => !passa(r));
      const removidas = lista.length - ficam.length;
      linhas().length = 0;
      linhas().push(...ficam);
      return { data: removidas, error: null };
    }
    return { data: null, error: null };
  };

  const builder: Record<string, unknown> = {
    select(_colunas?: string) {
      return builder;
    },
    insert(valor: Row | Row[]) {
      tipo = "insert";
      payload = valor;
      return builder;
    },
    update(valor: Row) {
      tipo = "update";
      payload = valor;
      return builder;
    },
    upsert(valor: Row | Row[], opcoes?: { onConflict?: string; defaultToNull?: boolean }) {
      tipo = "upsert";
      payload = valor;
      onConflict = opcoes?.onConflict ?? "";
      defaultToNull = opcoes?.defaultToNull ?? true;
      return builder;
    },
    delete() {
      tipo = "delete";
      return builder;
    },
    eq(coluna: string, valor: unknown) {
      filtros.push({ coluna, operador: "eq", valor });
      return builder;
    },
    is(coluna: string, valor: unknown) {
      filtros.push({ coluna, operador: "is", valor });
      return builder;
    },
    gt(coluna: string, valor: unknown) {
      filtros.push({ coluna, operador: "gt", valor });
      return builder;
    },
    order(coluna: string, opcoes?: { ascending?: boolean }) {
      ordem = { coluna, asc: opcoes?.ascending !== false };
      return builder;
    },
    limit(quantidade: number) {
      limite = quantidade;
      return builder;
    },
    single() {
      modo = "single";
      return Promise.resolve(executarChamada());
    },
    maybeSingle() {
      modo = "maybeSingle";
      return Promise.resolve(executarChamada());
    },
    then(resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) {
      return Promise.resolve(executarChamada()).then(resolve, reject);
    },
  };

  const executarChamada = (): Resultado => {
    state.calls.push({ table: tabela, kind: tipo, url });
    return executar();
  };

  return builder;
}

export function createClient(url: string, key?: string, _opcoes?: unknown) {
  state.clientes.push(url);
  return {
    from: (tabela: string) => crud(tabela, url),
    rpc: (fn: string, args?: unknown) => {
      state.calls.push({ table: `rpc:${fn}`, kind: "rpc", url });
      void args;
      return Promise.resolve({ data: null, error: null });
    },
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: { message: "no session" } }),
      admin: {
        listUsers: () => {
          if (key && state.serviceTokens.has(key)) {
            return Promise.resolve({ data: { users: [] }, error: null });
          }
          return Promise.resolve({ data: null, error: { message: "not admin" } });
        },
      },
    },
  };
}
