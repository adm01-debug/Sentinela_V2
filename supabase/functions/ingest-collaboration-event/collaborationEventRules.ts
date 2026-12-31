/**
 * Regras puras da entrada de colaboracao. Ficam fora do `index.ts` para o teste
 * de comportamento exercitar a mesma funcao que roda em producao.
 */

/**
 * Normaliza o nome da pessoa para o no da rede. Duas grafias da mesma pessoa
 * ("Ana Souza", "ana souza ") precisam cair no mesmo no, senao a rede mostra
 * dois colaboradores isolados no lugar de um conectado.
 */
export function normalizarParticipantes(brutos: string[]): string[] {
  const vistos = new Set<string>();
  for (const bruto of brutos) {
    const nome = bruto.trim().replace(/\s+/g, " ").toLowerCase();
    if (nome.length > 0) vistos.add(nome);
  }
  return [...vistos].sort();
}

/**
 * Procura, em qualquer nivel do payload, um campo que carregue o texto da
 * conversa. Devolve o caminho do primeiro achado, ou null.
 */
export function validarEvento(payload: unknown, proibidos: string[]): string | null {
  const alvo = new Set(proibidos.map((c) => c.toLowerCase()));
  const pilha: { valor: unknown; caminho: string }[] = [{ valor: payload, caminho: "" }];
  const vistos = new Set<unknown>();

  while (pilha.length > 0) {
    const { valor, caminho } = pilha.pop()!;
    if (valor === null || typeof valor !== "object") continue;
    if (vistos.has(valor)) continue;
    vistos.add(valor);

    for (const [chave, filho] of Object.entries(valor as Record<string, unknown>)) {
      const aqui = caminho ? `${caminho}.${chave}` : chave;
      if (alvo.has(chave.toLowerCase()) && typeof filho === "string" && filho.trim().length > 0) {
        return aqui;
      }
      pilha.push({ valor: filho, caminho: aqui });
    }
  }
  return null;
}
