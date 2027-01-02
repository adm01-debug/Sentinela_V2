/**
 * Regras puras do envio do link de redefinicao de senha.
 *
 * A edge gera um link de recuperacao sensivel pela service_role e o entrega
 * por e-mail. Qualquer coisa que vaze no caminho compromete a conta.
 */

/** URL de destino aceita apenas por http/https. */
export function siteSeguro(
  valor: unknown,
  padrao = "https://sentinela-v2-promo-brindes-2027.vercel.app"
): string {
  const bruto = typeof valor === "string" ? valor.trim().replace(/\/+$/, "") : "";
  if (bruto.length === 0) return padrao;
  try {
    const url = new URL(bruto);
    if (url.protocol !== "https:" && url.protocol !== "http:") return padrao;
    return url.toString().replace(/\/+$/, "");
  } catch {
    return padrao;
  }
}

/**
 * E-mail basico: nao prova que a caixa existe, mas barra o que quebra o
 * Resend (string vazia, sem `@`, com espaco, com quebra de linha injetada).
 */
export function emailValido(valor: unknown): valor is string {
  if (typeof valor !== "string") return false;
  const email = valor.trim();
  if (email.length < 5 || email.length > 254) return false;
  if (/[\s\r\n,;<>]/.test(email)) return false;
  return /^[^@]+@[^@.]+(\.[^@.]+)+$/.test(email);
}

export function normalizarEmail(valor: unknown): string | null {
  if (!emailValido(valor)) return null;
  return valor.trim().toLowerCase();
}

/**
 * `generateLink` falha com "User not found".
 *
 * Antes isso virava 500 "Failed to generate reset link" e o painel mostrava
 * erro de sistema. O admin precisa saber que o e-mail nao tem conta, nao que o
 * servidor quebrou.
 */
export function usuarioInexistente(erro: { message?: string; status?: number } | null): boolean {
  if (!erro) return false;
  const msg = (erro.message ?? "").toLowerCase();
  if (msg.includes("user not found")) return true;
  return erro.status === 404;
}

/**
 * Texto do assunto sem acento quebrado.
 *
 * O assunto/HTML estavam gravados com mojibake ("Redefini??o"), entao o e-mail
 * chegava ao usuario escrito errado no proprio titulo. Aqui o texto e montado
 * com escape Unicode explicito, que sobrevive independente da codificacao do
 * arquivo fonte.
 */
const TITULO = "Redefini\u00e7\u00e3o de Senha";
const ASSUNTO = "Redefini\u00e7\u00e3o de Senha Aprovada";

export const ASSUNTO_RESET = ASSUNTO;
export const TITULO_RESET = TITULO;

/** Corpo do e-mail. `resetLink` vai escapado em atributo e em texto. */
export function corpoDoEmail(resetLink: string): string {
  const seguro = escaparAtributo(resetLink);
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f5;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); border-radius: 16px 16px 0 0; padding: 40px 30px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">
        ${TITULO}
      </h1>
    </div>
    <div style="background-color: #ffffff; padding: 40px 30px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
      <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        Ol\u00e1,
      </p>
      <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        Sua solicita\u00e7\u00e3o de redefini\u00e7\u00e3o de senha foi <strong style="color: #059669;">aprovada</strong> pelo administrador.
      </p>
      <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
        Clique no bot\u00e3o abaixo para criar uma nova senha:
      </p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${seguro}" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);">
          Redefinir Minha Senha
        </a>
      </div>
      <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin-top: 30px;">
        Se voc\u00ea n\u00e3o solicitou esta redefini\u00e7\u00e3o, por favor ignore este email ou entre em contato com o suporte.
      </p>
      <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
        Este link expira em 24 horas.
      </p>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
      <p style="color: #9ca3af; font-size: 12px; text-align: center;">
        Se o bot\u00e3o n\u00e3o funcionar, copie e cole este link no seu navegador:<br>
        <a href="${seguro}" style="color: #3b82f6; word-break: break-all;">${seguro}</a>
      </p>
    </div>
  </div>
</body>
</html>`;
}

export function escaparAtributo(valor: unknown): string {
  if (typeof valor !== "string") return "";
  return valor
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function urlDoReset(base: string): string {
  return `${siteSeguro(base)}/reset-password`;
}
