/**
 * Credencial de servidor: ausente = falha EXPLICITA.
 *
 * Por que existe: o repo tinha quatro estilos incompativeis de tratar segredo
 * ausente, e tres deles mentiam para o chamador —
 *
 *  * `ocr-screenshot/index.ts:198-202` gravava o texto literal
 *    `[OCR service not configured - LOVABLE_API_KEY missing]` em
 *    `screen_captures.extracted_text` e respondia `success: true`. Pior: marcava
 *    `ocr_processed_at`, entao a captura NUNCA seria reprocessada quando a
 *    chave chegasse — ela ja "parecia" processada;
 *  * `notify-new-device/index.ts:5,175` mandava `Bearer undefined` para a Resend
 *    e nunca checava `response.ok`: HTTP 200 com `success: true` e o corpo de
 *    erro da Resend embrulhado como se fosse resultado;
 *  * `notify-dispute-decision/index.ts:95` pulava o envio inteiro num `if` e
 *    gravava em `settings_audit_log` a acao
 *    `dispute_decision_notification_sent` com `delivered: 0`. O nome da acao
 *    afirmava o que nao aconteceu.
 *
 * O formato aqui e o de `send-push-notification/index.ts:229-248`, que e o
 * unico dos quatro que ja fazia a coisa certa: HTTP 503, `code` que da para
 * programar em cima e `hint` dizendo qual secret falta.
 *
 * Nenhuma funcao deste arquivo recebe, devolve ou registra o VALOR do segredo —
 * so o nome.
 */

export interface CredencialAusente {
  error: string;
  code: string;
  hint: string;
}

/**
 * Catalogo dos segredos de servidor que o sistema usa, com o canal que cada um
 * destrava. Serve para a mensagem de erro ser a mesma em toda funcao e para
 * `docs/agentes/deploy-infra.md` ter uma fonte unica.
 */
export const SEGREDOS: Record<string, { canal: string; code: string }> = {
  RESEND_API_KEY: { canal: "envio de e-mail", code: "resend_not_configured" },
  FCM_SERVER_KEY: { canal: "push no aparelho (Android/iOS)", code: "fcm_not_configured" },
  VAPID_PUBLIC_KEY: { canal: "push no navegador", code: "web_push_not_configured" },
  VAPID_PRIVATE_KEY: { canal: "push no navegador", code: "web_push_not_configured" },
  LOVABLE_API_KEY: { canal: "OCR de captura de tela", code: "ocr_not_configured" },
  SLACK_WEBHOOK_URL: { canal: "notificacao no Slack", code: "slack_not_configured" },
  MAPBOX_SECRET_TOKEN: { canal: "mapa de geolocalizacao", code: "mapbox_not_configured" },
  TURN_CREDENTIALS: { canal: "visualizacao ao vivo atras de NAT", code: "turn_not_configured" },
};

/** Valor da variavel, sem espaco em volta. String vazia quando ausente. */
export function lerCredencial(nome: string): string {
  return (Deno.env.get(nome) ?? "").trim();
}

/** `true` quando TODAS as variaveis informadas tem valor. */
export function temCredencial(...nomes: string[]): boolean {
  return nomes.every((n) => lerCredencial(n) !== "");
}

/**
 * Corpo de erro para credencial ausente, ou `null` quando todas estao
 * presentes. O chamador responde com HTTP 503 (indisponivel por configuracao,
 * nao erro do pedido) e nunca com 200.
 */
export function credencialAusente(...nomes: string[]): CredencialAusente | null {
  const faltando = nomes.filter((n) => lerCredencial(n) === "");
  if (faltando.length === 0) return null;

  const conhecido = SEGREDOS[faltando[0]];
  const canal = conhecido ? conhecido.canal : "este canal";
  const code = conhecido ? conhecido.code : "credential_not_configured";

  return {
    error: `${canal} nao esta configurado no servidor`,
    code,
    hint:
      `defina ${faltando.length === 1 ? "o secret" : "os secrets"} ` +
      `${faltando.join(", ")} nas edge functions ` +
      `(supabase secrets set --project-ref jgnmwvzephsozsqmcpzb)`,
  };
}

/**
 * Nome da acao de auditoria conforme o resultado REAL da entrega.
 *
 * Existia porque `notify-dispute-decision` gravava `..._sent` mesmo com
 * `delivered = 0`: a trilha de auditoria afirmava um envio que nao houve, e
 * ninguem conseguiria auditar o canal depois.
 */
export function acaoDeEntrega(base: string, entregues: number): string {
  return entregues > 0 ? `${base}_sent` : `${base}_not_sent`;
}
