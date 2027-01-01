// Regras do export de dados. A edge roda com service_role, entao o escopo de
// tenant e o unico filtro entre o chamador e os dados das outras empresas: o
// que se decide aqui decide o que vaza.
//
// Dois furos que existiam antes deste modulo:
//   1. `filters` ia direto para `.eq(coluna, valor)`. Qualquer chave do corpo
//      virava filtro — inclusive a propria `company_id`, que anulava o escopo
//      de tenant aplicado logo antes.
//   2. O CSV montava linha com `join(',')` sem escapar. Celula com virgula ou
//      quebra de linha deslocava as colunas, e campo text livre preenchido pelo
//      colaborador virava formula ao abrir no Excel.

export const RECURSOS_PERMITIDOS = [
  "employees",
  "devices",
  "security_violations",
  "screen_captures",
  "recording_sessions",
  "keystroke_logs",
  "click_logs",
  "time_entries",
  "policy_acknowledgments",
] as const;

export type Recurso = (typeof RECURSOS_PERMITIDOS)[number];

/** Tipo que pede o pacote com todas as fontes do titular. */
export const TIPO_COMPLETO = "completo";

/** Fontes que o pacote completo entrega, derivadas de RECURSOS_PERMITIDOS. */
export const FONTES_DO_COMPLETO: readonly Recurso[] = RECURSOS_PERMITIDOS;

// So estas colunas podem ser filtradas. `company_id`, `id`, `user_id` e
// qualquer coisa fora daqui fica de fora: nao e dado a que o chamador tenha
// direito de dar escopo, e permitir `company_id` no filtro derrubaria a
// protecao de tenant.
export const COLUNAS_FILTRAVEIS = ["id", "agent_id", "device_id", "severity", "status"] as const;

export function recursoValido(valor: unknown): valor is Recurso {
  return typeof valor === "string" && (RECURSOS_PERMITIDOS as readonly string[]).includes(valor);
}

export function formatoValido(valor: unknown): valor is "json" | "csv" {
  return valor === "json" || valor === "csv";
}

export interface Filtro {
  coluna: string;
  valor: string | number;
}

// Descarta em silencio o que nao e filtravel e o que nao e escalar. Silenciar
// e proposital: recusar o export inteiro porque o front mandou um campo extra
// quebraria a tela, e ignorar o campo nao afrouxa nada.
export function filtrosPermitidos(bruto: unknown): Filtro[] {
  if (!bruto || typeof bruto !== "object") return [];

  const saida: Filtro[] = [];
  for (const [coluna, valor] of Object.entries(bruto as Record<string, unknown>)) {
    if (!(COLUNAS_FILTRAVEIS as readonly string[]).includes(coluna)) continue;
    if (typeof valor !== "string" && typeof valor !== "number") continue;
    saida.push({ coluna, valor });
  }

  return saida;
}

// ---------------------------------------------------------------------------
// Porta do pedido do titular (LGPD art. 18, V).
//
// A E174 tirou o download de base das telas: nenhuma tela ou rota baixa lista
// de funcionarios, atividades ou violacoes. Sobrou uma funcao so, e ela nao
// serve para consultar — serve para o titular receber copia dos proprios dados.
// Por isso o portao ganhou duas travas que antes nao existiam:
//
//   1. So ADMIN da propria empresa chama. Antes qualquer usuario autenticado
//      baixava a base inteira da companhia so por ter sessao.
//   2. So com pedido de portabilidade ABERTO do titular. Sem pedido, a chamada
//      e recusada — e a copia do titular deixa rastro na fila legal, com prazo.
// ---------------------------------------------------------------------------

/** Tipos de pedido que autorizam a extracao dos dados do titular. */
export const TIPOS_DE_PEDIDO_QUE_AUTORIZAM = ["access", "portability"] as const;

/** Status de pedido em que a extracao ainda faz sentido. */
export const STATUS_DE_PEDIDO_ABERTO = ["pending", "in_progress"] as const;

export interface PedidoDoTitular {
  request_type?: string | null;
  status?: string | null;
  subject_email?: string | null;
  subject_name?: string | null;
  employee_id?: string | null;
  company_id?: string | null;
}

export type RecusaDoPedido =
  { ok: false; status: 403; motivo: string } | { ok: false; status: 409; motivo: string };

export type ResultadoDoPortao = { ok: true; pedido: PedidoDoTitular } | RecusaDoPedido;

function recusa(status: 403 | 409, motivo: string): RecusaDoPedido {
  return { ok: false, status, motivo };
}

/**
 * Decide se a extracao pode acontecer. Nao olha o banco: recebe o que foi lido
 * e devolve a decisao, para o teste cobrir cada recusa sem subir a edge.
 */
