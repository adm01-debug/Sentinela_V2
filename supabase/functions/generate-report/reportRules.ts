/**
 * Regras de decisao do `generate-report`.
 *
 * A edge calcula o relatorio e grava em `ai_analysis_reports`. Cada ramo sem
 * teste custou um defeito real:
 *
 * 1. `type` desconhecido passava em silencio: nenhum ramo do if tratava o
 *    valor, `reportData` ficava `{}` e a edge gravava uma linha vazia e devolvia
 *    `status: completed` -- o usuario via "relatorio gerado" com zero dado.
 *    `CustomReportsPage` e `scheduled_reports.report_type` mandam `custom` e
 *    `security`, que nunca tiveram ramo.
 * 2. `attendance` comparava `attendance_records.date` (`date`) com ISO completo
 *    (`2026-12-17T04:00:00.000Z`). O Postgres interpreta a string com hora como
 *    inicio do dia em UTC no limite superior, entao o dia final ficava de fora
 *    -- o relatorio perdia o ultimo dia do periodo.
 * 3. `report_type` ia cru para `ai_analysis_reports.report_type`, sem lista de
 *    valores aceitos: qualquer string virava linha.
 * 4. Periodo invertido (`startDate` depois de `endDate`) devolvia zero linha e
 *    `status: completed`, escondendo o erro do usuario.
 */

/** Tipos que a edge sabe calcular de fato. */
export const TIPOS_CALCULAVEIS = [
  "productivity",
  "violations",
  "activity",
  "keystroke",
  "attendance",
  "summary",
] as const;

export type TipoCalculavel = (typeof TIPOS_CALCULAVEIS)[number];

/**
 * Alias de tipo aceito pelo produto -> tipo que a edge sabe calcular.
 * `custom` e o rotulo de "relatorio personalizado" na UI e `security` aparece
 * em `schemas.ts`; ambos precisam de um calculo real por tras.
 */
const ALIASES: Record<string, TipoCalculavel> = {
  custom: "summary",
  security: "violations",
  produtividade: "productivity",
  violacoes: "violations",
  atividade: "activity",
  presenca: "attendance",
  resumo: "summary",
};

/**
 * Traduz o tipo pedido para um calculo que existe.
 * Devolve `null` quando nao ha calculo para o valor -- o chamador deve recusar
 * com 400 em vez de gravar um relatorio vazio marcado como concluido.
 */
export function resolverTipo(tipo: unknown): TipoCalculavel | null {
  if (typeof tipo !== "string") return null;
  const limpo = tipo.trim().toLowerCase();
  if (limpo.length === 0) return null;
  if ((TIPOS_CALCULAVEIS as readonly string[]).includes(limpo)) {
    return limpo as TipoCalculavel;
  }
  return ALIASES[limpo] ?? null;
}

/** O tipo pedido existe mas nao tem calculo proprio (so alias)? */
export function foiTraduzido(tipoPedido: unknown, resolvido: TipoCalculavel | null): boolean {
  if (!resolvido) return false;
  const limpo = typeof tipoPedido === "string" ? tipoPedido.trim().toLowerCase() : "";
  return limpo.length > 0 && limpo !== resolvido;
}

/**
 * Valor inicial do filtro. O campo de data e `date` (sem hora) em
 * `attendance_records`, e comparar com ISO completo empurra o limite superior
 * para o dia seguinte em UTC -- por isso aqui sai sempre `YYYY-MM-DD`.
 */
export function inicioDoDia(valor: string | null | undefined): string | null {
  const data = interpretarData(valor);
  if (!data) return null;
  return data.toISOString().slice(0, 10);
}

/**
 * Valor final do filtro, sempre `YYYY-MM-DD`. Comparar um `date` com
 * `2026-12-17T23:59:59.999Z` faz o Postgres comparar contra a data que o
 * timestamp cai, entao datas proximas da meia-noite local perdiam o dia.
 */
