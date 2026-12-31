/**
 * Regras de reenvio da DLQ do Slack, compartilhadas entre `slack-dlq-replay`
 * (um item) e `slack-dlq-bulk-replay` (lote).
 *
 * Por que existe: os dois arquivos montavam o Block Kit e decidiam o resultado
 * cada um do seu jeito, e os dois estavam errados do mesmo modo — mensagem
 * chegava quebrada, o painel dava replay como concluido quando nao houve
 * entrega e a fila era reprocessada em duplicidade.
 */

/** Limite do Slack para o texto de um `header` block. */
export const TETO_HEADER = 150;
/** Limite do Slack para `plain_text` de um botao. */
export const TETO_BOTAO = 75;
/** Limite do Slack para um elemento `mrkdwn`. */
export const TETO_MRKDWN = 3000;
/** Limite do Slack para `text` de topo (usado na notificacao do push). */
export const TETO_TEXTO_TOPO = 3000;
/** Quantos campos viram `section.fields` (limite do Slack e 10). */
export const TETO_CAMPOS = 10;
/** Falhas que nao adianta repetir: o destino recusou o proprio pedido. */
export const STATUS_SEM_RETRY = [400, 403, 404, 410] as const;

export type Severidade = "warning" | "critical" | "breached" | string;

const EMOJI: Record<string, string> = {
  warning: ":warning:",
  critical: ":rotating_light:",
  breached: ":fire:",
};
const COR: Record<string, string> = {
  warning: "#F5A524",
  critical: "#F31260",
  breached: "#7828C8",
};
const EMOJI_PADRAO = ":bell:";
const COR_PADRAO = "#0EA5E9";

export function emojiDaSeveridade(severidade: Severidade | null | undefined): string {
  return EMOJI[String(severidade ?? "")] ?? EMOJI_PADRAO;
}

export function corDaSeveridade(severidade: Severidade | null | undefined): string {
  return COR[String(severidade ?? "")] ?? COR_PADRAO;
}

/**
 * Escapa o que o `mrkdwn` do Slack interpretaria. Sem isto, uma mensagem de
 * violacao cujo texto tem `<!channel>` marcava todo mundo no canal, e `<http…|x>`
 * virava link para o destino que o atacante escolhesse.
 * Ordem importa: `&` primeiro, senao os `&lt;` seriam reescapados.
 */
export function escaparMrkdwn(texto: unknown): string {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** Corta respeitando o limite do Slack, com reticencias quando houver corte. */
export function cortar(texto: string, limite: number): string {
  if (texto.length <= limite) return texto;
  if (limite <= 1) return texto.slice(0, Math.max(0, limite));
  return `${texto.slice(0, limite - 1)}\u2026`;
}

/**
 * `plain_text` nao interpreta markdown, mas o Slack recusa o bloco inteiro se
 * o texto passar do limite do tipo de bloco — e ai a notificacao nunca chega.
 */
export function textoHeader(titulo: unknown, prefixo = ""): string {
  const base = `${prefixo}${String(titulo ?? "")}`.trim();
  return cortar(base || "Notifica\u00e7\u00e3o", TETO_HEADER);
}

/** Botao do Slack exige `url` http(s): `javascript:`/`data:` e recusado. */
export function urlSegura(url: unknown): string | null {
  if (typeof url !== "string") return null;
  const limpa = url.trim();
  if (!limpa) return null;
  if (!/^https?:\/\//i.test(limpa)) return null;
  try {
    const u = new URL(limpa);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return limpa;
  } catch {
    return null;
  }
}

/**
 * `fields` vem de JSONB livre: pode ser array, pode ter valor nulo, objeto ou
 * numero. `Object.entries` num array gera `0: valor`; num campo nulo gera
 * `chave: null` na mensagem. Aqui so entra par texto/texto nao vazio.
 */
export function camposDoItem(fields: unknown): Array<{ tipo: "mrkdwn"; texto: string }> {
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) return [];
  const saida: Array<{ tipo: "mrkdwn"; texto: string }> = [];
  for (const [chave, valor] of Object.entries(fields as Record<string, unknown>)) {
    if (saida.length >= TETO_CAMPOS) break;
    if (valor === null || valor === undefined) continue;
    if (typeof valor === "object") continue;
    const texto = String(valor).trim();
    if (!texto) continue;
    saida.push({
      tipo: "mrkdwn",
      texto: cortar(`*${escaparMrkdwn(chave)}:*\n${escaparMrkdwn(texto)}`, TETO_MRKDWN),
    });
  }
  return saida;
}

export interface ItemDlq {
  id?: string;
  severity?: Severidade | null;
  title?: string | null;
  message?: string | null;
  fields?: unknown;
  url?: string | null;
}

export interface OpcoesPayload {
  /** "[REPLAY-BULK]" ou "[REPLAY]": aparece no texto de notificacao. */
  rotulo: string;
  /** "replay em lote" ou "replay manual". */
  origem: string;
  /** ISO do momento do reenvio. */
  agora?: string;
}

/**
 * Monta o Block Kit do reenvio. Substitui os dois builders duplicados — e
 * corrige neles:
 *  - titulo/mensagem/campos iam crus (mencao em massa e link forjado);
 *  - `header` sem corte (Slack recusa bloco acima de 150 caracteres e o
 *    reenvio "falha" com a mensagem inteira recusada);
 *  - botao com `url` nao http(s) (Slack recusa o payload inteiro);
 *  - campos de `fields` nao string (aparecia `null`/`[object Object]`);
 *  - `?` no rodape (acentuacao perdida; toda notificacao saia com "SecureWatch ?").
 */
export function payloadDoReplay(item: ItemDlq, opcoes: OpcoesPayload): Record<string, unknown> {
  const emoji = emojiDaSeveridade(item.severity);
  const color = corDaSeveridade(item.severity);
  const tituloCru = String(item.title ?? "").trim() || "Notifica\u00e7\u00e3o";
  const campos = camposDoItem(item.fields);
  const url = urlSegura(item.url);
  const agora = opcoes.agora ?? new Date().toISOString();

  const blocks: Array<Record<string, unknown>> = [
    { type: "header", text: { type: "plain_text", text: textoHeader(tituloCru, `${emoji} `) } },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: cortar(escaparMrkdwn(item.message), TETO_MRKDWN) || "_(sem descri\u00e7\u00e3o)_",
      },
    },
  ];
  if (campos.length > 0) {
    blocks.push({
      type: "section",
      fields: campos.map((c) => ({ type: c.tipo, text: c.texto })),
    });
  }
  if (url) {
    blocks.push({
      type: "actions",
      elements: [
        {
          type: "button",
          text: { type: "plain_text", text: cortar("Abrir no painel", TETO_BOTAO) },
          url,
        },
      ],
    });
  }
  blocks.push({
    type: "context",
    elements: [
      {
        type: "mrkdwn",
        text: cortar(`SecureWatch \u2014 ${opcoes.origem} \u2014 ${agora}`, TETO_MRKDWN),
      },
    ],
  });

  return {
    text: cortar(`${emoji} ${opcoes.rotulo} ${tituloCru}`, TETO_TEXTO_TOPO),
    attachments: [{ color, blocks }],
  };
}

