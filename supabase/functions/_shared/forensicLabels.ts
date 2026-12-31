/**
 * Rotulos em portugues impressos no laudo. A edge nao importa de `src/`, entao
 * a lista e repetida aqui; `src/test/laudo-rotulos.test.ts` falha se divergir.
 */
export const ROTULO_DA_SITUACAO: Record<string, string> = {
  open: "Aberto",
  investigating: "Em investigação",
  pending_action: "Aguardando ação",
  closed: "Encerrado",
};

export const ROTULO_DA_FONTE: Record<string, string> = {
  security_violation: "Infração",
  dlp_incident: "DLP",
  screen_capture: "Captura",
  settings_audit: "Configuração",
  user_session: "Sessão",
};

export const ROTULO_DA_SEVERIDADE: Record<string, string> = {
  critical: "Crítica",
  high: "Alta",
  medium: "Média",
  low: "Baixa",
};

/** As tres primeiras acoes vem do trigger do banco; a ultima, da emissao do laudo. */
export const ROTULO_DA_ACAO: Record<string, string> = {
  case_opened: "Caso aberto",
  case_updated: "Caso atualizado",
  case_closed: "Caso encerrado",
  report_issued: "Laudo emitido",
};
