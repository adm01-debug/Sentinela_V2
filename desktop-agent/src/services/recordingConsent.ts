import { createHash } from "crypto";

/**
 * Ciencia do colaborador sobre a gravacao continua de tela.
 *
 * Regra de negocio (LGPD art. 7, I / art. 8): a gravacao so pode comecar
 * depois que a pessoa foi informada e concordou. O aviso de tray e o toast
 * avisam que esta gravando, mas nao substituem o aceite -- por isso o campo
 * `consentAcknowledged` que sobe para `recording_sessions` passa a vir daqui,
 * e nao mais de um `true` fixo.
 *
 * Escopo do aceite: e local a estacao e vale para o texto exato que a pessoa
 * leu. Mudou o texto, o aceite antigo nao vale e a caixa volta a aparecer.
 */
export interface ConsentState {
  accepted: boolean;
  /** ISO do aceite registrado. */
  acceptedAt: string | null;
  /** Nome digitado por quem assinou. */
  signerName: string | null;
  /** SHA-256 do texto exibido, para provar o que foi aceito. */
  termsHash: string | null;
  /** Versao do termo. */
  version: string;
}

export const RECORDING_CONSENT_VERSION = "2026-12-continuous-recording";

export const RECORDING_CONSENT_TERMS = [
  "Esta estacao de trabalho sera gravada continuamente em video enquanto o Sentinela-Agent estiver conectado.",
  "A gravacao e feita em trechos curtos, enviada para o servidor da empresa e mantida por ate 7 dias, quando e descartada automaticamente.",
  "O acesso as gravacoes fica restrito a equipe autorizada da empresa e a finalidade e exclusivamente de seguranca da informacao, auditoria e cumprimento de politicas internas.",
  "O agente pode ser desconectado pelo usuario; enquanto conectado, o indicador na bandeja do sistema informa que a tela esta sendo gravada.",
  "Voce pode solicitar informacoes sobre o tratamento dos seus dados ao setor responsavel (DPO) da empresa.",
].join("\n\n");

export function termsHash(): string {
  return createHash("sha256")
    .update(`${RECORDING_CONSENT_VERSION}\n${RECORDING_CONSENT_TERMS}`)
    .digest("hex");
}

/** Aceite valido = aceito, texto atual (hash igual) e assinante registrado. */
export function isConsentValid(state: Partial<ConsentState> | undefined): boolean {
  if (!state) return false;
  return (
    state.accepted === true &&
    state.version === RECORDING_CONSENT_VERSION &&
    state.termsHash === termsHash() &&
    typeof state.signerName === "string" &&
    state.signerName.trim().length > 0
  );
}

/**
 * Monta o estado a gravar a partir do que a pessoa digitou. Devolve `null`
 * quando o nome nao serve -- quem chama trata como "nao aceitou".
 */
export function buildConsent(
  signerName: string | undefined,
  accepted: boolean,
  now: Date = new Date(),
): ConsentState | null {
  if (!accepted) return null;
  const name = (signerName ?? "").trim();
  if (name.length < 3) return null;
  return {
    accepted: true,
    acceptedAt: now.toISOString(),
    signerName: name,
    termsHash: termsHash(),
    version: RECORDING_CONSENT_VERSION,
  };
}
