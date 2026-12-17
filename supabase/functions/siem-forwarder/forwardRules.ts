/**
 * Resumo da drenagem da fila do SIEM (`siem-forwarder`).
 *
 * O retorno era `success: true` e HTTP 200 sempre — inclusive quando a rodada
 * mandava eventos para `dead_letter`. Dead letter nao volta sozinho: a tentativa
 * final falhou, o conector recusou o payload (400/422) ou o evento estourou
 * `MAX_ATTEMPTS`. Aquilo e o alerta de seguranca que o cliente contratou o SIEM
 * para receber, e o painel de integracoes pintava verde.
 *
 * Regra: toda vez que um evento se perde, a execucao nao e sucesso. O codigo
 * 207 mantem a diferenca entre "rodou com perda" e "nem conseguiu ler a fila"
 * (500).
 */

export interface ContagemDrenagem {
  picked: number;
  sent: number;
  retried: number;
  dead_letter: number;
  connectors: number;
}

export interface ResumoDrenagem extends ContagemDrenagem {
  success: boolean;
  statusHttp: number;
  /** Percentual entregue da fila retirada. `null` quando nada foi retirado. */
  taxaDeEntrega: number | null;
}

/** Porcentagem inteira entregue, para o painel. */
export function taxaDeEntrega(c: Pick<ContagemDrenagem, "picked" | "sent">): number | null {
  if (c.picked <= 0) return null;
  const pct = (Math.max(0, c.sent) / c.picked) * 100;
  return Math.round(pct * 10) / 10;
}

/**
 * Situacao da rodada.
 *
 * - sem eventos retirados: sucesso (nada a fazer);
 * - tudo entregue: sucesso;
 * - algum dead letter: falha, HTTP 207 (rodou, mas perdeu evento);
 * - tudo que foi retirado se perdeu: HTTP 500 (o conector esta quebrado).
 */
export function resumoDaDrenagem(c: ContagemDrenagem): ResumoDrenagem {
  const perdeuEvento = c.dead_letter > 0;
  const perdeuTudo = perdeuEvento && c.picked > 0 && c.sent === 0 && c.dead_letter >= c.picked;
  const statusHttp = perdeuTudo ? 500 : perdeuEvento ? 207 : 200;
  return {
    ...c,
    success: !perdeuEvento,
    statusHttp,
    taxaDeEntrega: taxaDeEntrega(c),
  };
}

/** Mensagem para `edge_function_logs`: o que se perdeu e de qual conector. */
export function mensagemDePerda(
  perdasPorConector: ReadonlyMap<string, number>,
  total: number
): string | undefined {
  if (total <= 0) return undefined;
  const partes = [...perdasPorConector.entries()]
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, n]) => `${id}=${n}`);
  return `${total} evento(s) em dead_letter${partes.length ? `: ${partes.join(", ")}` : ""}`;
}
