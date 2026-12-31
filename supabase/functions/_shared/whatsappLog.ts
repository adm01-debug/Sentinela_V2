/**
 * Registro dos envios de WhatsApp em `whatsapp_message_logs`.
 *
 * A tabela ja existia com ~480 linhas antigas (ultimo registro em 11/08/2026) e
 * nenhum gravador no codigo: a `send-whatsapp` entregava a mensagem e nao
 * gravava nada, entao o painel mostrava so historico e parecia funcionar.
 * A montagem da linha e a gravacao ficam aqui, fora do `index.ts`, para serem
 * testadas sem subir o `serve()` da edge.
 */

/** So o que este modulo usa do cliente Supabase: inserir no log. */
export type ClienteLog = {
  from(tabela: string): {
    insert(linhas: LinhaLog[]): PromiseLike<{ error: { message: string } | null }>;
  };
};

/** O que a edge sabe da mensagem na hora de registrar. */
export interface MensagemEnviada {
  to: string;
  message?: string;
  template_name?: string;
  template_params?: string[];
  media_url?: string;
  media_type?: string;
  violation_id?: string;
}

/** Resultado devolvido pelo provider para uma mensagem. */
export interface ResultadoEnvio {
  success: boolean;
  message_id?: string;
  error?: string;
}

/** Colunas reais de `whatsapp_message_logs` (medidas no banco ao vivo). */
export interface LinhaLog {
  recipient_number: string;
  message_type: string;
  message_content: string;
  status: "sent" | "failed";
  whatsapp_message_id: string | null;
  error_message: string | null;
  violation_id: string | null;
}

/** Tipo registrado, derivado do que a mensagem carrega. */
export function tipoDaMensagem(msg: MensagemEnviada): string {
  if (msg.template_name) return "template";
  if (msg.media_url) return msg.media_type ?? "media";
  return "text";
}

/** `message_content` e NOT NULL: template sem texto registra nome e parametros. */
export function conteudoDaMensagem(msg: MensagemEnviada): string {
  if (msg.message) return msg.message;
  if (msg.template_name) {
    const params = msg.template_params?.length ? ` (${msg.template_params.join(", ")})` : "";
    return `template:${msg.template_name}${params}`;
  }
  return msg.media_url ?? "";
}

/** Monta a linha do log a partir da mensagem e do resultado do provider. */
export function linhaDeLog(msg: MensagemEnviada, resultado: ResultadoEnvio): LinhaLog {
  return {
    recipient_number: msg.to,
    message_type: tipoDaMensagem(msg),
    message_content: conteudoDaMensagem(msg),
    // A tela filtra por "sent"/"failed" (`WhatsAppIntegrationPage.tsx:351`).
    status: resultado.success ? "sent" : "failed",
    whatsapp_message_id: resultado.success ? (resultado.message_id ?? null) : null,
    error_message: resultado.success ? null : (resultado.error ?? "Unknown error"),
    violation_id: msg.violation_id ?? null,
  };
}

/**
 * Grava as linhas. Nunca lanca: neste ponto a mensagem ja foi entregue ao
 * provider, entao falha de log nao pode virar erro de envio para quem chamou.
 */
export async function registrarEnvios(supabase: ClienteLog, linhas: LinhaLog[]): Promise<boolean> {
  if (linhas.length === 0) return true;
  try {
    const { error } = await supabase.from("whatsapp_message_logs").insert(linhas);
    if (error) {
      console.error("whatsapp_message_logs: insert falhou:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error(
      "whatsapp_message_logs: insert lancou:",
      err instanceof Error ? err.message : String(err)
    );
    return false;
  }
}
