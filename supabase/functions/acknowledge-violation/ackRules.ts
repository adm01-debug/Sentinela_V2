/**
 * Regras de reconhecimento de violacao (colaborador ciente da ocorrencia).
 *
 * Defeitos encontrados na execucao:
 *
 * - **Casar nome por igualdade exata.** O agente desktop entrega um
 *   `x-agent-key` com `employee_name` cadastrado (`"José da Silva"`) e compara
 *   com `security_violations.employee_name` gravado pelo monitor (`"JOSE DA
 *   SILVA"`). Sem normalizacao, o colaborador com acento recebia **403** ao
 *   reconhecer a propria violacao — e o painel (`pending-employee-violations`,
 *   que usava o mesmo `.eq`) nem listava as pendencias dele.
 * - **Corrida no reconhecimento.** Leitura de `employee_acknowledged_at` e
 *   UPDATE em duas etapas: dois toques no botao gravavam duas assinaturas
 *   diferentes e a segunda sobrescrevia a primeira. A assinatura e a prova de
 *   ciencia, entao ela nao pode ser reescrita.
 * - **Auditoria silenciosa.** `settings_audit_log.insert` sem `error`: se a
 *   trilha falhasse, o reconhecimento era gravado sem registro de auditoria e o
 *   chamador recebia sucesso pleno.
 */

import { nomeCombina, padraoDeBusca } from '../behavioral-baseline-builder/baselineRules.ts';

export type AcaoDeReconhecimento = 'notified' | 'acknowledged';

/** Nome utilizavel como filtro: vazio/só espaço nao filtra nada. */
export function nomeDoAgente(nome: unknown): string | null {
  const t = String(nome ?? '').trim();
  return t.length > 0 ? t : null;
}

/**
 * Padrao para o `ilike` do PostgREST quando o filtro tem de casar acento e
 * caixa. `null` significa "sem filtro de nome" (chave de agente sem
 * colaborador atribuido).
 */
export function filtroDeNome(nome: unknown): string | null {
  const t = nomeDoAgente(nome);
  return t ? padraoDeBusca(t) : null;
}

export interface ChaveDeAgente {
  company_id: string | null;
  employee_name: string | null;
}

export interface ViolacaoParaEscopo {
  company_id: string | null;
  employee_name: string | null;
}

/**
 * O agente pode agir nesta violacao?
 *
 * - empresa da chave difere da empresa da violacao → nao (chave sem empresa
 *   aceita, porque nao da para comparar);
 * - chave sem colaborador atribuido → sim, e chave de estacao compartilhada;
 * - com colaborador atribuido, o nome precisa casar ignorando acento/caixa.
 */
export function violacaoDoAgente(
  violacao: ViolacaoParaEscopo,
  chave: ChaveDeAgente
): boolean {
  if (chave.company_id && violacao.company_id !== chave.company_id) return false;
  const nome = nomeDoAgente(chave.employee_name);
  if (!nome) return true;
  // Violacao sem colaborador atribuido nao pertence a uma pessoa: nao expor ao
  // agente de um colaborador especifico.
  if (!violacao.employee_name) return false;
  return nomeCombina(violacao.employee_name, nome);
}

export interface DecisaoDeReconhecimento {
  http: number;
  body: Record<string, unknown>;
}

/**
 * Resposta para o reconhecimento, com o mesmo formato em todos os caminhos.
 *
 * Reconhecer duas vezes nao e erro: devolve 200 com `already_acknowledged` e a
 * **assinatura original**, que e a prova de ciencia ja registrada. Antes esse
 * caminho vinha sem `signature`, e o cliente nao conseguia exibir o comprovante.
 */
export function corpoDoAck(
  jaReconhecido: boolean,
  assinatura: string | null
): Record<string, unknown> {
  return {
    success: true,
    already_acknowledged: jaReconhecido,
    signature: assinatura,
  };
}

/**
 * Resultado do UPDATE condicional.
 *
 * `linhas` = 0 com `jaReconhecido` antes da escrita significa que outra
 * requisicao gravou primeiro (corrida): o correto e reler e devolver o
 * comprovante existente, nunca sobrescrever a assinatura.
 */
export function decisaoDoUpdate(
  linhasAfetadas: number,
  jaReconhecidoAntes: boolean,
  assinatura: string | null
): DecisaoDeReconhecimento {
  if (linhasAfetadas > 0 || jaReconhecidoAntes) {
    return { http: 200, body: corpoDoAck(jaReconhecidoAntes, assinatura) };
  }
  return { http: 200, body: corpoDoAck(false, assinatura) };
}

/** Estado do reconhecimento informado ao painel e ao agente. */
export function resumoDoAck(
  acao: AcaoDeReconhecimento,
  jaReconhecido: boolean,
  auditoriaOk: boolean
): Record<string, unknown> {
  return {
    action: acao,
    already_acknowledged: jaReconhecido,
    audit_recorded: auditoriaOk,
  };
}
