// Banco em memoria que imita a parte do supabase-js usada pela mobile-collector:
// select/eq/maybeSingle/single, update e insert (com retorno `.select()`), alem
// dos erros de codigo que o PostgREST devolveria.

export type Row = Record<string, unknown>;
export type SupabaseClient = ReturnType<typeof createClient>;

export const state: {
  tables: Record<string, Row[]>;
  erros: Record<string, string | null>;
  sequencia: number;
  userId: string;
  companyId: string | null;
  tokenValido: boolean;
  // E112: simula falha na funcao aceite_captura_vigente (mensagem do erro).
  aceiteRpcErro: string | null;
} = {
  tables: {},
  erros: {},
  sequencia: 0,
  userId: "11111111-1111-4111-8111-111111111111",
  companyId: "company-1",
  tokenValido: true,
  aceiteRpcErro: null,
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function seed(tables: Record<string, Row[]>) {
  state.tables = tables;
  state.erros = {};
  state.sequencia = 0;
  state.userId = "11111111-1111-4111-8111-111111111111";
  state.companyId = "company-1";
  state.tokenValido = true;
  state.aceiteRpcErro = null;
}

export function resetState(tables: Record<string, Row[]> = {}) {
  seed(tables);
}

function linhas(tabela: string): Row[] {
  if (!state.tables[tabela]) state.tables[tabela] = [];
  return state.tables[tabela];
}

function novoId(): string {
  state.sequencia += 1;
  return `22222222-2222-4222-8222-${String(state.sequencia).padStart(12, "0")}`;
}

type Filtro = { coluna: string; valor: unknown; tipo: "eq" | "in" };

function query(tabela: string) {
  const filtros: Filtro[] = [];
  let colunas: string | null = null;
  let acao: "select" | "update" | "insert" = "select";
  let valores: Row | Row[] | null = null;
  let quantos: "many" | "single" | "maybeSingle" = "many";
  let limite: number | null = null;

  const casar = (linha: Row) =>
    filtros.every((f) =>
      f.tipo === "eq"
        ? linha[f.coluna] === f.valor
        : (f.valor as unknown[]).includes(linha[f.coluna])
    );

  const projetar = (entradas: Row[]) => {
    if (!colunas || colunas.trim() === "*") return entradas;
    const pedidas = colunas
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    return entradas.map((linha) => Object.fromEntries(pedidas.map((c) => [c, linha[c]])));
  };

  const executar = (): { data: unknown; error: unknown; count?: number } => {
    const codigo = state.erros[tabela];
    if (codigo)
      return { data: null, error: { code: codigo, message: `erro simulado em ${tabela}` } };

    if (acao === "insert") {
      const entradas = (Array.isArray(valores) ? valores : [valores]) as Row[];

      // mobile_activity_logs.device_id e uuid com FK: valor textual ou ausente
      // e recusado pelo Postgres (22P02). E o bug que a edge tinha.
      if (
        tabela === "mobile_activity_logs" &&
        entradas.some((l) => !UUID.test(String(l.device_id ?? "")))
      ) {
        return {
          data: null,
          error: { code: "22P02", message: "invalid input syntax for type uuid" },
        };
      }

      const gravadas = entradas.map((linha) => ({ ...linha, id: linha.id ?? novoId() }));
      linhas(tabela).push(...gravadas);
      const saida = projetar(gravadas);
      return { data: quantos === "many" ? saida : (saida[0] ?? null), error: null };
    }

    let resultado = linhas(tabela).filter(casar);

    if (acao === "update") {
      const mudanca = valores as Row;
      resultado.forEach((linha) => Object.assign(linha, mudanca));
      const saida = projetar(resultado);
      return { data: quantos === "many" ? saida : (saida[0] ?? null), error: null };
    }

    resultado = projetar(resultado);

    if (quantos === "single") {
      if (resultado.length !== 1) {
        return { data: null, error: { code: "PGRST116", message: "esperava exatamente 1 linha" } };
      }
      return { data: resultado[0], error: null };
    }
    if (quantos === "maybeSingle") {
      if (resultado.length > 1) {
        return { data: null, error: { code: "PGRST116", message: "mais de uma linha" } };
      }
      return { data: resultado[0] ?? null, error: null };
    }

    if (limite !== null) resultado = resultado.slice(0, limite);

    return { data: resultado, error: null, count: resultado.length };
  };

  const builder: Record<string, unknown> = {
    then(resolve: (v: unknown) => unknown, reject?: (e: unknown) => unknown) {
      try {
        return Promise.resolve(executar()).then(resolve, reject);
      } catch (erro) {
        return Promise.reject(erro).then(resolve, reject);
      }
    },
    select(colunasEscolhidas?: string) {
      if (typeof colunasEscolhidas === "string") colunas = colunasEscolhidas;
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
    limit(n: number) {
      limite = n;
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

export const storage: {
  uploads: { bucket: string; path: string; bytes: Uint8Array; contentType?: string }[];
} = {
  uploads: [],
};

export function createClient() {
  return {
    from: (tabela: string) => query(tabela),
    storage: {
      from: (bucket: string) => ({
        upload: (path: string, bytes: Uint8Array, opcoes?: { contentType?: string }) => {
          storage.uploads.push({ bucket, path, bytes, contentType: opcoes?.contentType });
          return Promise.resolve({ data: { path }, error: null });
        },
      }),
    },
    // get_user_company_id e o unico rpc que _shared/auth usa para o tenant.
    rpc: (fn: string, args?: Record<string, unknown>) => {
      if (fn === "eventos_receber_desligamento") {
        // E302: espelha a funcao SQL (migration 20270102150000): recebe o evento do
        // DP, acha por employees.origem_id, desativa employees.status e
        // agent_keys.is_active; idempotente por evento_id.
        const eventoId = String(args?.p_evento_id ?? "");
        const ids = (args?.p_ids ?? {}) as Row;
        const recebidos = linhas("e302_eventos_recebidos");
        const ja = recebidos.find((x) => x.evento_id === eventoId);
        if (ja && (ja.resultado === "processado" || ja.resultado === "repetido")) {
          return Promise.resolve({
            data: { ok: true, resultado: "repetido", employee_id: ja.employee_id },
            error: null,
          });
        }
        const recusar = (motivo: string, resultado: string) => {
          recebidos.push({
            evento_id: eventoId,
            resultado,
            motivo,
            processado_em: new Date().toISOString(),
          });
          return Promise.resolve({ data: { ok: false, resultado, motivo }, error: null });
        };
        if (!eventoId) return recusar("evento_sem_id", "recusado");
        if (args?.p_tipo !== "colaborador.desligado")
          return recusar("tipo_nao_suportado", "recusado");
        if (args?.p_origem !== "dp") return recusar("origem_nao_autorizada", "recusado");
        const dpId = String(ids.dp_colaborador_id ?? "").trim();
        if (!dpId) return recusar("sem_identificador", "recusado");
        const emp = linhas("employees").find((e) => String(e.origem_id ?? "") === dpId);
        if (!emp) return recusar("pessoa_nao_encontrada", "pessoa_nao_encontrada");
        const chamados = (linhas("agent_keys") ?? []).filter(
          (k) =>
            k.company_id === emp.company_id && k.employee_name === emp.name && k.is_active === true
        );
        chamados.forEach((k) => {
          k.is_active = false;
        });
        emp.status = "inactive";
        recebidos.push({
          evento_id: eventoId,
          resultado: "processado",
          employee_id: emp.id,
          processado_em: new Date().toISOString(),
        });
        return Promise.resolve({
          data: {
            ok: true,
            resultado: "processado",
            employee_id: emp.id,
            agent_keys_desativadas: chamados.length,
          },
          error: null,
        });
      }
      if (fn === "aceite_captura_vigente") {
        if (state.aceiteRpcErro)
          return Promise.resolve({ data: null, error: { message: state.aceiteRpcErro } });
        // Espelha a funcao SQL: politica publicada mais recente da empresa +
        // aceite nao revogado da mesma versao (o indice unico garante 1).
        const empresa = args?.p_company_id;
        const pub = (state.tables.monitoring_policies ?? [])
          .filter((x) => x.company_id === empresa && x.published === true)
          .sort((a, b) => String(b.version).localeCompare(String(a.version)))[0];
        if (!pub) return Promise.resolve({ data: [], error: null });
        const aceite = (state.tables.monitoring_policy_consents ?? []).find(
          (x) => x.company_id === empresa && x.policy_version === pub.version && !x.revoked_at
        );
        return Promise.resolve({
          data: [
            {
              policy_id: pub.id,
              policy_version: pub.version,
              collected_items: pub.collected_items ?? null,
              consent_id: aceite?.id ?? null,
              signer_name: aceite?.signer_name ?? null,
              employee_name: aceite?.employee_name ?? null,
              accepted_at: aceite?.accepted_at ?? null,
            },
          ],
          error: null,
        });
      }
      return Promise.resolve({
        data: fn === "get_user_company_id" ? state.companyId : null,
        error: null,
      });
    },
    auth: {
      getUser: () =>
        Promise.resolve(
          state.tokenValido
            ? { data: { user: { id: state.userId } }, error: null }
            : { data: { user: null }, error: { message: "invalid token" } }
        ),
      admin: {
        // _shared/auth usa a sonda admin como prova de credencial de servidor:
        // aqui so o token marcado como valido passa, senao qualquer texto
        // viraria service_role.
        listUsers: () =>
          Promise.resolve(
            state.tokenValido
              ? { data: { users: [] }, error: null }
              : { data: null, error: { message: "invalid token" } }
          ),
      },
    },
  };
}
