// Catalogo das edge functions publicadas (supabase/config.toml).
//
// O painel admin de integracoes confere no gateway, a cada 30s, quais destas
// funcoes estao no ar; funcao que responde 404 aparece como fora do ar.
// node scripts/ci/edge-functions-covered.mjs falha se uma funcao publicada
// ficar de fora - mantenha o catalogo e o painel em sincronia.

export interface EdgeFunctionEntry {
  /** Nome da pasta em supabase/functions. */
  name: string;
  /** Grupo exibido no painel. */
  group: string;
  /** Texto curto em PT-BR; o painel usa os rotulos do grupo "Funcao essencial". */
  label: string;
}

export const EDGE_FUNCTIONS: EdgeFunctionEntry[] = [
  { name: "acknowledge-violation", group: "Funcao essencial", label: "Ciência de violação" },
  { name: "admin-invite-user", group: "Administracao", label: "Convidar usuario" },
  { name: "admin-remove-user", group: "Administracao", label: "Remover usuario" },
  { name: "agent-collector", group: "Coleta do agente", label: "Coleta de dados do agente" },
  { name: "analyze-activity", group: "Analise", label: "Analise de atividade" },
  { name: "award-gamification-points", group: "Gamificacao", label: "Pontuação" },
  { name: "behavior-pattern", group: "Analise", label: "Padrao de comportamento" },
  {
    name: "behavioral-baseline-builder",
    group: "Analise",
    label: "Baseline comportamental (UEBA)",
  },
  { name: "check-geofence", group: "Monitoramento", label: "Cerca virtual" },
  { name: "data-retention-enforcer", group: "Retencao", label: "Expurgo por retencao" },
  { name: "delete-user-data", group: "Funcao essencial", label: "Exclusão LGPD" },
  { name: "dlp-incident-report", group: "Funcao essencial", label: "Relato DLP" },
  { name: "dlp-policy-sync", group: "DLP", label: "Sincronizacao de politica" },
  { name: "escalate-dispute-sla", group: "Comunicacao", label: "Escalonamento de contestação" },
  { name: "expire-recordings", group: "Retencao", label: "Expirar gravacoes" },
  { name: "export-data", group: "Funcao essencial", label: "Exportação de dados" },
  { name: "generate-insights", group: "Analise", label: "Insights" },
  { name: "generate-report", group: "Relatorios", label: "Gerar relatorio" },
  { name: "get-mapbox-token", group: "Mapa", label: "Token do Mapbox" },
  { name: "health-check", group: "Infraestrutura", label: "Verificacao de saude" },
  { name: "vigia-360", group: "Relatorios", label: "Vigia da porta do Promo 360" },
  { name: "indicadores-360", group: "Relatorios", label: "Indicadores para o Promo 360" },
  { name: "ingest-file-transfer", group: "Coleta do agente", label: "Transferencia de arquivo" },
  {
    name: "ingest-collaboration-event",
    group: "Integracoes",
    label: "Evento de colaboracao",
  },
  { name: "live-view-agent", group: "Monitoramento", label: "Sessao ao vivo (agente)" },
  { name: "live-view-authorize", group: "Monitoramento", label: "Sessao ao vivo" },
  { name: "mcp-query", group: "Infraestrutura", label: "Consulta MCP" },
  { name: "mobile-collector", group: "Coleta do agente", label: "Coleta mobile" },
  { name: "natural-language-query", group: "Analise", label: "Busca em linguagem natural" },
  {
    name: "notify-dispute-decision",
    group: "Comunicacao",
    label: "Aviso de decisao de contestação",
  },
  { name: "notify-new-device", group: "Comunicacao", label: "Aviso de novo dispositivo" },
  { name: "ocr-screenshot", group: "Analise", label: "OCR de captura de tela" },
  { name: "pending-employee-violations", group: "Funcao essencial", label: "Violações pendentes" },
  { name: "predict-anomaly", group: "Analise", label: "Previsao de anomalia" },
  { name: "process-violation-alert", group: "Funcao essencial", label: "Alerta de violação" },
  { name: "rate-limit-logs", group: "Infraestrutura", label: "Limite de logs" },
  { name: "scim-v2", group: "Integracoes", label: "Provisionamento SCIM" },
  { name: "risk-score-calculator", group: "Analise", label: "Score de risco" },
  { name: "send-email-notification", group: "Comunicacao", label: "E-mail" },
  { name: "send-password-reset", group: "Autenticacao", label: "Redefinicao de senha" },
  { name: "send-push-notification", group: "Comunicacao", label: "Push" },
  { name: "send-scheduled-report", group: "Relatorios", label: "Relatorio agendado" },
  { name: "send-slack-notification", group: "Comunicacao", label: "Slack" },
  { name: "send-webhook", group: "Comunicacao", label: "Webhook" },
  { name: "send-whatsapp", group: "Comunicacao", label: "WhatsApp" },
  { name: "siem-forwarder", group: "Integracoes", label: "Encaminhamento SIEM" },
  { name: "slack-dlq-bulk-replay", group: "Slack", label: "Reprocessar DLQ em lote" },
  { name: "slack-dlq-replay", group: "Slack", label: "Reprocessar item da DLQ" },
  { name: "slack-fallback-test", group: "Slack", label: "Teste de fallback" },
  { name: "slack-mttr-monitor", group: "Slack", label: "Monitor de MTTR" },
  { name: "slack-notify", group: "Slack", label: "Notificação" },
  { name: "slack-weekly-digest", group: "Slack", label: "Resumo semanal" },
  { name: "smart-recommendations", group: "Analise", label: "Recomendacoes" },
  { name: "sso-provision", group: "Integracoes", label: "Login SSO empresarial" },
  { name: "summarize-activity", group: "Analise", label: "Resumo de atividade" },
  { name: "sync-whatsapp-templates", group: "Comunicacao", label: "Sincronizacao de templates" },
  { name: "sync-fonte-externa", group: "Integracoes", label: "Sincronizacao entre sistemas" },
  { name: "trend-forecasting", group: "Analise", label: "Previsao de tendencia" },
  { name: "upload-recording-chunk", group: "Retencao", label: "Upload de gravação" },
  { name: "validate-agent-key", group: "Coleta do agente", label: "Validar chave do agente" },
  { name: "verify-report", group: "Relatorios", label: "Verificacao publica de relatorio" },
  { name: "issue-forensic-report", group: "Relatorios", label: "Laudo de caso forense" },
  { name: "webrtc-ice-config", group: "Monitoramento", label: "Configuracao WebRTC" },
  {
    name: "coaching-nudge",
    group: "Pessoas",
    label: "Coaching e nudges",
  },
  { name: "stix-taxii", group: "Integracoes", label: "Indicadores STIX/TAXII" },
  { name: "edr-sync", group: "Integracoes", label: "Consoles EDR/XDR" },
];

export const EDGE_FUNCTION_NAMES = EDGE_FUNCTIONS.map((fn) => fn.name);

export function edgeFunctionsByGroup(group: string): EdgeFunctionEntry[] {
  return EDGE_FUNCTIONS.filter((fn) => fn.group === group);
}