export function fimDoDia(valor: string | null | undefined): string | null {
  const data = interpretarData(valor);
  if (!data) return null;
  return data.toISOString().slice(0, 10);
}

function ehInformado(valor: unknown): boolean {
  return typeof valor === "string" && valor.trim().length > 0;
}

function interpretarData(valor: unknown): Date | null {
  if (typeof valor !== "string") return null;
  const limpo = valor.trim();
  if (limpo.length === 0) return null;
  // `new Date("2026-13-45")` nao vira Invalid Date em todos os motores: compara
  // o texto de volta antes de confiar.
  const data = new Date(limpo);
  if (Number.isNaN(data.getTime())) return null;
  return data;
}

/** A string pode virar data valida? */
export function dataValida(valor: unknown): boolean {
  return interpretarData(valor) !== null;
}

/**
 * Periodo normalizado. Sem `startDate`/`endDate` usa os ultimos 30 dias (era o
 * comportamento anterior). Devolve `null` quando uma das pontas e invalida ou
 * quando o inicio vem depois do fim -- relatorio de periodo invertido devolve
 * zero linha e parecia "concluido com sucesso".
 */
export function normalizarPeriodo(
  inicio: unknown,
  fim: unknown,
  agora: Date = new Date(),
  diasPadrao = 30
): { inicio: string; fim: string } | null {
  // Valor presente mas invalido nao pode virar "sem filtro": o usuario pediu um
  // periodo e receberia outro sem saber.
  const inicioInformado = ehInformado(inicio);
  const fimInformado = ehInformado(fim);
  let inicioData = interpretarData(inicio);
  let fimData = interpretarData(fim);
  if (inicioInformado && !inicioData) return null;
  if (fimInformado && !fimData) return null;

  if (!inicioData && !fimData) {
    fimData = agora;
    inicioData = new Date(agora.getTime() - diasPadrao * 24 * 60 * 60 * 1000);
  } else if (!inicioData) {
    // So o fim veio: usa os 30 dias anteriores a ele, nao a "agora".
    inicioData = new Date((fimData ?? agora).getTime() - diasPadrao * 24 * 60 * 60 * 1000);
  } else if (!fimData) {
    fimData = agora;
  }
  if (!inicioData || !fimData) return null;

  if (inicioData.getTime() > fimData.getTime()) return null;
  return { inicio: inicioData.toISOString(), fim: fimData.toISOString() };
}

/**
 * Razao de produtividade em %. `0` quando nao ha tempo medido evita `NaN`
 * (divisao por zero virava NaN e o JSON serializava como `null`).
 */
export function razaoDeProdutividade(produtivo: number, improvutivo: number): number {
  const p = Number.isFinite(produtivo) ? produtivo : 0;
  const i = Number.isFinite(improvutivo) ? improvutivo : 0;
  const total = p + i;
  if (total <= 0) return 0;
  return Math.round((p / total) * 100);
}

/** Soma tolerante a nulo/NaN nas colunas numericas dos logs. */
export function somar(
  linhas: ReadonlyArray<Record<string, unknown>> | null | undefined,
  campo: string
): number {
  if (!Array.isArray(linhas)) return 0;
  let total = 0;
  for (const linha of linhas) {
    const valor = linha?.[campo];
    if (typeof valor === "number" && Number.isFinite(valor)) total += valor;
  }
  return total;
}

/** Titulo legivel do relatorio; `name` do corpo tem prioridade sobre o tipo. */
export function tituloDoRelatorio(
  name: unknown,
  tipo: string,
  periodo: { inicio: string; fim: string }
): string {
  const nome = typeof name === "string" ? name.trim() : "";
  const inicio = periodo.inicio.slice(0, 10);
  const fim = periodo.fim.slice(0, 10);
  if (nome.length > 0) return `Relatorio ${nome} (${tipo}) de ${inicio} a ${fim}`;
  return `Relatorio ${tipo} de ${inicio} a ${fim}`;
}
