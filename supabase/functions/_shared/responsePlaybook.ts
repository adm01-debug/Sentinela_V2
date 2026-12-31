// ------------------------------------------------------- response playbooks
//
// "Playbook SOAR" aqui e a resposta automatica a uma violacao de severidade
// alta: em vez de so apagar o alerta no e-mail do gestor, o produto age.
//
// O desenho e deliberadamente conservador, porque toda acao daqui mexe em
// acesso de pessoa:
//
// - **So reduz acesso, nunca concede.** As acoes disponiveis hoje sao
//   suspender o colaborador (`employees.status`) e registrar o caso na trilha.
//   Nenhuma delas abre permissao, entao um erro de severidade causa atrito,
//   nao brecha.
// - **Isencao vigente nao e suspensa.** `policy_exemptions` existe exatamente
//   para o colaborador que o RH decidiu nao punir; o playbook respeita.
// - **Acao irreversivel pede confirmacao.** Suspender exige
//   `settings.auto_suspend = true`; o padrao e so avisar e registrar.
// - **Toda decisao vira registro**, com o motivo - inclusive quando o playbook
//   decide nao agir.

export type PlaybookSeverity = "low" | "medium" | "high" | "critical";

export type PlaybookAction =
  /** Colaborador tem isencao vigente em `policy_exemptions`: nada a fazer. */
  | "exempt"
  /** Severidade baixa/desconhecida: o playbook nao age. */
  | "below_threshold"
  /** Pedido de suspensao sem a flag de auto-suspensao ligada. */
  | "requires_confirmation"
  /** Suspensao aplicada. */
  | "suspended"
  /** Suspensao pedida mas o colaborador ficou sem vinculo em `employees`. */
  | "not_linked";

export interface PlaybookSettings {
  /** `settings.auto_suspend` da empresa. Ausente = desligado. */
  autoSuspend: boolean;
  /** Severidades que disparam acao (padrao: `high`, `critical`). */
  severities: PlaybookSeverity[];
}

export interface PlaybookInput {
  severity: string | null | undefined;
  /** Linha de `policy_exemptions` do colaborador, quando houver. */
  exemption?: { expires_at: string | null } | null;
  /** Id do colaborador em `employees`, quando resolvido. */
  employeeId?: string | null;
  settings?: Partial<PlaybookSettings> | null;
  /** Instante de referencia (testes). */
  now?: Date;
}

export interface PlaybookDecision {
  action: PlaybookAction;
  /** Motivo legivel, gravado na trilha junto da violacao. */
  reason: string;
  /** Suspender de fato o colaborador. */
  suspend: boolean;
}

const SEVERIDADES_PADRAO: PlaybookSeverity[] = ["high", "critical"];

function normalizaSeveridade(valor: string | null | undefined): PlaybookSeverity | null {
  const v = (valor ?? "").toLowerCase();
  const valido = (SEVERIDADES_PADRAO as string[]).concat(["low", "medium"]).includes(v);
  return valido ? (v as PlaybookSeverity) : null;
}

/** Isencao vale se nao tem prazo ou se o prazo ainda nao passou. */
export function isencaoVigente(
  exemption: { expires_at: string | null } | null | undefined,
  now: Date = new Date()
): boolean {
  if (!exemption) return false;
  if (!exemption.expires_at) return true;
  const expira = new Date(exemption.expires_at);
  if (Number.isNaN(expira.getTime())) return true;
  return expira.getTime() > now.getTime();
}

/**
 * Decide a resposta automatica para uma violacao. Funcao pura: a edge consulta
 * isencao, colaborador e configuracao e passa tudo aqui.
 */
export function decideResponse(input: PlaybookInput): PlaybookDecision {
  const now = input.now ?? new Date();
  const severidade = normalizaSeveridade(input.severity);
  const gatilhos = input.settings?.severities?.length
    ? input.settings.severities
    : SEVERIDADES_PADRAO;

  if (isencaoVigente(input.exemption, now)) {
    return {
      action: "exempt",
      reason: "Colaborador tem isencao vigente registrada — o playbook nao age.",
      suspend: false,
    };
  }

  if (!severidade || !gatilhos.includes(severidade)) {
    return {
      action: "below_threshold",
      reason: `Severidade ${severidade ?? "nao informada"} fica abaixo do gatilho do playbook (${gatilhos.join(", ")}).`,
      suspend: false,
    };
  }

  if (!input.settings?.autoSuspend) {
    return {
      action: "requires_confirmation",
      reason: `Acao indicada: suspender o acesso. Nao aplicada porque a suspensao automatica esta desligada nas configuracoes.`,
      suspend: false,
    };
  }

  if (!input.employeeId) {
    return {
      action: "not_linked",
      reason: `Acao indicada: suspender o acesso. Nao aplicada porque o colaborador nao foi encontrado em employees pelo nome.`,
      suspend: false,
    };
  }

  return {
    action: "suspended",
    reason: `Acesso suspenso automaticamente pela severidade ${severidade}.`,
    suspend: true,
  };
}