export function portaoDoPedido(opts: {
  pedidoId: unknown;
  pedido: PedidoDoTitular | null;
  ehAdminDaEmpresa: boolean;
  empresaDoChamador: string | null;
}): ResultadoDoPortao {
  if (!opts.ehAdminDaEmpresa) {
    return recusa(403, "Só o administrador da empresa atende pedido do titular.");
  }

  const pedidoId = typeof opts.pedidoId === "string" ? opts.pedidoId.trim() : "";
  if (!pedidoId) {
    return recusa(409, "Informe o pedido do titular que autoriza esta extração.");
  }

  const pedido = opts.pedido;
  if (!pedido) {
    return recusa(409, "Pedido do titular não encontrado nesta empresa.");
  }

  // Pedido de empresa alheia e tratado como inexistente: nao confirmamos nem
  // que ele existe para quem nao deveria enxerga-lo.
  if (opts.empresaDoChamador !== null && pedido.company_id !== opts.empresaDoChamador) {
    return recusa(409, "Pedido do titular não encontrado nesta empresa.");
  }

  const tipo = String(pedido.request_type ?? "");
  if (!(TIPOS_DE_PEDIDO_QUE_AUTORIZAM as readonly string[]).includes(tipo)) {
    return recusa(
      409,
      "Este pedido não é de acesso nem de portabilidade: não autoriza extração de dados."
    );
  }

  const status = String(pedido.status ?? "");
  if (!(STATUS_DE_PEDIDO_ABERTO as readonly string[]).includes(status)) {
    return recusa(409, "Pedido já encerrado: a extração só vale enquanto ele está aberto.");
  }

  return { ok: true, pedido };
}

/**
 * Recorte por titular, por recurso. O pedido amarra a copia a uma pessoa: ou
 * pelo cadastro (`employee_id`), ou pelo e-mail do titular.
 *
 * Cada tabela guarda o vinculo com o funcionario em coluna propria — usar o
 * mesmo nome de coluna em todas geraria erro de SQL em producao. Tabela sem
 * vinculo direto devolve `null`, e a extracao FALHA FECHADA: melhor recusar do
 * que devolver a base da empresa com nome de copia pessoal.
 */
// Colunas conferidas em producao (information_schema): nao existe
// `employee_email` em tabela nenhuma — `employees` usa `email` e as duas de
// captura guardam o NOME (`employee_name`), nao o id.
const COLUNA_DO_TITULAR: Record<Recurso, ColunaDoTitular | null> = {
  employees: "email",
  devices: "employee_id",
  security_violations: "employee_name",
  screen_captures: "employee_name",
  recording_sessions: "employee_id",
  keystroke_logs: "employee_name",
  click_logs: "employee_name",
  time_entries: "employee_id",
  policy_acknowledgments: "employee_name",
};

type ColunaDoTitular = "employee_id" | "email" | "employee_name";

export interface Recorte {
  coluna: ColunaDoTitular;
  valor: string;
}

export function recorteDoTitular(pedido: PedidoDoTitular, recurso: Recurso): Recorte | null {
  const coluna = COLUNA_DO_TITULAR[recurso];
  if (!coluna) return null;

  const limpo = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const employeeId = limpo(pedido.employee_id);
  const email = limpo(pedido.subject_email);
  const nome = limpo(pedido.subject_name);

  // recording_sessions e time_entries tem employee_id; os 4 que usam o nome
  // (security_violations, screen_captures, keystroke_logs, click_logs) e
  // policy_acknowledgments ficam por employee_name.
  if (coluna === "employee_id") return employeeId ? { coluna, valor: employeeId } : null;
  if (coluna === "email") return email ? { coluna, valor: email } : null;
  return nome ? { coluna, valor: nome } : null;
}

/**
 * Coluna de data usada no filtro de intervalo. A tabela de captura grava
 * captured_at e nao created_at; as demais usam created_at. Manter a
 * diferenca aqui evita erro de SQL em producao.
 */
export function colunaDeData(recurso: Recurso): "created_at" | "captured_at" {
  return recurso === "screen_captures" ? "captured_at" : "created_at";
}

/** Fontes do pacote completo que o titular recebe quando o pedido pede tudo. */
export function fontesDoPacote(tipo: string | null | undefined): readonly Recurso[] | null {
  return String(tipo ?? "") === TIPO_COMPLETO ? FONTES_DO_COMPLETO : null;
}

/** Nome do arquivo de uma fonte dentro do pacote (sem acento, sem barra). */
export function nomeDoArquivoDaFonte(recurso: Recurso, formato: "json" | "csv"): string {
  return `${recurso}.${formato}`;
}

export function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "object" ? JSON.stringify(v) : String(v);
  // Aspas duplicadas quando o conteudo tem separador, aspas ou quebra de linha.
  if (/[",\n\r;]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

// Cabecalho vem das chaves do primeiro registro. Conjunto vazio gera string
// vazia: responder `''` e melhor que um cabecalho fantasma que o usuario abre
// no Excel e nao encontra nada.
export function toCsv(linhas: Record<string, unknown>[] | null | undefined): string {
  if (!linhas || linhas.length === 0) return "";

  const colunas = Object.keys(linhas[0]);
  const cabecalho = colunas.map(csvEscape).join(",");
  const corpo = linhas.map((l) => colunas.map((c) => csvEscape(l[c])).join(","));

  return [cabecalho, ...corpo].join("\n");
}

export function contentTypeDe(formato: "json" | "csv"): string {
  return formato === "csv" ? "text/csv; charset=utf-8" : "application/json";
}
