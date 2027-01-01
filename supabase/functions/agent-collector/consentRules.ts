// E112: porteiro de consentimento da captura. A edge `agent-collector` so
// grava captura de tela (upload + linha em `screen_captures`) quando a empresa
// tem politica publicada E aceite vigente para a versao dela. Sem confirmacao
// (falta, revogado ou consulta que falhou) nao grava.
export interface AceiteVigente {
  policy_id: string;
  policy_version: string;
  collected_items: string[] | null;
  consent_id: string | null;
  signer_name: string | null;
  employee_name: string | null;
  accepted_at: string | null;
}

export type DecisaoCaptura =
  { ok: true; aceite: AceiteVigente } | { ok: false; code: string; motivo: string };

export function decidirCaptura(rows: AceiteVigente[] | null | undefined): DecisaoCaptura {
  const linha = Array.isArray(rows) ? rows[0] : null;
  if (!linha)
    return { ok: false, code: "POLICY_NOT_PUBLISHED", motivo: "empresa sem politica publicada" };
  if (!linha.policy_id || !linha.policy_version) {
    return { ok: false, code: "POLICY_NOT_PUBLISHED", motivo: "empresa sem politica publicada" };
  }
  if (!linha.consent_id || !linha.accepted_at) {
    return {
      ok: false,
      code: "CONSENT_REQUIRED",
      motivo: "sem aceite vigente para a versao publicada",
    };
  }
  return { ok: true, aceite: linha };
}

export async function consultarAceite(
  supabase: {
    rpc: (
      nome: string,
      args: Record<string, unknown>
    ) => PromiseLike<{ data: unknown; error: { message?: string } | null }>;
  },
  companyId: string
): Promise<DecisaoCaptura | { ok: false; code: "CONSENT_CHECK_FAILED"; motivo: string }> {
  try {
    const { data, error } = await supabase.rpc("aceite_captura_vigente", {
      p_company_id: companyId,
    });
    if (error) {
      console.error(`[agent-collector] consulta de aceite falhou: ${error.message ?? "erro"}`);
      return { ok: false, code: "CONSENT_CHECK_FAILED", motivo: "falha ao consultar aceite" };
    }
    return decidirCaptura(data as AceiteVigente[]);
  } catch (e) {
    console.error(
      `[agent-collector] consulta de aceite falhou: ${e instanceof Error ? e.message : "erro"}`
    );
    return { ok: false, code: "CONSENT_CHECK_FAILED", motivo: "falha ao consultar aceite" };
  }
}
