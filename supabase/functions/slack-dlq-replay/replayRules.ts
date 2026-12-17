/**
 * Regras do replay manual de uma mensagem da DLQ (`slack-dlq-replay`).
 *
 * - O erro de entrega respondia HTTP 502. `supabase.functions.invoke` no painel
 *   transforma qualquer nao-2xx em `error` genérico, então o toast dizia só
 *   "Falha no reenvio: Edge Function returned a non-2xx status code" e o motivo
 *   real (HTTP 404 do webhook apagado, 429 do Slack, timeout) ficava só no corpo.
 * - A conferência de escopo usava a empresa da integração de DESTINO. Com
 *   `target_integration_id` de outra empresa, a checagem passava a validar a
 *   autorização contra a própria escolha e o admin da empresa A reenviava a
 *   mensagem da empresa B para o Slack da A. O escopo tem de ser o da mensagem.
 * - `integration_inactive`/`already_replayed` respondiam 409 antes de qualquer
 *   envio: 2xx é o que faz o painel ler o corpo.
 */

export type CodigoFinal = number;

export interface RespostaReplay {
  ok: boolean;
  delivered: boolean;
  statusHttp: CodigoFinal;
  motivo?: string;
  detalhe?: string | null;
}

/**
 * Traduz o resultado do envio para HTTP + corpo.
 *
 * Entrega feita: 200. Falha de entrega: **200** com `delivered: false` e o
 * motivo — 2xx para o painel conseguir mostrar o texto, e `delivered`/`ok`
 * explícitos para nada contar como sucesso por engano. Recusa antes de tentar
 * (sem destino, integração inativa, item já reenviado) continua 4xx, porque o
 * painel não deve ler aquilo como tentativa feita.
 */
export function respostaDoReplay(r: {
  entregue: boolean;
  status?: number | null;
  erro?: string | null;
  motivo?: string | null;
}): RespostaReplay {
  if (r.motivo) {
    return { ok: false, delivered: false, statusHttp: 409, motivo: r.motivo };
  }
  if (r.entregue) {
    return { ok: true, delivered: true, statusHttp: 200, detalhe: null };
  }
  return {
    ok: false,
    delivered: false,
    statusHttp: 200,
    motivo: "delivery_failed",
    detalhe: r.erro ?? null,
  };
}

/** Status a gravar em `edge_function_logs`: o do webhook, ou 502 quando nao houve resposta. */
export function statusDoLog(r: { entregue: boolean; status?: number | null }): number {
  if (r.entregue) return 200;
  return typeof r.status === "number" && r.status > 0 ? r.status : 502;
}

/**
 * A mensagem pode ser reenviada para esse destino?
 *
 * O destino (`target_integration_id`) tem de pertencer a MESMA empresa da
 * mensagem. A UI atual nao manda esse campo, mas o contrato existe na edge e
 * fica aberto a qualquer chamada direta.
 */
export function destinoPermitido(
  empresaDaMensagem: string | null | undefined,
  empresaDoDestino: string | null | undefined
): boolean {
  const a = empresaDaMensagem ?? null;
  const b = empresaDoDestino ?? null;
  return a === b;
}