/**
 * Repetir o pedido nao resolve estes casos: o webhook existe mas recusa o
 * proprio payload (400), o bot nao esta no canal (403), a URL sumiu (404/410).
 * O lote para de insistir para nao queimar as 50 vagas com o mesmo erro.
 */
export function deveAbortarLote(status: number | null | undefined): boolean {
  return (
    status !== null &&
    status !== undefined &&
    (STATUS_SEM_RETRY as readonly number[]).includes(status)
  );
}

/** 429 e 5xx do Slack sao transitorios: vale voltar depois. */
export function statusTransitorio(status: number | null | undefined): boolean {
  if (status === null || status === undefined) return true;
  return status === 429 || status >= 500;
}

/**
 * O que gravar em `attempts`. `item.attempts` vem do SELECT e pode vir nulo ou
 * texto num banco antigo; `null + 1` = 1 e `"3" + 1` = "31" — o painel passa a
 * mostrar 31 tentativas de uma mensagem que teve 4.
 */
export function proximaTentativa(attempts: unknown): number {
  const n = typeof attempts === "number" ? attempts : Number.parseInt(String(attempts ?? ""), 10);
  if (!Number.isFinite(n) || n < 0) return 1;
  return Math.trunc(n) + 1;
}

/**
 * Campos a gravar depois de tentar entregar.
 *
 * Antes, os dois arquivos gravavam `replayed_at` e `replay_success` mesmo quando
 * a entrega falhou. Efeito nos dois sentidos:
 *  - o painel (SlackDlqCard) lista so `replayed_at IS NULL`, entao a mensagem
 *    sumia da tela como se tivesse sido entregue;
 *  - o lote seguinte nao a pegava (mesmo filtro), entao nao havia segunda
 *    tentativa pela UI — a mensagem ficava perdida em silencio.
 * Agora sucesso encerra o item; falha mantem `replayed_at` nulo para poder ser
 * reenviada, e guarda quem tentou e por que falhou.
 */
export function patchAposTentativa(
  ok: boolean,
  status: number | null | undefined,
  erro: string | null,
  usuarioId: string,
  agora: string,
  lastErrorOriginal?: string | null
): Record<string, unknown> {
  const status_ = status ?? null;
  if (ok) {
    return {
      replayed_at: agora,
      replayed_by: usuarioId,
      replay_success: true,
      last_status: status_,
      last_error: lastErrorOriginal ?? null,
    };
  }
  return {
    replayed_at: null,
    replayed_by: usuarioId,
    replay_success: false,
    last_status: status_,
    last_error: erro ?? "unknown_error",
  };
}

/**
 * O item pode ser reenviado? `replay_success === true` com `replayed_at`
 * preenchido ja saiu; `replay_success === false` com `replayed_at` nulo nunca
 * saiu. O estado antigo (falha com `replayed_at` preenchido) tambem precisa ser
 * reaberto, senao os itens ja "queimados" pelos arquivos anteriores nunca mais
 * sao entregues.
 */
export function podeReenviar(item: {
  replayed_at?: string | null;
  replay_success?: boolean | null;
}): boolean {
  if (!item.replayed_at) return true;
  return item.replay_success !== true;
}

/** Primeira linha do erro, sem stack trace e sem corpo enorme do provedor. */
export function erroResumido(e: unknown, max = 200): string {
  const cru = e instanceof Error ? e.message : String(e ?? "");
  const linha = (cru.split("\n")[0] ?? "").trim();
  return cortar(linha, max) || "unknown_error";
}

/**
 * Corpo de resposta do webhook nao vai para o painel nem para o log da edge:
 * ele pode conter token ecoado ou HTML enorme. Aqui fica so o essencial.
 */
export function erroDeRespostaHttp(status: number, corpo: string | null | undefined): string {
  const limpo = (corpo ?? "").replace(/\s+/g, " ").trim();
  return limpo ? cortar(`HTTP ${status} ${limpo}`, 200) : `HTTP ${status}`;
}
