/**
 * Regras puras do aviso de pedido do titular (LGPD art. 18) aos administradores.
 *
 * Por que existe: `dsar_requests` guarda o pedido com prazo de 15 dias
 * (`due_at`), mas ninguem e avisado quando ele entra; o contador so aparece
 * para quem abre /admin/dsar. Resultado: prazo estourando sem ninguem olhar.
 *
 * Regras:
 *  - pedido novo (aberto e sem aviso enviado) -> aviso imediato;
 *  - pedido que ja foi avisado e vence em ate 3 dias -> UM lembrete;
 *  - mesma execucao rodando de novo (ou aviso ja enviado) -> 0 e-mail;
 *  - o e-mail leva tipo do pedido, prazo e, no maximo, o nome do titular.
 *    Nunca o e-mail do titular, o id do pedido nem detalhe do pedido.
 */

export const DIAS_LEMBRETE = 3;
export const ASSUNTO_AVISO = "Novo pedido de titular (LGPD) aguardando triagem";
export const ASSUNTO_LEMBRETE = "Pedido de titular (LGPD) vence em at\u00e9 3 dias";

export type TipoPedido = "access" | "portability" | "erasure" | "rectification" | "objection";

export const TIPO_LABEL: Record<string, string> = {
  access: "Acesso aos meus dados",
  portability: "Portabilidade",
  erasure: "Elimina\u00e7\u00e3o dos meus dados",
  rectification: "Corre\u00e7\u00e3o de dados",
  objection: "Oposi\u00e7\u00e3o ao tratamento",
};

export const STATUS_ABERTOS = ["pending", "in_progress"] as const;

export interface PedidoParaAviso {
  id: string;
  request_type: string;
  status: string;
  due_at: string;
  subject_name?: string | null;
  company_id?: string | null;
  aviso_enviado_em?: string | null;
  lembrete_vencimento_em?: string | null;
}

export type DecisaoDeAviso =
  | { tipo: "novo" }
  | { tipo: "lembrete" }
  | { tipo: "nenhum"; motivo: "fechado" | "ja_avisado" | "ja_lembrado" | "prazo_longe" };

const MS_DIA = 86_400_000;

export function estaAberto(status: string): boolean {
  return (STATUS_ABERTOS as readonly string[]).includes(status);
}

/** Dias restantes arredondados para cima (mesmo criterio do painel). */
export function diasRestantes(dueAt: string, agora: Date): number {
  const diff = new Date(dueAt).getTime() - agora.getTime();
  if (Number.isNaN(diff)) return 0;
  return Math.ceil(diff / MS_DIA);
}

export function decideAviso(p: PedidoParaAviso, agora: Date): DecisaoDeAviso {
  if (!estaAberto(p.status)) return { tipo: "nenhum", motivo: "fechado" };
  if (!p.aviso_enviado_em) return { tipo: "novo" };
  if (p.lembrete_vencimento_em) return { tipo: "nenhum", motivo: "ja_lembrado" };
  if (diasRestantes(p.due_at, agora) <= DIAS_LEMBRETE) return { tipo: "lembrete" };
  return { tipo: "nenhum", motivo: "prazo_longe" };
}

/** Texto do prazo em data BR (fuso de Brasilia), sem hora. */
export function prazoEmBR(dueAt: string): string {
  const d = new Date(dueAt);
  if (Number.isNaN(d.getTime())) return "sem prazo";
  return d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" });
}

function escaparHtml(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Monta o e-mail. Unico dado do titular que pode aparecer e o nome. */
export function montarEmail(dto: { decisao: "novo" | "lembrete"; pedido: PedidoParaAviso; agora: Date }) {
  const p = dto.pedido;
  const tipo = TIPO_LABEL[p.request_type] ?? "Pedido do titular";
  const dias = diasRestantes(p.due_at, dto.agora);
  const prazo = prazoEmBR(p.due_at);
  const quando = dias < 0 ? `vencido h\u00e1 ${Math.abs(dias)} dia(s)` : dias === 0 ? "vence hoje" : `faltam ${dias} dia(s)`;
  const nome = typeof p.subject_name === "string" && p.subject_name.trim() ? p.subject_name.trim().slice(0, 120) : null;
  const assunto = dto.decisao === "novo" ? ASSUNTO_AVISO : ASSUNTO_LEMBRETE;
  const linhas = [
    dto.decisao === "novo"
      ? "Entrou um novo pedido de titular aguardando triagem em /admin/dsar."
      : "Um pedido de titular ja avisado vence em at\u00e9 3 dias e ainda est\u00e1 aberto em /admin/dsar.",
    "",
    `Tipo: ${tipo}`,
    `Prazo legal: ${prazo} (${quando})`,
  ];
  if (nome) linhas.push(`Titular: ${nome}`);
  linhas.push("", "Acesse /admin/dsar para atender dentro do prazo.");
  const text = linhas.join("\n");
  const html = `<p>${linhas.map((l) => escaparHtml(l)).join("<br>")}</p>`;
  return { subject: assunto, text, html };
}

export function destinatariosValidos(emails: Array<string | null | undefined>): string[] {
  const out: string[] = [];
  const vistos = new Set<string>();
  for (const e of emails) {
    if (typeof e !== "string") continue;
    const t = e.trim().toLowerCase();
    if (!t || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(t) || vistos.has(t)) continue;
    vistos.add(t);
    out.push(t);
  }
  return out;
}
