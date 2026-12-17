/**
 * Regras do diagnostico de ICE, separadas do handler para poderem serprovadas
 * sem subir servidor HTTP.
 */

/** O que o browser precisa do TURN para testar o relay. */
export interface TurnCredencial {
  username?: string;
  credential?: string;
}

interface EntradaIce {
  server: { urls: string | string[]; username?: string; credential?: string };
  label: string | null;
}

function urlsDe(server: EntradaIce["server"]): string[] {
  return Array.isArray(server.urls) ? server.urls : [server.urls];
}

export function ehTurn(entry: EntradaIce): boolean {
  return urlsDe(entry.server).some((url) => url.startsWith("turn"));
}

/**
 * Separa as entradas em STUN e TURN e aplica o rotulo de exibicao.
 *
 * Antes o rotulo era numerado por origem (`i === 0` dentro do resultado do
 * filter), o que dependia da posicao no array ja filtrado. Numerar por tipo
 * mantem o rotulo estavel mesmo com entradas misturadas.
 */
export function separarPorTipo(entries: EntradaIce[]): {
  stun: Array<EntradaIce["server"] & { label: string }>;
  turn: Array<EntradaIce["server"] & { label: string }>;
} {
  const stun: Array<EntradaIce["server"] & { label: string }> = [];
  const turn: Array<EntradaIce["server"] & { label: string }> = [];
  for (const entry of entries) {
    if (ehTurn(entry)) {
      turn.push({ ...entry.server, label: entry.label ?? `TURN #${turn.length + 1}` });
    } else {
      stun.push({
        ...entry.server,
        label: entry.label ?? (stun.length === 0 ? "STUN padrão" : `STUN #${stun.length + 1}`),
      });
    }
  }
  return { stun, turn };
}

/**
 * Extrai SO o que o browser precisa do TURN.
 *
 * `{ ...entry.server }` mandava `username`/`credential` do TURN para qualquer
 * admin que abrisse o diagnostico. A tela usa os dois para montar o
 * `RTCPeerConnection` de teste, mas nunca os exibe; servidor STUN nao tem
 * credencial e nao precisa carregar o campo.
 */
export function credencialDe(server: EntradaIce["server"], turn: boolean): TurnCredencial {
  if (!turn) return {};
  const out: TurnCredencial = {};
  if (typeof server.username === "string" && server.username) out.username = server.username;
  if (typeof server.credential === "string" && server.credential)
    out.credential = server.credential;
  return out;
}

/** Mensagem de erro sem ecoar o JSON bruto (que tem credencial). */
export function erroDeTurn(erro: string | null): string | null {
  return erro ? `TURN_CREDENTIALS inválido: ${erro}` : null;
}
