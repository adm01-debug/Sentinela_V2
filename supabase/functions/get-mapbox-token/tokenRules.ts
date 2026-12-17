/**
 * Regras do `get-mapbox-token`.
 *
 * Defeitos encontrados na execucao:
 *
 * - `expires_at` era `agora + 30 min` fixo, independente de
 *   `duration_minutes`. Quem pedia 5 minutos recebia validade de 30 e quem pedia
 *   60 ficava com token expirado em metade do tempo.
 * - `scope: "restricted"` respondia com o mesmo `MAPBOX_PUBLIC_TOKEN` do
 *   `public`. O nome promete um token de servidor; entregar o publico da a
 *   falsa sensacao de que houve restricao. Token publico e o mesmo, entao
 *   "restricted" nao pode ser servido aqui.
 * - `temporary` exigia `MAPBOX_SECRET_TOKEN` existir e ainda assim devolvia o
 *   publico: a condicao mudava so o caminho de erro.
 *
 * Nada aqui inventa token: sem a variavel de ambiente configurada, a edge
 * responde 503 com o nome da variavel faltante, que e o que o operador precisa
 * para configurar.
 */

export type EscopoToken = "public" | "temporary" | "restricted";

export const DURACAO_MINUTOS = { min: 5, max: 60, padrao: 30 } as const;

/** Normaliza `duration_minutes` recebido como string de query. */
export function duracaoEmMinutos(bruto: unknown): number {
  const n = typeof bruto === "number" ? bruto : parseInt(String(bruto ?? ""), 10);
  if (!Number.isFinite(n)) return DURACAO_MINUTOS.padrao;
  return Math.min(DURACAO_MINUTOS.max, Math.max(DURACAO_MINUTOS.min, Math.trunc(n)));
}

/** Validade real, calculada a partir da duracao pedida. */
export function validadeDoToken(agoraMs: number, minutos: number): string {
  return new Date(agoraMs + duracaoEmMinutos(minutos) * 60_000).toISOString();
}

/**
 * Escopo efetivamente servido.
 *
 * `restricted` exige um token de servidor que esta edge nao possui: responder
 * com o publico seria mentir sobre a restricao. Devolve `null` para o chamador
 * responder 400 com a explicacao.
 */
export function escopoAtendido(escopo: string | null | undefined): EscopoToken | null {
  const e = String(escopo ?? "public")
    .trim()
    .toLowerCase();
  if (e === "public") return "public";
  if (e === "temporary") return "temporary";
  return null;
}

/** Variavel de ambiente que serve cada escopo. */
export function variavelDoEscopo(escopo: EscopoToken): string {
  return escopo === "temporary" ? "MAPBOX_TEMPORARY_TOKEN" : "MAPBOX_PUBLIC_TOKEN";
}

/**
 * `temporary` cai para o publico, mas o corpo tem de dizer isso: o consumidor
 * (mapa) precisa saber que o token nao expira na validade informada.
 */
export function respostaDoToken(
  escopo: EscopoToken,
  token: string,
  minutos: number,
  agoraMs: number
): Record<string, unknown> {
  return {
    token,
    scope: escopo,
    duration_minutes: duracaoEmMinutos(minutos),
    expires_at: validadeDoToken(agoraMs, minutos),
    // Token publico do Mapbox nao expira; `expires_at` aqui e a validade da
    // RESPOSTA (quando o cliente deve pedir outro), nao do token.
    expira_em: escopo === "temporary" ? "temporario" : "nao_expira",
  };
}
