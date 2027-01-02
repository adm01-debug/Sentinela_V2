// E112: decisao local de captura a partir da resposta do servidor
// (`aceite_captura_vigente` via agent-collector). A regra e a mesma do
// servidor: so captura com politica publicada E aceite vigente.
export interface AceiteGate {
  policyId: string;
  policyVersion: string;
  signerName: string | null;
  acceptedAt: string | null;
}

export type DecisaoGate =
  | { permite: true; aceite: AceiteGate }
  | { permite: false; motivo: "sem_politica" | "sem_aceite" | "falha_consulta" };

export function decidirGate(rows: unknown): DecisaoGate {
  const linha = Array.isArray(rows) ? (rows[0] as Record<string, unknown> | undefined) : undefined;
  if (!linha || !linha.policy_id || !linha.policy_version)
    return { permite: false, motivo: "sem_politica" };
  if (!linha.consent_id || !linha.accepted_at) return { permite: false, motivo: "sem_aceite" };
  return {
    permite: true,
    aceite: {
      policyId: String(linha.policy_id),
      policyVersion: String(linha.policy_version),
      signerName: typeof linha.signer_name === "string" ? linha.signer_name : null,
      acceptedAt: String(linha.accepted_at),
    },
  };
}

// Sem confirmacao do servidor (erro de rede, 403, formato inesperado) a
// decisao e NAO capturar.
export function decidirGatePorResposta(status: number, corpo: unknown): DecisaoGate {
  if (status !== 200) return { permite: false, motivo: "falha_consulta" };
  // 200 so vale como resposta quando traz `aceite`; sem o campo (formato
  // inesperado) tambem e falha de consulta, nao ausencia de aceite.
  if (!corpo || typeof corpo !== "object" || !("aceite" in corpo)) {
    return { permite: false, motivo: "falha_consulta" };
  }
  return decidirGate((corpo as { aceite: unknown }).aceite);
}
