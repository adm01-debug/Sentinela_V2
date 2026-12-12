export const CONFIG = {
  // Backend API
  API_URL:
    (process.env.SENTINELA_API_URL as string) ||
    "https://jgnmwvzephsozsqmcpzb.supabase.co/functions/v1",

  // Screenshot settings
  SCREENSHOT_INTERVAL_MS: 5 * 60 * 1000, // 5 minutes
  SCREENSHOT_QUALITY: 80,

  // Gravacao continua de tela. Trecho curto para que uma queda do agente perca
  // no maximo um trecho; a retencao do servidor e de 7 dias
  // (data_retention_policies). SENTINELA_RECORDING_ENABLED=false desliga.
  RECORDING_ENABLED: process.env.SENTINELA_RECORDING_ENABLED !== "false",
  RECORDING_SEGMENT_SECONDS: Number(process.env.SENTINELA_RECORDING_SEGMENT_SECONDS || 60),

  // OCR local (epico DLP F2). Acima do teto a imagem e recusada em vez de
  // travar a maquina do usuario; a captura sobe marcada como nao verificada.
  OCR_ENABLED: process.env.SENTINELA_OCR_ENABLED !== "false",
  OCR_MAX_IMAGE_MP: Number(process.env.SENTINELA_OCR_MAX_IMAGE_MP || 4),
  // US-F3-03: quando o OCR local falha (pacote ausente, imagem acima do teto)
  // ou devolve confianca baixa, o texto da captura e lido no servidor. Sem
  // isso uma imagem grande fica sem verificacao nenhuma.
  OCR_CLOUD_FALLBACK: process.env.SENTINELA_OCR_CLOUD_FALLBACK !== "false",
  /** Abaixo disto o resultado local conta como ilegivel. */
  OCR_CLOUD_MIN_CONFIDENCE: Number(process.env.SENTINELA_OCR_CLOUD_MIN_CONF || 60),
  /** Acima disto nem tenta local: manda direto para o servidor. */
  OCR_CLOUD_MIN_MP: Number(process.env.SENTINELA_OCR_CLOUD_MIN_MP || 2),
  OCR_CLOUD_TIMEOUT_MS: Number(process.env.SENTINELA_OCR_CLOUD_TIMEOUT_MS || 20000),

  // Activity reporting interval
  ACTIVITY_REPORT_INTERVAL_MS: 60 * 1000, // 1 minute

  // App tracking interval
  APP_TRACKING_INTERVAL_MS: 5 * 1000, // 5 seconds

  // Heartbeat interval
  HEARTBEAT_INTERVAL_MS: 30 * 1000, // 30 seconds

  // Batch send interval
  BATCH_SEND_INTERVAL_MS: 30 * 1000, // 30 seconds

  // Max retries for failed sends
  MAX_RETRIES: 3,

  // Idle threshold in seconds
  IDLE_THRESHOLD_SECONDS: 300, // 5 minutes

  // Stealth mode
  STEALTH_SHORTCUT: "CommandOrControl+Shift+Alt+S",
  STEALTH_PASSWORD: "", // Set during installation

  // Auto-update
  AUTO_UPDATE_CHECK_INTERVAL_MS: 4 * 60 * 60 * 1000, // 4 hours
  UPDATE_URL: "https://releases.sentinela.app/agent",

  // Data retention (local cache)
  LOCAL_CACHE_MAX_ITEMS: 1000,
  LOCAL_CACHE_MAX_AGE_MS: 24 * 60 * 60 * 1000, // 24 hours
};
