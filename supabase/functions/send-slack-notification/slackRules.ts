/**
 * Regras de envio de mensagem para o Slack (incoming webhook).
 *
 * Defeitos encontrados na execucao:
 *
 * - **Falha do Slack com mensagem errada.** `throw new Error("Slack API
 *   error: " + statusText)` caia no catch generico, que repassa
 *   `error.message` para o cliente — mesma coisa que exponho o erro do
 *   provedor. E `statusText` costuma vir vazio (HTTP/2), entao o chamador
 *   recebia "Slack API error: " sem codigo.
 * - **Webhook do corpo sempre vence.** `webhookUrl || SLACK_WEBHOOK_URL`: o
 *   chamador podia mandar qualquer URL e a edge fazia POST para ela com a
 *   credencial do Sentinela — SSRF (inclusive `http://169.254.169.254/`).
 *   Agora so aceita `https://hooks.slack.com/...`; o resto cai no secret.
 * - **Mensagem vazia ia para o Slack** (400 do provedor em vez de 400 claro).
 * - **`message` podia ser objeto** e virava `{}` no payload.
 * - **Sem teto de `blocks`**, que estoura o limite de 50 blocos do Slack.
 * - **Sucesso do Slack nunca era lido**: `response.ok` sem corpo perde
 *   `no_service`/`invalid_blocks`, que vem com HTTP 200 e nada e enviado.
 */

export const MAX_BLOCOS = 50;
export const MAX_TEXTO = 4000;

const WEBHOOK_SLACK = /^https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/_-]{20,300}$/;

/** Webhook aceito: somente o origin oficial do Slack. */
export function webhookAceito(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const t = valor.trim();
  return WEBHOOK_SLACK.test(t) ? t : null;
}

/**
 * Escolha do webhook. URL do corpo fora do padrao e descartada (e contada);
 * o secret e o padrao.
 */
export function webhookEscolhido(
  doCorpo: unknown,
  doSecret: string | undefined
): { url: string | null; descartada: boolean } {
  const corpo = webhookAceito(doCorpo);
  if (corpo) return { url: corpo, descartada: false };
  const segredo = webhookAceito(doSecret);
  return { url: segredo, descartada: typeof doCorpo === "string" && doCorpo.trim() !== "" };
}

export interface MensagemSlack {
  text: string;
  channel: string | null;
  blocks: unknown[] | null;
}

/** `text` obrigatorio: sem ele o Slack responde 400 e nada aparece. */
export function mensagemDoSlack(bruto: Record<string, unknown>): MensagemSlack | null {
  const text =
    typeof bruto.message === "string"
      ? bruto.message.trim()
      : typeof bruto.text === "string"
        ? bruto.text.trim()
        : "";
  if (!text) return null;
  const blocos = Array.isArray(bruto.blocks) ? bruto.blocks.slice(0, MAX_BLOCOS) : null;
  const channel =
    typeof bruto.channel === "string" && bruto.channel.trim() ? bruto.channel.trim() : null;
  return { text: text.slice(0, MAX_TEXTO), channel, blocks: blocos };
}

/**
 * O Slack responde HTTP 200 com corpo de erro (`no_service`, `invalid_blocks`):
 * sem ler o corpo a edge dizia "success: true" e a mensagem nao aparecia.
 */
export function resultadoDoSlack(
  http: number,
  corpo: string
): { ok: true } | { ok: false; status: number; motivo: string } {
  const t = (corpo ?? "").trim();
  if (http >= 200 && http < 300 && (t === "" || t === "ok")) return { ok: true };
  if (http >= 200 && http < 300) {
    // Erro logico: o Slack nao entregou, mas respondeu 200.
    return { ok: false, status: 502, motivo: t.slice(0, 60) || "slack_rejected" };
  }
  return { ok: false, status: 502, motivo: `slack_http_${http}` };
}
