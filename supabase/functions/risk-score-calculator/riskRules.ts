/**
 * Regras do calculo de risco comportamental (UEBA).
 *
 * Extraidas do handler para poderem ser provadas sem banco: aqui ficam o
 * veredito de alerta, o contrato que o alerta precisa cumprir e o resumo que
 * vai no corpo do e-mail.
 */

/** Intervalo minimo entre o score anterior e o atual para alertar. */
export const ALERT_DELTA_SIGMA = 2;

/** Piso de score para alertar: abaixo disso e ruido de baseline. */
export const ALERT_SCORE_MINIMO = 51;

/** Teto de caracteres de `description` no ViolationAlertSchema. */
export const DESCRICAO_MAXIMA = 2000;

export type NivelRisco = "low" | "medium" | "high" | "critical";

export function levelFromScore(score: number): NivelRisco {
  if (score >= 76) return "critical";
  if (score >= 51) return "high";
  if (score >= 26) return "medium";
  return "low";
}

/**
 * O alerta so pode ser enviado como service_role: process-violation-alert
 * chama `requireServiceRole` e recusa qualquer outro chamador.
 */
export function precisaServiceRole(): boolean {
  return true;
}

export function deveAlertar(entrada: {
  shadowMode: boolean;
  delta: number;
  score: number;
  /** Pontuacao anterior do funcionario; `undefined` = primeira pontuacao. */
  previousScore?: number;
}): boolean {
  if (entrada.shadowMode) return false;
  // Sem pontuacao anterior, a "variacao" seria contra zero: a estreia de
  // qualquer funcionario sairia como salto enorme (ex.: 60 - 0 = 60 > 20).
  if (typeof entrada.previousScore !== "number") return false;
  return entrada.delta > ALERT_DELTA_SIGMA * 10 && entrada.score >= ALERT_SCORE_MINIMO;
}

/** Pontuacao anterior guardada em `user_risk_scores` (linhas antigas podem nao ter numero). */
export function pontuacaoAnterior(
  anterior: { score?: number | string | null } | null | undefined
): number | undefined {
  if (!anterior || anterior.score === null || anterior.score === undefined) return undefined;
  if (typeof anterior.score === "string" && anterior.score.trim() === "") return undefined;
  const n = Number(anterior.score);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Modo de Calibracao (shadow) da empresa. `true` = calcula o score mas nao
 * dispara alerta. Sem registro vale `true` (recem instalado, o sistema ainda
 * aprende o normal). Atencao: `NaN` ou lixo tambem vira `true` -- so `false`
 * explicito desliga a calibracao.
 */
export function sombraDaLoja(features: Record<string, unknown> | null | undefined): boolean {
  if (!features) return true;
  return features.ueba_shadow !== false;
}

/** Severidade enviada ao processo de alerta: so `critical` e `high` chegam aqui. */
export function severidadeDoNivel(level: NivelRisco): "high" | "critical" {
  return level === "critical" ? "critical" : "high";
}

export function montarDescricao(entrada: {
  score: number;
  level: NivelRisco;
  delta: number;
  fatores: Array<{ nome: string; z: number }>;
  mitre: string[];
}): string {
  const listaFatores =
    entrada.fatores.map((f) => `${f.nome} (z=${f.z})`).join(", ") || "nenhum acima do limiar";
  const texto =
    `Score de risco em ${entrada.score} (${entrada.level}), variacao de ${entrada.delta} ` +
    `em relacao ao calculo anterior. Fatores: ${listaFatores}` +
    (entrada.mitre.length > 0 ? `. MITRE: ${entrada.mitre.join(", ")}` : "");
  // O schema recusa > 2000 com 400 e o alerta some; com muitos fatores ligados
  // a descricao passa do teto. Corta com reticencia em vez de arriscar a recusa.
  if (texto.length <= DESCRICAO_MAXIMA) return texto;
  return `${texto.slice(0, DESCRICAO_MAXIMA - 1)}…`;
}

export interface AlertaUeba {
  employee_name: string;
  violation_type: string;
  severity: "high" | "critical";
  policy_name: string;
  description: string;
  company_id?: string;
  notify_managers: boolean;
}

/**
 * Monta o corpo que process-violation-alert aceita. Devolve `null` quando o
 * dado minimo nao existe -- melhor nao alertar do que mandar e tomar 400.
 */
export function avisoDeRisco(entrada: {
  nome: string;
  companyId: string | null;
  score: number;
  level: NivelRisco;
  delta: number;
  fatores: Array<{ nome: string; z: number }>;
  mitre: string[];
}): AlertaUeba | null {
  const nome = (entrada.nome ?? "").trim();
  if (!nome) return null;
  return {
    employee_name: nome,
    violation_type: "Anomalia comportamental (UEBA)",
    severity: severidadeDoNivel(entrada.level),
    policy_name: "Deteccao de anomalia comportamental",
    description: montarDescricao(entrada),
    company_id: entrada.companyId ?? undefined,
    notify_managers: true,
  };
}

/**
 * Chave do header que prova a identidade do chamador para
 * process-violation-alert.
 */
export function headerDaServiceRole(chave: string | undefined): Record<string, string> | undefined {
  const limpa = (chave ?? "").trim();
  if (!limpa) return undefined;
  return { Authorization: `Bearer ${limpa}` };
}
