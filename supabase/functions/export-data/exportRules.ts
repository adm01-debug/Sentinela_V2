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
  "activities",
  "violations",
  "devices",
  "keystroke_logs",
  "click_logs",
] as const;

export type Recurso = (typeof RECURSOS_PERMITIDOS)[number];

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
