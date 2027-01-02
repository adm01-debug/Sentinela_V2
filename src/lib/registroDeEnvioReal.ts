/**
 * Uma linha de `whatsapp_message_logs` so conta como envio quando o provedor
 * devolveu o id da mensagem (`wamid.`). Sem id, o registro foi escrito antes do
 * gravador existir e a empresa pode nunca ter recebido aquilo.
 */
export const PREFIXO_ID_WA_META = "wamid.";

export function ehEnvioRealWhatsApp(idDoProvedor: string | null | undefined): boolean {
  return !!idDoProvedor && /^wamid\.[0-9A-Za-z_.-]+$/.test(idDoProvedor);
}

/**
 * Em `slack_delivery_events` o envio real e o que voltou 200 do Slack. Codigo
 * diferente de 200 (ou nulo) e tentativa que o Slack nao aceitou.
 */
export function ehEnvioRealSlack(statusCode: number | string | null | undefined): boolean {
  if (statusCode === null || statusCode === undefined || statusCode === "") return false;
  return Number(statusCode) === 200;
}
