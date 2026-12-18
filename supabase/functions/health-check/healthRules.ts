/**
 * Regras do `health-check` — o cartao "System Status" do dashboard.
 *
 * O painel (`useDashboardWidgets.useSystemStatus`) consulta esta edge a cada
 * 60 s. Defeitos encontrados na execucao:
 *
 * - O status nunca virava `unhealthy`, por mais que banco e storage estivessem
 *   fora. O ternario `healthy ? 200 : degraded ? 200 : 503` e o `degraded` em
 *   todo erro faziam o endpoint responder 200 com `status: "degraded"` mesmo
 *   sem banco. Quem monitora por status HTTP (o caso normal) nunca era avisado.
 * - `detailed`/`include_db`/`include_storage` invalidos devolviam 400. Um
 *   monitor externo que mandasse `?include_db=1` recebia "erro" no lugar da
 *   saude. Parametro desconhecido deve ser ignorado, nao derrubar o check.
 * - As verificacoes rodavam em serie: o tempo total era a soma das latencias e
 *   o check podia encostar no timeout mesmo com tudo saudavel.
 * - A checagem de "functions" era `{ status: "healthy" }` fixo: o proprio nome
 *   dizia que a edge esta no ar (se respondeu, esta), mas o campo custava
 *   credibilidade no painel e ocupava a linha de detalhe.
 */

export type EstadoServico = "healthy" | "degraded" | "unhealthy";
export type EstadoPlataforma = "healthy" | "degraded" | "unhealthy";

/** Acima disso a latencia aparece como degradada, mesmo com resposta certa. */
export const LATENCIA_LENTA_MS = 2000;

/**
 * Estado de um servico a partir da consulta real.
 *
 * - erro → `unhealthy`;
 * - respondeu, mas lento (> 2 s) → `degraded`, porque esta no limite do
 *   timeout e o usuario ja sente;
 * - respondeu rapido → `healthy`.
 */
export function estadoDoServico(erro: unknown, latenciaMs: number): EstadoServico {
  if (erro) return "unhealthy";
  if (latenciaMs > LATENCIA_LENTA_MS) return "degraded";
  return "healthy";
}

/**
 * Estado da plataforma a partir dos servicos verificados.
 *
 * - nenhum servico verificado: `healthy` (a edge esta respondendo);
 * - algum `unhealthy`: `degraded` — a plataforma continua operando para o que
 *   nao depende daquele servico (a tela, o login), mas ha falha real;
 * - tudo `healthy`: `healthy`;
 * - todos `unhealthy`: `unhealthy`.
 */
export function estadoDaPlataforma(estados: ReadonlyArray<EstadoServico>): EstadoPlataforma {
  const verificados = estados.filter(Boolean);
  if (verificados.length === 0) return "healthy";
  const ruins = verificados.filter((e) => e === "unhealthy").length;
  if (ruins === 0) return "healthy";
  if (ruins === verificados.length) return "unhealthy";
  return "degraded";
}

/**
 * Codigo HTTP que o monitor externo le.
 *
 * 200 so com tudo saudavel (ou nada verificado); **503** quando qualquer
 * servico esta fora — e o que faz um monitor de uptime acordar o time. 207 para
 * degradado: o servico responde e a leitura e valida, mas nao esta bom.
 */
export function statusHttpDoEstado(estado: EstadoPlataforma): number {
  if (estado === "healthy") return 200;
  if (estado === "degraded") return 207;
  return 503;
}

/** `"true"`/`"1"`/`"yes"` ligam; qualquer outra coisa (ou ausencia) desliga. */
export function paramLigado(valor: string | null | undefined): boolean {
  const v = String(valor ?? "")
    .trim()
    .toLowerCase();
  return v === "true" || v === "1" || v === "yes" || v === "on";
}

export interface OpcoesDoCheck {
  detailed: boolean;
  includeDb: boolean;
  includeStorage: boolean;
}

/**
 * Quais verificacoes rodar. Parametro invalido e ignorado, nunca 400: um
 * monitor nao pode receber "erro de parametro" no lugar da saude.
 */
export function opcoesDoCheck(params: URLSearchParams): OpcoesDoCheck {
  const detailed = paramLigado(params.get("detailed"));
  const includeDb = paramLigado(params.get("include_db"));
  const includeStorage = paramLigado(params.get("include_storage"));
  // `detailed` liga tudo; os especificos ligam so o que foi pedido.
  return { detailed, includeDb: detailed || includeDb, includeStorage: detailed || includeStorage };
}
