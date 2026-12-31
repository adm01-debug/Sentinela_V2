/**
 * Regras de decisao do `slack-notify`.
 *
 * A edge entrega alerta para webhooks do Slack e, quando a entrega falha, cai
 * para e-mail via Resend. Cada ramo sem teste custou um defeito real:
 *
 * 1. O e-mail de fallback montava HTML com `${k}` e `${v}` crus. `fields` e
 *    preenchido por quem chama com dados do banco (`Colaborador`,
 *    `employee_name`, `Categoria`) -- um nome com `<` injetava markup no
 *    e-mail que o gestor abre.
 * 2. `event_types` da integracao era comparado com `.includes(event_type)` sem
 *    normalizar: integracao gravada como `Violation.Created` nunca casava com
 *    o evento em minusculas que as edges mandam.
 * 3. Webhook pausado por falha (`auto_paused_at` preenchido) so voltava se
 *    alguem reativasse na mao. Uma instabilidade de 5 minutos do Slack
 *    silenciava a integracao para sempre, e o unico aviso vinha do fallback de
 *    e-mail.
 */

export type SeveridadeSlack = "warning" | "critical" | "breached";

export const RANK_SEVERIDADE: Record<string, number> = {
  warning: 1,
  critical: 2,
  breached: 3,
};

export const COR_SEVERIDADE: Record<string, string> = {
  warning: "#F5A524",
  critical: "#F31260",
  breached: "#7828C8",
};

export const EMOJI_SEVERIDADE: Record<string, string> = {
  warning: ":warning:",
  critical: ":rotating_light:",
  breached: ":fire:",
};

/** Status HTTP que provam webhook invalido: nao adianta tentar de novo. */
export const STATUS_PERMANENTE = new Set([400, 403, 404, 410]);

/** Status HTTP em que a nova tentativa pode funcionar. */
export const STATUS_TRANSITORIO = new Set([408, 425, 429, 500, 502, 503, 504]);

/**
 * Escapa texto para uso em HTML de e-mail. Nome de colaborador, categoria de
 * contestacao e titulo vem do banco e chegavam crus no corpo do e-mail.
 */
