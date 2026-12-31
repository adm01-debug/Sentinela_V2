/**
 * Regras de envio de e-mail pela Resend.
 *
 * Defeitos encontrados na execucao:
 *
 * - **Resposta de erro vazava o payload da Resend** (`details: data`): a
 *   mensagem crua do provedor voltava para o chamador. Era o unico ponto do
 *   projeto ainda fora do contrato de nao expor erro interno (o check
 *   `check-edge-error-exposure` nao olhava esse formato).
 * - **Endereco invalido ia para a Resend.** `to` era aceito como veio; um
 *   array com 40 destinatarios, um `to: ""` ou um objeto viravam 422 do
 *   provedor em vez de erro claro antes da chamada.
 * - **`html: html || text || subject`** transformava texto puro em corpo HTML
 *   sem escape: um `subject` com `<` virava tag no e-mail.
 * - **Provedor fora do ar derrubava com 500.** `await response.json()` lancava
 *   quando a Resend respondia HTML (502 de proxy) e o chamador via erro
 *   interno, sem saber que era o provedor.
 * - **`RESEND_API_KEY` ausente respondia 500**, indistinguivel de bug.
 */

export interface MensagemDeEmail {
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string | null;
}

export const REMETENTE_PADRAO = "Sentinela <noreply@sentinela.app>";
export const MAX_DESTINATARIOS = 50;

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const QUEBRA = /[\r\n]/g;

/** `true` quando os argumentos formam um endereco de e-mail plausivel. */
export function emailValido(valor: unknown): boolean {
  if (typeof valor !== "string") return false;
  const t = valor.trim();
  return t.length <= 254 && EMAIL.test(t);
}

/**
 * Lista final de destinatarios: deduplica, descarta invalidos e respeita o
 * teto. `invalidos` volta para o chamador saber que perdeu destinatario.
 */
export function destinatarios(valor: unknown): { validos: string[]; invalidos: number } {
  const bruto = Array.isArray(valor) ? valor : [valor];
  const vistos = new Set<string>();
  const validos: string[] = [];
  let invalidos = 0;
  for (const item of bruto) {
    if (!emailValido(item)) {
      invalidos += 1;
      continue;
    }
    const t = (item as string).trim().toLowerCase();
    if (vistos.has(t)) {
      invalidos += 1;
      continue;
    }
    if (validos.length >= MAX_DESTINATARIOS) {
      invalidos += 1;
      continue;
    }
    vistos.add(t);
    validos.push((item as string).trim());
  }
  return { validos, invalidos };
}

/** Assunto em uma linha: quebra de linha permitiria injetar cabecalho. */
export function assuntoSeguro(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const t = valor.replace(QUEBRA, " ").trim();
  return t ? t.replace(/\s+/g, " ").slice(0, 200) : null;
}

export function escaparHtml(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Corpo final. Sem `html`, o `text` (ou o assunto) vira **texto puro**: antes
 * era interpolado direto como HTML, entao `<b>` no texto do chamador virava
 * marcacao e um `<script>` viraria codigo no cliente de e-mail.
 */
export function corpoDoEmail(
  html: unknown,
  text: unknown,
  assunto: string
): {
  html: string;
  text: string | null;
} {
  const texto = typeof text === "string" && text.trim() ? text.trim() : null;
  if (typeof html === "string" && html.trim()) {
    return { html: html.trim(), text: texto };
  }
  const base = texto ?? assunto;
  return {
    html: `<p>${escaparHtml(base).replace(/\r?\n/g, "<br>")}</p>`,
    text: texto,
  };
}

/** Monta a mensagem ou explica por que ela nao pode ser enviada. */
export function montarMensagem(
  bruto: Record<string, unknown>
): { mensagem: MensagemDeEmail; invalidos: number } | { erro: string } {
  const destino = destinatarios(bruto.to);
  if (destino.validos.length === 0) return { erro: "no_valid_recipient" };
  const assunto = assuntoSeguro(bruto.subject);
  if (!assunto) return { erro: "subject_required" };
  const corpo = corpoDoEmail(bruto.html, bruto.text, assunto);
  const remetente =
    typeof bruto.from === "string" && bruto.from.trim() && !QUEBRA.test(bruto.from)
      ? bruto.from.trim()
      : REMETENTE_PADRAO;
  return {
    mensagem: {
      from: remetente,
      to: destino.validos,
      subject: assunto,
      html: corpo.html,
      text: corpo.text,
    },
    invalidos: destino.invalidos,
  };
}

/**
 * Traduz a resposta do provedor. Corpo que nao e JSON (502 de proxy) nao pode
 * derrubar a funcao com TypeError.
 */
export function resultadoDoProvedor(
  http: number,
  corpo: unknown
): { ok: true; id: string | null } | { ok: false; status: number; motivo: string } {
  const obj = corpo && typeof corpo === "object" ? (corpo as Record<string, unknown>) : {};
  const id = typeof obj.id === "string" ? obj.id : null;
  if (http >= 200 && http < 300) return { ok: true, id };
  const nome =
    typeof obj.name === "string"
      ? obj.name
      : typeof obj.message === "string"
        ? String(obj.message).slice(0, 120)
        : "provider_error";
  // Status do provedor nao e repassado: 401 da Resend viraria "Unauthorized"
  // para o chamador, que acharia problema na propria credencial do Sentinela.
  return { ok: false, status: 502, motivo: nome };
}

/** Teto de destinatarios de um email de teste: o botao envia para um so. */
export const LIMITE_DESTINATARIOS_TESTE = 1;

/**
 * Normaliza o destinatario do botao "Enviar Teste".
 *
 * O teste e de quem clicou: aceita exatamente um endereco. Lista vazia, mais
 * de um endereco ou lixo devolvem erro para a tela mostrar, em vez de mandar
 * o e-mail para quem nao devia.
 */
export function destinatarioDoTeste(
  bruto: unknown,
): { to: string } | { erro: string } {
  const lista = Array.isArray(bruto)
    ? bruto.map((item) => (typeof item === "string" ? item.trim() : ""))
    : typeof bruto === "string"
      ? [bruto.trim()]
      : [];
  const preenchidos = lista.filter((item) => item.length > 0);
  if (preenchidos.length === 0) return { erro: "teste_destinatario_obrigatorio" };
  if (preenchidos.length > LIMITE_DESTINATARIOS_TESTE) {
    return { erro: "teste_um_destinatario" };
  }
  return { to: preenchidos[0] };
}
