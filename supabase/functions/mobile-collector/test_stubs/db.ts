// Banco em memoria que imita a parte do supabase-js usada pela mobile-collector:
// select/eq/maybeSingle/single, update, insert (com select), e os erros de
// codigo que o PostgREST devolveria.

export type Row = Record<string, unknown>;
export type SupabaseClient = ReturnType<typeof createClient>;

export const state: {
  tables: Record<string, Row[]>;
  erros: Record<string, string | null>;
  sequencia: number;
} = { tables: {}, erros: {}, sequencia: 0 };

export function seed(tables: Record<string, Row[]>) {
  state.tables = tables;
  state.erros = {};
  state.sequencia = 0;
}

export function resetState(tables: Record<string, Row[]> = {}) {
  seed(tables);
}

function projetar(linhas: Row[], colunas: string): Row[] {
  if (colunas.trim() === "*") return linhas;
  const pedidas = colunas.split(",").map((c) => c.trim()).filter(Boolean);
  return linhas.map((linha) =>
    Object.fromEntries(pedidas.filter((c) => c in linha).map((c) => [c, linha[c]])),
  );
}

function erroDe(tabela: string) {
  const codigo = state.erros[tabela];
  return codigo ? { code: codigo, message: `erro simulado em ${tabela}` } : null;
}

function novoId() {
  state.sequencia += 1;
  const n = String(state.sequencia).padStart(12, "0");
  return `22222222-2222-4222-8222-${n}`;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function linhas(tabela: string) {
  if (!state.tables[tabela]) state.tables[tabela] = [];
  return state.tables[tabela];
}

function query(tabela: string) {
  const filtros: Array<{ coluna: string; valor: unknown; tipo: "eq" | "in" }> = [];
  let colunas = "*";
  let acao: "select" | "update" | "insert" = "select";
  let valores: Row | Row[] | null = null;
  let quantos: "many" | "single" | "maybeSingle" = "many";

  const aplicar = (linha: Row) =>
    filtros.every((f) =>
      f.tipo === "eq" ? linha[f.coluna] === f.valor : (f.valor as unknown[]).includes(linha[f.coluna]),
    );

  const executar = (): { data: unknown; error: unknown; count?: number } => {
    const erro = erroDe(tabela);
    if (erro) return { data: null, error: erro };

    if (acao === "insert") {
      const entradas = (Array.isArray(valores) ? valores : [valores]) as Row[];
      const gravadas = entradas.map((linha) => ({ id: linha.id ?? novoId(), ...linha }));
      if (
        tabela === "mobile_activity_logs" &&
        entradas.some((linha) => !UUID.test(String(linha.device_id ?? "")))
      ) {
        // imita a coluna uuid com FK: device_id ausente, textual ou de outro
        // aparelho seria recusado pelo Postgres
        return { data: null, error: { code: "22P02", message: "invalid input syntax for type uuid" } };
      }
      linhas(tabela).push(...gravadas);
      return { data: projetar(gravadas, colunas), error: null };
    }

    let resultado = linhas(tabela).filter(aplicar);

    if (acao === "update") {
      const mudanca = valores as Row;
      resultado.forEach((linha) => Object.assign(linha, mudanca));
      return { data: projetar(resultado, colunas), error: null };
    }

    resultado = projetar(resultado, colunas);

    if (quantos === "single") {
      if (resultado.length !== 1) {
        return { data: null, error: { code: "PGRST116", message: "no rows" } };
      }
      return { data: resultado[0], error: null };
    }
    if (quantos === "maybeSingle") {
      if (resultado.length > 1) {
        return { data: null, error: { code: "PGRST116", message: "multiple rows" } };
      }
      return { data: resultado[0] ?? null, error: null };
    }

    return { data: resultado, error: null, count: resultado.length };
  };

  const builder: Record<string, unknown> = {
    then(resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) {
      return Promise.resolve(executar()).then(resolve, reject);
    },
    select(colunasEscolhidas?: string) {
      if (typeof colunasEscolhidas === "string") colunas = colunasEscolhidas;
      if (acao !== "insert" && acao !== "update") acao = "select";
      return builder;
    },
    eq(coluna: string, valor: unknown) {
      filtros.push({ coluna, valor, tipo: "eq" });
      return builder;
    },
    in(coluna: string, lista: unknown[]) {
      filtros.push({ coluna, valor: lista, tipo: "in" });
      return builder;
    },
    update(mudanca: Row) {
      acao = "update";
      valores = mudanca;
      return builder;
    },
    insert(entradas: Row | Row[]) {
      acao = "insert";
      valores = entradas;
      return builder;
    },
    single() {
      quantos = "single";
      return builder;
    },
    maybeSingle() {
      quantos = "maybeSingle";
      return builder;
    },
  };

  return builder;
}

export function createClient() {
  return { from: (tabela: string) => query(tabela) };
}
