/**
 * Laudo de caso forense: conteudo, identificador e assinatura.
 *
 * O laudo sai so de um caso forense (decisao D30) e e montado no servidor: o
 * navegador recebe o conteudo pronto e apenas desenha o PDF. Assinatura
 * calculada no cliente atestaria qualquer texto que o cliente mandasse.
 *
 * Tudo aqui e funcao pura, para o contrato com `reportVerification.ts` (o
 * formato que o portal publico aceita) ser testavel sem rede e sem banco.
 */

export const TIPO_LAUDO_FORENSE = "forensic_case";
export const FORMATO_LAUDO = "laudo-forense-v1";

/**
 * Teto de linhas por consulta. O PostgREST corta em 1000 sem avisar, e laudo
 * com evento faltando seria documento falso: quem bate no teto e recusado.
 */
export const LIMITE_DE_LINHAS = 1000;

export interface CasoRow {
  id: string;
  company_id: string;
  title: string;
  summary: string | null;
  severity: string;
  status: string;
  employee_name: string | null;
  due_at: string | null;
  resolution: string | null;
  closed_at: string | null;
  created_at: string;
}

export interface EventoRow {
  source: string;
  source_id: string;
  occurred_at: string | null;
  label: string | null;
  created_at: string;
}

export interface AtividadeRow {
  action: string;
  created_at: string;
}

export interface ConteudoDoLaudo {
  formato: string;
  report_id: string;
  emitido_em: string;
  caso: Omit<CasoRow, "company_id">;
  eventos: EventoRow[];
  atividades: AtividadeRow[];
}

/** Copia campo a campo: coluna nova na tabela nao entra no laudo sem decisao. */
export function montarConteudo(entrada: {
  reportId: string;
  emitidoEm: string;
  caso: CasoRow;
  eventos: EventoRow[];
  atividades: AtividadeRow[];
}): ConteudoDoLaudo {
  const { caso } = entrada;
  return {
    formato: FORMATO_LAUDO,
    report_id: entrada.reportId,
    emitido_em: entrada.emitidoEm,
    caso: {
      id: caso.id,
      title: caso.title,
      summary: caso.summary,
      severity: caso.severity,
      status: caso.status,
      employee_name: caso.employee_name,
      due_at: caso.due_at,
      resolution: caso.resolution,
      closed_at: caso.closed_at,
      created_at: caso.created_at,
    },
    eventos: entrada.eventos.map((e) => ({
      source: e.source,
      source_id: e.source_id,
      occurred_at: e.occurred_at,
      label: e.label,
      created_at: e.created_at,
    })),
    atividades: entrada.atividades.map((a) => ({ action: a.action, created_at: a.created_at })),
  };
}

/** JSON com chaves ordenadas: o mesmo conteudo gera sempre a mesma assinatura. */
export function jsonCanonico(valor: unknown): string {
  if (Array.isArray(valor)) return `[${valor.map(jsonCanonico).join(",")}]`;
  if (valor && typeof valor === "object") {
    const objeto = valor as Record<string, unknown>;
    const pares = Object.keys(objeto)
      .filter((chave) => objeto[chave] !== undefined)
      .sort()
      .map((chave) => `${JSON.stringify(chave)}:${jsonCanonico(objeto[chave])}`);
    return `{${pares.join(",")}}`;
  }
  return JSON.stringify(valor ?? null);
}

export async function sha256Hex(bytes: BufferSource): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function assinar(conteudo: ConteudoDoLaudo): Promise<string> {
  return sha256Hex(new TextEncoder().encode(jsonCanonico(conteudo)));
}

/** `SNL-AAAAMMDD-` + 16 hex aleatorios (64 bits): impossivel de adivinhar em varredura. */
export function novoReportId(agora: Date): string {
  const aleatorio = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
  const dia = agora.toISOString().slice(0, 10).replaceAll("-", "");
  return `SNL-${dia}-${aleatorio.toUpperCase()}`;
}
