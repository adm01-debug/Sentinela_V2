// Regras do teste de fallback Resend/Slack.
//
// A edge aceita um `mode` de chaos engineering ("real", "timeout",
// "error_429", "error_500", "partial_failure") e dispara e-mail real para os
// destinatarios configurados. Como ela usa service_role, nada da RLS protege o
// envio: as regras abaixo e que impedem e-mail para o destinatario errado.

export type ModoCaos = "real" | "timeout" | "error_429" | "error_500" | "partial_failure";

export const MODOS_VALIDOS: readonly ModoCaos[] = [
  "real",
  "timeout",
  "error_429",
  "error_500",
  "partial_failure",
];

/** Normaliza o `mode` vindo do body. Desconhecido cai em "real" (sem simular). */
export function normalizarModo(bruto: unknown): ModoCaos {
  const valor = typeof bruto === "string" ? bruto.trim().toLowerCase() : "";
  return (MODOS_VALIDOS as readonly string[]).includes(valor) ? (valor as ModoCaos) : "real";
}

/**
 * Lista de destinatarios valida.
 * `recipient_emails` e uma coluna jsonb: pode vir null, string solta, item
 * vazio e ate objeto. Enviar isso ao Resend devolve 422 e o admin le
 * "Falha no envio" sem saber que o problema e a configuracao.
 */
export function destinatariosValidos(bruto: unknown): string[] {
  const lista = Array.isArray(bruto) ? bruto : typeof bruto === "string" ? [bruto] : [];
  const vistos = new Set<string>();
  const saida: string[] = [];
  for (const item of lista) {
    if (typeof item !== "string") continue;
    const email = item.trim().toLowerCase();
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(email)) continue;
    if (vistos.has(email)) continue;
    vistos.add(email);
    saida.push(email);
  }
  return saida;
}

/**
 * Divisao de destinatarios no modo `partial_failure`.
 * `Math.floor(n/2)` com n=1 devolvia 0 entregues, `Math.max(1, ...)` devolvia 1
 * entregue: os dois extremos estavam errados para lista de 1. Com um unico
 * destinatario nao existe "metade", entao entrega.
 */
export function dividirEntrega(quantidade: number): { entregues: number; falhos: number } {
  const n = Number.isFinite(quantidade) ? Math.max(0, Math.floor(quantidade)) : 0;
  if (n === 0) return { entregues: 0, falhos: 0 };
  if (n === 1) return { entregues: 1, falhos: 0 };
  const entregues = Math.ceil(n / 2);
  return { entregues, falhos: n - entregues };
}

/** Status HTTP do modo `partial_failure`: 200 se tudo entrou, 207 se parte, 502 se nada. */
export function statusParcial(entregues: number, total: number): number {
  if (total <= 0) return 502;
  if (entregues <= 0) return 502;
  if (entregues >= total) return 200;
  return 207;
}

/**
 * O teste passa quando o caminho testado entregou.
 * Antes: `mode === "real" ? emailOk : mode === "partial_failure" && emailOk`.
 * Os modos de chaos sintetico (timeout, 429, 500) nunca chegavam a `emailOk`,
 * entao o historico registrava "error" e o painel dizia que o fallback estava
 * quebrado quando o teste tinha feito exatamente o que foi pedido.
 */
export function testeBemSucedido(modo: ModoCaos, entregues: number, total: number): boolean {
  if (modo === "partial_failure") return statusParcial(entregues, total) < 400;
  return false;
}

/**
 * `payload_summary` da auditoria.
 * A lista completa de destinatarios e o corpo cru do Resend iam para
 * `edge_function_logs`, tabela lida por qualquer admin. Mascarar o e-mail
 * mantem o rastro (dominio, quantidade) sem expor a caixa dos gestores.
 */
export function mascararEmail(email: string): string {
  const texto = String(email ?? "").trim();
  const arroba = texto.indexOf("@");
  if (arroba <= 0) return "***";
  const local = texto.slice(0, arroba);
  const dominio = texto.slice(arroba + 1);
  const visivel = local.slice(0, Math.min(2, local.length));
  return `${visivel}${"*".repeat(Math.max(3, local.length - visivel.length))}@${dominio}`;
}

/** Corpo de erro do Resend guardado na auditoria: sem chave, sem payload inteiro. */
export function resumoErroProvedor(corpo: string, max = 200): string {
  const texto = String(corpo ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (!texto) return "provedor sem resposta";
  return texto.slice(0, max);
}

/**
 * Escapa valor interpolado no HTML do e-mail.
 * `userData.user.email` vem do cadastro: um e-mail com `<img onerror>` executava
 * script na caixa de entrada de todos os destinatarios do fallback.
 */
export function escaparHtml(valor: unknown): string {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const ASSUNTO_TESTE = "[TESTE] Fallback Resend - SecureWatch";

/** Corpo do e-mail de teste. Texto escrito com \u00XX para nao herdar mojibake. */
export function corpoDoTeste(disparadoPor: string, agora: Date): string {
  const quem = escaparHtml(disparadoPor);
  const quando = Number.isNaN(agora.getTime()) ? new Date().toISOString() : agora.toISOString();
  return `<div style="font-family: system-ui, sans-serif; padding: 24px; background: #f9fafb;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 8px; padding: 24px;">
    <h2 style="margin: 0 0 12px; color: #111827;">Teste de Fallback Resend</h2>
    <p style="color: #4b5563;">
      Este \u00e9 um <b>e-mail de teste</b> disparado manualmente do painel de auditoria.
      Se voc\u00ea recebeu esta mensagem, o fallback via Resend est\u00e1 funcionando corretamente.
    </p>
    <p style="color: #6b7280; font-size: 12px; margin-top: 24px;">
      Disparado por: ${quem} \u00b7 ${quando}
    </p>
  </div>
</div>`;
}
