// Regras do alerta de "novo dispositivo".
//
// O corpo do e-mail e montado com dados que o proprio navegador informa
// (user-agent, navegador, sistema, IP) e vao para a caixa do usuario. Tudo
// isso entra em HTML: sem escape, um user-agent com marcacao executa script
// no e-mail de seguranca da vitima.

export interface Dispositivo {
  ipAddress?: string;
  userAgent?: string;
  browserName?: string;
  osName?: string;
  deviceType?: string;
  location?: string;
}

export const ASSUNTO_DISPOSITIVO = "Novo dispositivo detectado em sua conta";

/** Escapa valor interpolado em HTML. */
export function escaparHtml(valor: unknown): string {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Valor de campo do dispositivo, ja higienizado.
 * Campo ausente vira "N\u00e3o informado" em vez de "undefined" no e-mail, e o
 * texto e cortado: user-agent tem 300+ caracteres e quebra a tabela.
 */
export function campoDispositivo(valor: unknown, max = 120): string {
  const texto = String(valor ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (!texto || texto === "undefined" || texto === "null") return "N\u00e3o informado";
  return escaparHtml(texto.slice(0, max));
}

/**
 * Formata a data de login em America/Sao_Paulo.
 * Data invalida virava "Invalid Date" no e-mail; aqui cai para o instante atual.
 */
export function dataLogin(bruto: unknown): Date {
  const d = typeof bruto === "string" || bruto instanceof Date ? new Date(bruto) : new Date();
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

export function formatarDataLogin(bruto: unknown): string {
  return dataLogin(bruto).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "full",
    timeStyle: "medium",
  });
}

/**
 * Fingerprint do dispositivo.
 * `browser-os-ip` com campo vazio produzia `--` para todo mundo: dois
 * dispositivos diferentes com dados faltando colapsavam no mesmo fingerprint e
 * o segundo login nunca era tratado como novo. Campo ausente vira `?`.
 */
export function fingerprint(d: Dispositivo): string {
  const parte = (v: unknown) => {
    const texto = String(v ?? "")
      .replace(/\s+/g, " ")
      .trim();
    return texto || "?";
  };
  return `${parte(d.browserName)}-${parte(d.osName)}-${parte(d.ipAddress)}`.slice(0, 256);
}

/**
 * IP valido para gravar.
 * `ip_address` e do tipo inet no banco: string arbitraria faz o insert falhar e
 * o evento de seguranca se perde justamente no login suspeito.
 */
/**
 * IP do cliente segundo os cabecalhos que o gateway repassa. O body e
 * forjavel pelo navegador, entao o cabecalho tem precedencia.
 */
export function ipDoCabecalho(cabecalhos: Headers): string | null {
  const cf = ipValido(cabecalhos.get("cf-connecting-ip"));
  if (cf) return cf;
  const real = ipValido(cabecalhos.get("x-real-ip"));
  if (real) return real;
  const encadeado = (cabecalhos.get("x-forwarded-for") ?? "").split(",")[0];
  return ipValido(encadeado);
}

export function ipValido(bruto: unknown): string | null {
  const texto = String(bruto ?? "").trim();
  if (!texto) return null;
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(texto)) {
    return texto.split(".").every((p) => Number(p) <= 255) ? texto : null;
  }
  // IPv6 (com ou sem compressao) e IPv4-mapeado
  // IPv4-mapeado em IPv6 (`::ffff:192.168.0.1`) tem ponto no fim.
  if (/^[0-9a-fA-F:.]{2,45}$/.test(texto) && texto.includes(":")) {
    const semIpv4 = texto.replace(/(\d{1,3}\.){3}\d{1,3}$/, "");
    return semIpv4.split(":").length >= 2 || semIpv4.startsWith("::") ? texto : null;
  }
  return null;
}

/**
 * So envia e-mail quando o alerta faz sentido.
 * Sem IP e sem navegador nao ha o que o usuario reconhecer: o e-mail vira
 * ruido e ensina o usuario a ignorar alerta de seguranca.
 */
export function temDadosSuficientes(d: Dispositivo): boolean {
  return Boolean(ipValido(d.ipAddress) || String(d.browserName ?? "").trim());
}

/** Corpo HTML do alerta. Texto com \u00XX explicito para nao herdar mojibake. */
export function corpoDoAlerta(d: Dispositivo, quando: string): string {
  const local = String(d.location ?? "").trim()
    ? `<div class="info-row"><span class="info-label">Local:</span><span class="info-value">${campoDispositivo(d.location)}</span></div>`
    : "";
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
    .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
    .device-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
    .device-info h3 { margin: 0 0 15px 0; color: #667eea; }
    .info-row { display: flex; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
    .info-label { font-weight: 600; width: 140px; color: #6b7280; }
    .info-value { color: #111827; word-break: break-all; }
    .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Alerta de Seguran\u00e7a</h1>
      <p>Novo dispositivo detectado</p>
    </div>
    <div class="content">
      <p>Ol\u00e1,</p>
      <p>Detectamos um login em sua conta a partir de um <strong>novo dispositivo ou localiza\u00e7\u00e3o</strong>. Se foi voc\u00ea, pode ignorar este e-mail.</p>

      <div class="device-info">
        <h3>Informa\u00e7\u00f5es do dispositivo</h3>
        <div class="info-row"><span class="info-label">Data/Hora:</span><span class="info-value">${escaparHtml(quando)}</span></div>
        <div class="info-row"><span class="info-label">IP:</span><span class="info-value">${campoDispositivo(d.ipAddress, 45)}</span></div>
        <div class="info-row"><span class="info-label">Navegador:</span><span class="info-value">${campoDispositivo(d.browserName)}</span></div>
        <div class="info-row"><span class="info-label">Sistema:</span><span class="info-value">${campoDispositivo(d.osName)}</span></div>
        <div class="info-row"><span class="info-label">Tipo:</span><span class="info-value">${campoDispositivo(d.deviceType, 40)}</span></div>
        ${local}
      </div>

      <div class="warning">
        <strong>N\u00e3o reconhece este acesso?</strong>
        <p>Se voc\u00ea n\u00e3o realizou este login, sua conta pode estar comprometida. Recomendamos:</p>
        <ul>
          <li>Alterar sua senha imediatamente</li>
          <li>Ativar autentica\u00e7\u00e3o de dois fatores (2FA)</li>
          <li>Revisar os dispositivos conectados</li>
        </ul>
      </div>
    </div>
    <div class="footer">
      <p>Este \u00e9 um e-mail autom\u00e1tico de seguran\u00e7a do Sentinela.</p>
      <p>\u00a9 ${new Date().getFullYear()} Sentinela - Sistema de Monitoramento</p>
    </div>
  </div>
</body>
</html>`;
}
