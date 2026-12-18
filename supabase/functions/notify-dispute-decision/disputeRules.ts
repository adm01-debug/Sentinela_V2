/**
 * Regras da notificacao de decisao de contestacao.
 *
 * Defeitos encontrados na execucao:
 *
 * - **Aparelhos buscados por nome exato.** `.eq("employee_name", dispute.
 *   employee_name)` nao casa acento nem caixa: o colaborador cadastrado como
 *   "José da Silva" nunca recebia o push da decisao da propria contestacao (a
 *   tela dizia 207 "nao entregue").
 * - **Sem filtro de empresa.** `mobile_devices` era filtrado so por nome: o
 *   homonimo de OUTRA empresa recebia um push com as `resolution_notes` da
 *   decisao — vazamento entre tenants pelo canal de notificacao.
 * - **Mojibake no push.** O titulo saia `Contesta??o Aprovada` e o corpo
 *   `Sua contesta??o foi analisada` no aparelho do colaborador.
 * - **Falha de consulta indistinguivel de "sem aparelho".** `const { data }`
 *   sem `error`: banco fora devolvia 207 como se ninguem tivesse aparelho.
 */

import { nomeCombina, padraoDeBusca } from "../behavioral-baseline-builder/baselineRules.ts";

export const ROTULOS: Record<string, string> = {
  approved: "Aprovada",
  rejected: "Rejeitada",
  under_review: "Em análise",
  withdrawn: "Retirada",
};

export function rotuloDoStatus(status: string | null | undefined): string {
  const s = String(status ?? "");
  return ROTULOS[s] ?? (s || "Atualizada");
}

export function tituloDoPush(status: string | null | undefined): string {
  return `Contestação ${rotuloDoStatus(status)}`;
}

/** Corpo do push: o motivo da decisao, cortado, ou o texto padrao. */
export function corpoDoPush(notas: string | null | undefined): string {
  const t = String(notas ?? "").trim();
  if (!t) return "Sua contestação foi analisada. Toque para ver os detalhes.";
  return t.length > 200 ? `${t.slice(0, 200)}…` : t;
}

/** Padrao `ilike` para pre-filtrar aparelhos pelo nome do contestante. */
export function filtroDeAparelhos(nome: unknown): string | null {
  const t = String(nome ?? "").trim();
  return t.length > 0 ? padraoDeBusca(t) : null;
}

export interface Aparelho {
  id: string;
  push_token: string | null;
  employee_name: string | null;
}

/**
 * Mantem so os aparelhos do colaborador, descartando o falso positivo do
 * curinga `_` do ilike (nome parecido de outra pessoa) e aparelho sem token.
 */
export function aparelhosDoColaborador(
  aparelhos: ReadonlyArray<Aparelho>,
  nome: string
): Aparelho[] {
  const alvo = String(nome ?? "").trim();
  if (!alvo) return [];
  return aparelhos.filter((d) => {
    if (!d.push_token) return false;
    if (!d.employee_name) return false;
    return nomeCombina(d.employee_name, alvo);
  });
}

export interface ResultadoNotificacao {
  http: number;
  body: Record<string, unknown>;
}

/**
 * Resposta honesta da rodada.
 *
 * - consulta falhou → **503** (`devices_query_failed`), nao 207;
 * - contestacao sem colaborador atribuido → **207** com o motivo;
 * - nenhum aparelho ativo com token → **207** (`no_active_device`);
 * - nada entregue, mas havia aparelho → **207** (`push_failed`) com os erros;
 * - algo entregue → **200**.
 */
export function resultadoDaNotificacao(entrada: {
  falhaDeConsulta: boolean;
  temColaborador: boolean;
  aparelhos: number;
  entregues: number;
}): ResultadoNotificacao {
  const { falhaDeConsulta, temColaborador, aparelhos, entregues } = entrada;
  if (falhaDeConsulta) {
    return {
      http: 503,
      body: { ok: false, delivered: 0, reason: "devices_query_failed" },
    };
  }
  if (!temColaborador) {
    return { http: 207, body: { ok: false, delivered: 0, reason: "no_employee" } };
  }
  if (aparelhos === 0) {
    return { http: 207, body: { ok: false, delivered: 0, reason: "no_active_device" } };
  }
  if (entregues === 0) {
    return {
      http: 207,
      body: { ok: false, delivered: 0, reason: "push_failed", devices: aparelhos },
    };
  }
  return { http: 200, body: { ok: true, delivered: entregues, devices: aparelhos } };
}
