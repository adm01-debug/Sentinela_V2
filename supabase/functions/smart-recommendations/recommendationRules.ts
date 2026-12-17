/**
 * Regras puras das recomendacoes automaticas.
 *
 * `smart-recommendations` produz o "o que fazer agora" do painel do admin.
 * Cinco defeitos abaixo faziam a recomendacao aparecer (ou sumir) sem motivo.
 */

export type Impacto = "low" | "medium" | "high";

export const LIMITE_PADRAO = 10;
export const LIMITE_MAXIMO = 50;

export type Contexto = "general" | "security" | "productivity" | "policy" | "resource";

const CONTEXTOS: readonly string[] = ["general", "security", "productivity", "policy", "resource"];

/**
 * Limite pedido.
 *
 * `slice(0, limit)` recebia o valor cru do corpo: `NaN` devolvia lista vazia
 * ("nenhuma recomendacao"), `0` e negativo tambem, e `"5"` virava `slice(0,"5")`
 * que o JS trata como 0. O painel mostrava "nada a fazer" com recomendacao de
 * severidade critica esperando na fila.
 */
export function normalizarLimite(valor: unknown): number {
  const numero = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) return LIMITE_PADRAO;
  const inteiro = Math.floor(numero);
  return inteiro > LIMITE_MAXIMO ? LIMITE_MAXIMO : inteiro;
}

export function normalizarContexto(valor: unknown): string {
  if (typeof valor === "string" && CONTEXTOS.includes(valor)) return valor;
  return "general";
}

/**
 * Severidade da violacao normalizada.
 *
 * `security_violations.severity` guarda variacao de caixa conforme o chamador
 * (`High`, `high`, `HIGH`). O filtro antigo comparava com `"critical"`/
 * `"high"` em minusculas: uma violacao gravada como `High` nao contava, e o
 * alerta de seguranca de prioridade 95 nunca disparava.
 */
export function severidadeNormalizada(valor: unknown): string {
  if (typeof valor !== "string") return "";
  return valor.trim().toLowerCase();
}

export function contarSeveridade(
  violacoes: readonly { severity?: string | null }[],
  alvo: string
): number {
  const esperado = severidadeNormalizada(alvo);
  return violacoes.filter((v) => severidadeNormalizada(v.severity) === esperado).length;
}

/**
 * Chave da violacao, com rotulo legivel.
 *
 * Antes o titulo interpolava o valor cru: `Address Frequent <script> Violations`
 * ia direto para a tela. `rotuloSeguro` limita o tamanho e remove caracteres
 * de controle/marcacao; o texto vira rotulo, nao HTML.
 */
export function rotuloSeguro(valor: unknown, padrao = "sem_classificacao"): string {
  if (typeof valor !== "string") return padrao;
  const limpo = Array.from(valor)
    .filter((c) => {
      const codigo = c.codePointAt(0) ?? 0;
      return codigo > 31 && codigo !== 127 && c !== "<" && c !== ">";
    })
    .join("")
    .trim()
    .slice(0, 60);
  return limpo.length > 0 ? limpo : padrao;
}

export function classificarViolacoes(
  violacoes: readonly { violation_type?: string | null; policy_name?: string | null }[]
): { chave: string; total: number } | null {
  const contagem: Record<string, number> = {};
  for (const v of violacoes) {
    const chave = rotuloSeguro(v.violation_type || v.policy_name);
    contagem[chave] = (contagem[chave] ?? 0) + 1;
  }
  const ordenado = Object.entries(contagem).sort((a, b) => b[1] - a[1]);
  if (ordenado.length === 0) return null;
  return { chave: ordenado[0][0], total: ordenado[0][1] };
}

/**
 * Produtividade media.
 *
 * `active / (active + idle)` com os dois zerados ja era descartado, mas valor
 * nao numerico virava `NaN` e contaminava a media inteira: a recomendacao
 * comparava `NaN < 50` (falso) e o alerta de produtividade baixa nunca saia.
 */
export function razaoDeProdutividade(active: unknown, idle: unknown): number | null {
  const a = Number(active ?? 0);
  const i = Number(idle ?? 0);
  if (!Number.isFinite(a) || !Number.isFinite(i)) return null;
  if (a + i <= 0) return null;
  return (Math.max(0, a) / (a + i)) * 100;
}

export function mediaProdutividade(razoes: readonly number[]): number {
  const validos = razoes.filter((r) => Number.isFinite(r));
  if (validos.length === 0) return 0;
  return validos.reduce((s, r) => s + r, 0) / validos.length;
}

/**
 * Cobertura de monitoramento.
 *
 * A comparacao era `funcionariosComPoucaAtividade > total * 0.2`, usando
 * `activities` limitado a 1000 registros mais recentes. Em empresa grande os
 * 1000 registros cobrem poucos colaboradores, quase todos ficam abaixo de 10 e
 * o sistema pedia "verificar agent" para a empresa inteira — falso positivo
 * garantido. Com poucos registros nao ha base para opinar.
 */
export const LIMIAR_ATIVIDADE_MINIMA = 10;
export const FRACAO_SEM_COBERTURA = 0.2;
export const AMOSTRA_MINIMA_ATIVIDADES = 50;

export function coberturaInsuficiente(
  totalFuncionarios: number,
  semAtividade: number,
  totalAtividades: number,
  fracao = FRACAO_SEM_COBERTURA
): { sugerir: boolean; fracaoReal: number } {
  if (totalFuncionarios <= 0) return { sugerir: false, fracaoReal: 0 };
  const fracaoReal = semAtividade / totalFuncionarios;
  if (totalAtividades < AMOSTRA_MINIMA_ATIVIDADES) {
    return { sugerir: false, fracaoReal };
  }
  return { sugerir: semAtividade > totalFuncionarios * fracao, fracaoReal };
}

/**
 * Filtro pelo contexto pedido.
 *
 * `context` era so ecoado no metadata: pedir `context: "security"` devolvia
 * recomendacao de produtividade e de policy junto, e a tela de Seguranca
 * mostrava sugestao de treinamento de foco. `general` continua devolvendo tudo.
 */
export function filtraPorContexto<T extends { type: string }>(
  recomendacoes: readonly T[],
  contexto: string
): T[] {
  if (contexto === "general") return [...recomendacoes];
  return recomendacoes.filter((r) => r.type === contexto);
}

/** Ordenacao estavel por prioridade, para o `slice` nao depender da ordem de insercao. */
export function ordenarPorPrioridade<T extends { priority: number; title: string }>(
  recomendacoes: readonly T[]
): T[] {
  return [...recomendacoes].sort((a, b) => {
    const dp = (b.priority ?? 0) - (a.priority ?? 0);
    if (dp !== 0) return dp;
    return a.title.localeCompare(b.title);
  });
}
