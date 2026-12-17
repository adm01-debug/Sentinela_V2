// Regras de autorizacao da transmissao de tela. Ficam aqui, e nao soltas no
// handler, porque cada uma decide se um admin pode ou nao assistir a tela de
// um colaborador: errar para o lado permissivo vira vazamento de dados, e
// errar para o lado restritivo derruba o suporte ao vivo.
//
// A ordem importa: barreiras de identidade antes de barreiras de capacidade.
// Responder "limite atingido" para quem nem podia pedir a sessao revelaria
// que aquele agente existe.

export const MAX_SESSOES_POR_ADMIN = 3;
export const MAX_SESSOES_POR_AGENTE = 1;
export const JANELA_ONLINE_MS = 60_000;
export const VALIDADE_SESSAO_MS = 5 * 60_000;

export interface Agente {
  id: string;
  company_id: string;
  last_seen_at: string | null;
  is_active: boolean;
}

export interface Pedido {
  isAdmin: boolean;
  mesmaEmpresa: boolean;
}

export type Recusa =
  | "agent_not_found"
  | "agent_inactive"
  | "forbidden"
  | "rate_limit_admin"
  | "agent_busy"
  | "agent_offline";

export type Decisao = { ok: true } | { ok: false; erro: Recusa };

// Agente sumido (nunca visto) nao esta online: `null` vira 0 e cai fora da janela.
export function estaOnline(lastSeen: string | null, agora: number): boolean {
  const t = lastSeen ? new Date(lastSeen).getTime() : 0;
  if (!Number.isFinite(t)) return false;
  return agora - t < JANELA_ONLINE_MS;
}

export function decidir(
  agente: Agente | null,
  pedido: Pedido,
  contagem: { porAdmin: number; porAgente: number },
  agora: number,
): Decisao {
  if (!agente) return { ok: false, erro: "agent_not_found" };
  if (!agente.is_active) return { ok: false, erro: "agent_inactive" };
  // Precisa do papel E do vinculo: admin de outra empresa nao assiste nada.
  if (!pedido.isAdmin || !pedido.mesmaEmpresa) return { ok: false, erro: "forbidden" };
  if (contagem.porAdmin >= MAX_SESSOES_POR_ADMIN) return { ok: false, erro: "rate_limit_admin" };
  if (contagem.porAgente >= MAX_SESSOES_POR_AGENTE) return { ok: false, erro: "agent_busy" };
  if (!estaOnline(agente.last_seen_at, agora)) return { ok: false, erro: "agent_offline" };
  return { ok: true };
}

export function statusDoErro(erro: Recusa): number {
  switch (erro) {
    case "agent_not_found":
      return 404;
    case "forbidden":
      return 403;
    case "rate_limit_admin":
      return 429;
    default:
      return 409;
  }
}

export function expiraEm(agora: number): string {
  return new Date(agora + VALIDADE_SESSAO_MS).toISOString();
}

// Sessao que consome vaga: pendente ou ativa. Encerrada nao bloqueia ninguem.
export const STATUS_OCUPAM_VAGA = ["pending", "active"] as const;