export function escaparHtml(valor: unknown): string {
  const texto = typeof valor === "string" ? valor : String(valor ?? "");
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Escapa texto para `mrkdwn` do Slack. La nao ha HTML, mas `<` `>` viram
 * mencao/canal: um nome com `<!channel>` notificava a empresa inteira.
 */
export function escaparSlack(valor: unknown): string {
  const texto = typeof valor === "string" ? valor : String(valor ?? "");
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** A severidade informada existe? */
export function severidadeValida(valor: unknown): valor is SeveridadeSlack {
  return typeof valor === "string" && Object.prototype.hasOwnProperty.call(RANK_SEVERIDADE, valor);
}

/** Compara severidade; desconhecida vale menos que `warning`. */
export function rankDe(valor: unknown): number {
  if (typeof valor !== "string") return 0;
  return RANK_SEVERIDADE[valor.toLowerCase()] ?? 0;
}

/**
 * A integracao quer este evento e aceita esta severidade?
 *
 * `event_types` pode vir com caixa mista ou espaco dependendo de quem cadastrou
 * pelo painel; `.includes` exato fazia a integracao parecer inexistente para
 * todo evento, sem nenhum aviso.
 */
export function integracaoCasa(
  integracao: { event_types?: readonly unknown[] | null; min_severity?: string | null },
  evento: string,
  severidade: string
): boolean {
  const rank = rankDe(severidade);
  if (rank === 0) return false;

  const tipos = Array.isArray(integracao.event_types) ? integracao.event_types : [];
  const alvo = evento.trim().toLowerCase();
  const aceitaEvento = tipos.some((t) => typeof t === "string" && t.trim().toLowerCase() === alvo);
  if (!aceitaEvento) return false;

  // `min_severity` ausente ou lixo virava 99 e a integracao nunca recebia nada.
  // Sem valor configurado tratamos como "aceita tudo", que e o que o painel
  // promete quando o campo vem vazio.
  const minInformado =
    typeof integracao.min_severity === "string" && integracao.min_severity.trim().length > 0;
  const minRank = minInformado ? rankDe(integracao.min_severity) : 1;
  if (minInformado && minRank === 0) return false;
  return rank >= (minInformado ? minRank : 1);
}

/**
 * Quantas falhas consecutivas a integracao acumula depois deste envio, e se
 * deve pausar. Falha permanente pausa na hora; transitoria pausa no limite.
 */
export function avaliarFalha(entrada: {
  falhaPermanente: boolean;
  falhasAnteriores: number | null | undefined;
  limite: number | null | undefined;
}): { totalFalhas: number; devePausar: boolean; motivo: string | null } {
  const anteriores = Number.isFinite(entrada.falhasAnteriores)
    ? Number(entrada.falhasAnteriores)
    : 0;
  const totalFalhas = anteriores + 1;

  if (entrada.falhaPermanente) {
    return {
      totalFalhas,
      devePausar: true,
      motivo: "Webhook invalido: pausado sem nova tentativa",
    };
  }

  // Limite 0 ou negativo pausaria na primeira falha sem motivo claro; o padrao
  // do painel e 5.
  const limite =
    Number.isFinite(entrada.limite) && Number(entrada.limite) > 0 ? Number(entrada.limite) : 5;
  if (totalFalhas >= limite) {
    return {
      totalFalhas,
      devePausar: true,
      motivo: `${totalFalhas} falhas consecutivas atingiram o limite de ${limite}`,
    };
  }
  return { totalFalhas, devePausar: false, motivo: null };
}

/**
 * A integracao pausada por falha deve voltar? So com evidencia de que o webhook
 * funciona de novo -- nunca por passagem de tempo.
 */
export function podeReativarPausada(entrada: {
  autoPausadaEm: string | null | undefined;
  ultimoSucessoEm: string | null | undefined;
  agora: Date;
  horasDeEspera?: number;
}): boolean {
  if (!entrada.autoPausadaEm) return false; // nao foi pausada por falha
  const pausada = new Date(entrada.autoPausadaEm);
  if (Number.isNaN(pausada.getTime())) return false;

  const esperaHoras = entrada.horasDeEspera ?? 24;
  const horasPausada = (entrada.agora.getTime() - pausada.getTime()) / (60 * 60 * 1000);
  if (horasPausada < esperaHoras) return false;

  // Se nunca houve sucesso depois da pausa, nao ha por que confiar no webhook.
  if (!entrada.ultimoSucessoEm) return false;
  const sucesso = new Date(entrada.ultimoSucessoEm);
  if (Number.isNaN(sucesso.getTime())) return false;
  return sucesso.getTime() > pausada.getTime();
}

/** O fallback por e-mail deve disparar? */
export function deveUsarFallback(entrada: {
  alvosAtivos: number;
  entregues: number;
  severidade: string;
}): boolean {
  if (entrada.alvosAtivos > 0) return entrada.entregues === 0;
  // Sem alvo nenhum, so severidade critica justifica incomodar por e-mail.
  return rankDe(entrada.severidade) >= RANK_SEVERIDADE.critical;
}

/**
 * Ajuste de espera entre tentativas. `Retry-After` do Slack e em segundos e
 * tem prioridade; sem ele, backoff exponencial limitado pelo teto.
 */
export function esperaDeNovaTentativa(entrada: {
  tentativa: number;
  retryAfterSegundos?: number | null;
  baseMs?: number;
  tetoMs?: number;
}): number {
  const base = entrada.baseMs ?? 500;
  const teto = entrada.tetoMs ?? 4000;
  const retry = Number(entrada.retryAfterSegundos ?? 0);
  if (Number.isFinite(retry) && retry > 0) {
    return Math.min(retry * 1000, teto);
  }
  const tentativa = Math.max(1, Math.floor(entrada.tentativa));
  return Math.min(base * 2 ** (tentativa - 1), teto);
}

/** Destinatarios de fallback: so string com @, sem vazio nem repetido. */
export function emailsValidos(lista: unknown): string[] {
  if (!Array.isArray(lista)) return [];
  const vistos = new Set<string>();
  for (const item of lista) {
    if (typeof item !== "string") continue;
    const limpo = item.trim();
    if (!limpo.includes("@")) continue;
    vistos.add(limpo);
  }
  return Array.from(vistos);
}
