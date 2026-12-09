/**
 * Quando a sessao ao vivo pode ser aberta para um agente.
 *
 * Por que existe: a tela `/agents/:agentId/live` (`src/pages/LiveViewPage.tsx`)
 * existe, com hook (`useLiveViewSession`), edge (`live-view-authorize`),
 * consentimento do colaborador, trilha (`live_view_audit`) e relatorio
 * (`/admin/live-view-report`, esse no menu) — e **nenhuma tela do sistema
 * linkava para ela**. A funcionalidade estava pronta e inalcancavel.
 *
 * A regra de "online" e a MESMA da edge que autoriza
 * (`supabase/functions/live-view-authorize/index.ts`: `Date.now() - lastSeen <
 * 60_000`, senao responde 409 `agent_offline`). Repetir o numero aqui, com
 * teste que confere os dois lados, evita oferecer um botao que o backend recusa.
 */
export const AGENTE_ONLINE_MS = 60_000;

/** `true` quando o agente reportou atividade dentro da janela de online. */
export function agenteOnline(
  lastSeenAt: string | null | undefined,
  agora: number = Date.now()
): boolean {
  if (!lastSeenAt) return false;
  const visto = new Date(lastSeenAt).getTime();
  if (Number.isNaN(visto)) return false;
  // Identico a edge, de proposito, inclusive para timestamp no futuro (relogio
  // torto na estacao): divergir faria a tela esconder um botao que o backend
  // aceitaria, ou oferecer um que ele recusa.
  return agora - visto < AGENTE_ONLINE_MS;
}

/** Caminho da sessao ao vivo de um agente (`agent_keys.id`). */
export function caminhoAoVivo(agentKeyId: string): string {
  return `/agents/${agentKeyId}/live`;
}

/**
 * Por que o botao esta desabilitado, ou `null` quando pode abrir. O texto vai no
 * `title` do botao: antes o operador descobriria o motivo so depois do 409.
 */
export function motivoIndisponivel(agente: {
  is_active: boolean;
  last_seen_at: string | null;
}): string | null {
  if (!agente.is_active) return "Chave revogada: reative para abrir a sessao ao vivo.";
  if (!agenteOnline(agente.last_seen_at)) {
    return agente.last_seen_at
      ? "Agente offline (sem atividade no ultimo minuto)."
      : "Agente nunca se conectou.";
  }
  return null;
}
