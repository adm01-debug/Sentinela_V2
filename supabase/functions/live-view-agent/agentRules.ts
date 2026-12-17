/**
 * Regras puras do lado-agente do Live View.
 *
 * A edge `live-view-agent` era o unico ponto do fluxo sem teste: o agente
 * desktop nao tem JWT, entao dependia dela para consentir, subir e encerrar.
 * Os tres defeitos abaixo nasciam exatamente neste arquivo.
 */

export type ConsentState = "granted" | "denied" | "not_required" | "pending" | "timeout";

export type EstadoSessao = "pending" | "active" | "ended" | "denied" | "error" | string;

const ESTADOS_TERMINAIS: readonly string[] = ["ended", "denied", "error"];

/** Estados em que reenviar consentimento e uma acao nova, nao uma sobrescrita. */
export function estadoTerminal(status: unknown): boolean {
  return typeof status === "string" && ESTADOS_TERMINAIS.includes(status);
}

/**
 * Reenvio do consentimento.
 *
 * Antes, um segundo `consent` sobrescrevia o primeiro sem olhar o estado: o
 * colaborador que via a tela duas vezes (ou um agente que repete a chamada
 * por timeout) mudava de "granted" para "denied" ao vivo, e vice-versa, sem
 * ninguem saber qual foi a decisao real. Agora a primeira decisao vence.
 */
export function permiteNovaDecisao(
  consentimentoAtual: ConsentState | string | null | undefined,
  status: unknown
): { permitido: boolean; motivo?: "ja_decidido" | "sessao_encerrada" } {
  if (estadoTerminal(status)) {
    return { permitido: false, motivo: "sessao_encerrada" };
  }
  if (consentimentoAtual === "granted" || consentimentoAtual === "denied") {
    return { permitido: false, motivo: "ja_decidido" };
  }
  return { permitido: true };
}

/**
 * Consentimento que autoriza a transicao para `active`.
 *
 * `consent_state` aceita `not_required` (sessoes abertas por politica da
 * empresa). Comparar so com `"granted"` recusava essas sessoes com 409:
 * a politica dizia que nao precisava, e o agente recusava de todo jeito.
 */
export function consentimentoPermiteAtivar(
  consentimento: ConsentState | string | null | undefined,
  consentGranted?: boolean | null
): boolean {
  if (consentimento === "granted") return true;
  if (consentimento === "not_required") return consentGranted !== false;
  return false;
}

/**
 * Sessao que ja terminou nao pode ser "ressuscitada".
 *
 * O agente de desktop reconecta e repete `active` depois de queda de rede. Se
 * a sessao ja tinha `ended_at` (viewer parou, teto de 30 min estourado), o
 * update voltava ela para `active` com `ended_at` preenchido e status ativo:
 * a sessao aparecia como ativa no painel do admin e nos relatorios.
 */
export function podeReativar(
  status: unknown,
  endedAt: string | null | undefined
): { pode: boolean; motivo?: "sessao_encerrada" } {
  if (endedAt) return { pode: false, motivo: "sessao_encerrada" };
  if (estadoTerminal(status)) return { pode: false, motivo: "sessao_encerrada" };
  return { pode: true };
}

/**
 * Encerramento idempotente: repetir `ended` nao pode trocar o motivo original.
 *
 * O agente manda `ended` de novo ao reconectar. Antes, cada reenvio
 * sobrescrevia `end_reason` — um `max_duration` virava `viewer_stopped` e a
 * auditoria perdia a causa real do encerramento.
 */
export function motivoDeEncerramento(
  status: unknown,
  endedAt: string | null | undefined,
  motivoAtual: string | null | undefined,
  motivoPedido: string | null | undefined
): { jaEncerrada: boolean; motivo: string } {
  if (endedAt || estadoTerminal(status)) {
    return { jaEncerrada: true, motivo: motivoAtual ?? "viewer_stopped" };
  }
  return { jaEncerrada: false, motivo: motivoPedido ?? "viewer_stopped" };
}
