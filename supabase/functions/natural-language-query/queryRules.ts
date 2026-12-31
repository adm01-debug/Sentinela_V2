/**
 * Regras da busca em linguagem natural.
 *
 * Por que existe: as palavras da pergunta do usuario eram coladas cruas dentro
 * de `.or("name.ilike.%palavra%,...")` do PostgREST. Uma virgula na pergunta
 * injetava uma condicao nova, um parentese quebrava o parser do filtro e o
 * percentual virava curinga. Alem disso a normalizacao descartava acento,
 * entao "informacao" nao achava "informação" e o funcionario "José" nao
 * aparecia na busca por "jose".
 */

/** Tamanho minimo da palavra para virar termo de busca. */
export const TAMANHO_MINIMO_PALAVRA = 3;
/** Quantas palavras da pergunta viram filtro (o resto e ruido). */
export const MAX_PALAVRAS = 6;
/** Teto de resultados por tabela e no total. */
export const TETO_RESULTADOS = 50;
export const TETO_RESULTADOS_PADRAO = 20;

/**
 * Palavras que nao discriminam nada. Inclui as portuguesas — a lista anterior
 * era so em ingles, entao "mostrar todos os funcionarios do departamento"
 * buscava literalmente "mostrar", "todos", "funcionarios", "departamento".
 */
const VAZIAS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "show",
  "find",
  "get",
  "all",
  "list",
  "que",
  "com",
  "para",
  "por",
  "dos",
  "das",
  "uma",
  "uns",
  "umas",
  "mais",
  "menos",
  "onde",
  "quais",
  "qual",
  "quando",
  "como",
  "tem",
  "ter",
  "foi",
  "sao",
  "seja",
  "sobre",
  "entre",
  "pelo",
  "pela",
  "nos",
  "nas",
  "aos",
  "meu",
  "minha",
  "todos",
  "todas",
  "algum",
  "alguma",
  "muito",
  "pouco",
  "mostre",
  "mostrar",
  "procure",
  "procurar",
  "buscar",
  "busca",
  "quero",
  "queria",
  "preciso",
]);

/** Remove acento e caixa, para comparar e buscar sem depender da grafia. */
export function normalizar(texto: unknown): string {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Extrai os termos da pergunta.
 *
 * Antes: `replace(/[^a-z0-9\s]/g, " ")` era aplicado DEPOIS de `toLowerCase`,
 * sem normalizar acento — o "ç" e o "ã" viravam espaco e a palavra era
 * partida ("informação" -> "informa" + "o"). Agora o texto e normalizado antes
 * e a pontuacao so separa palavras.
 */
export function extrairPalavras(consulta: unknown): string[] {
  const limpo = normalizar(consulta).replace(/[^a-z0-9\s]/g, " ");
  const vistas = new Set<string>();
  const saida: string[] = [];
  for (const bruta of limpo.split(/\s+/)) {
    if (bruta.length < TAMANHO_MINIMO_PALAVRA) continue;
    if (VAZIAS.has(bruta)) continue;
    if (vistas.has(bruta)) continue;
    vistas.add(bruta);
    saida.push(bruta);
    if (saida.length >= MAX_PALAVRAS) break;
  }
  return saida;
}

/**
 * Escapa um termo para dentro de um padrao `ilike`. O termo nao entra mais no
 * filtro cru: aqui so restam letras, digitos, `_`, `-` e espaco, entao virgula,
 * parentese e barra (que fecham/abrem clausula no PostgREST) ja sumiram. Os
 * curingas `%` e `*` do usuario sao neutralizados.
 */
export function termoSeguro(palavra: string): string {
  return normalizar(palavra)
    .replace(/[^a-z0-9_\- ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function termosSeguros(palavras: readonly string[]): string[] {
  const vistas = new Set<string>();
  const saida: string[] = [];
  for (const p of palavras) {
    const t = termoSeguro(p);
    if (!t) continue;
    if (vistas.has(t)) continue;
    vistas.add(t);
    saida.push(t);
  }
  return saida;
}

/**
 * Monta o `.or(...)` do PostgREST. Devolve `null` quando nao sobrou termo
 * utilizavel — o chamador deve devolver lista vazia em vez de buscar tudo.
 * `null` tambem protege contra `.or("")`, que o PostgREST aceita e que vira
 * "sem filtro nenhum".
 */
export function filtroIlike(
  colunas: readonly string[],
  palavras: readonly string[],
  operador: "ilike" | "imatch" = "ilike"
): string | null {
  const termos = termosSeguros(palavras);
  if (termos.length === 0 || colunas.length === 0) return null;
  const partes: string[] = [];
  for (const termo of termos) {
    for (const coluna of colunas) {
      partes.push(`${coluna}.${operador}.%${termo}%`);
    }
  }
  return partes.join(",");
}

/** Tabelas que a busca aceita. Lista fechada: o corpo nao escolhe tabela. */
export const TABELAS_BUSCAVEIS = ["employees", "violations", "activities"] as const;
export type TabelaBuscavel = (typeof TABELAS_BUSCAVEIS)[number];

/**
 * `tables` vinha do corpo sem validacao. `tables: ["employees", "qualquer"]`
 * nao quebrava (so era ignorado), mas `tables: "employees"` (string) fazia
 * `"employees".includes("employees")` ser verdadeiro e `"activities"` tambem —
 * a string "employeesactivities" passava nas duas. Normaliza para uma lista
 * aprovada e sem repeticao; vazio vira a lista padrao.
 */
export function normalizarTabelas(bruto: unknown): TabelaBuscavel[] {
  const pedidas: string[] = Array.isArray(bruto)
    ? bruto.filter((t): t is string => typeof t === "string")
    : typeof bruto === "string"
      ? [bruto]
      : [];
  const validas = pedidas
    .map((t) => t.trim().toLowerCase())
    .filter((t): t is TabelaBuscavel => (TABELAS_BUSCAVEIS as readonly string[]).includes(t));
  const unicas = [...new Set(validas)];
  return unicas.length > 0 ? unicas : [...TABELAS_BUSCAVEIS];
}

/**
 * `maxResults` vinha do corpo sem validacao: `"abc"` virava `NaN` e
 * `.limit(NaN)` derrubava a consulta; `0` devolvia nada sem explicar; `1e9`
 * pedia a tabela inteira. Agora tem piso, teto e padrao.
 */
export function normalizarLimite(bruto: unknown): number {
  const n = typeof bruto === "number" ? bruto : Number.parseInt(String(bruto ?? ""), 10);
  if (!Number.isFinite(n) || n <= 0) return TETO_RESULTADOS_PADRAO;
  return Math.min(Math.trunc(n), TETO_RESULTADOS);
}

/**
 * Pontuacao de relevancia. Antes o valor base 0.1 era somado uma vez so, e o
 * `Math.min(score, 1)` fazia dois resultados diferentes empatarem em 1.0
 * quando a soma passava de 1 — o ranking perdia a ordem.
 */
export function pontuar(
  campos: ReadonlyArray<{ texto: unknown; peso: number }>,
  palavras: readonly string[]
): number {
  const termos = palavras.map(normalizar).filter(Boolean);
  if (termos.length === 0) return 0;
  let total = 0;
  let casados = 0;
  for (const palavra of termos) {
    let melhorDoTermo = 0;
    for (const campo of campos) {
      const valor = normalizar(campo.texto);
      if (!valor) continue;
      if (valor === palavra) melhorDoTermo = Math.max(melhorDoTermo, campo.peso);
      else if (valor.includes(palavra)) melhorDoTermo = Math.max(melhorDoTermo, campo.peso * 0.8);
      else if (palavra.includes(valor) && valor.length >= TAMANHO_MINIMO_PALAVRA) {
        melhorDoTermo = Math.max(melhorDoTermo, campo.peso * 0.4);
      }
    }
    if (melhorDoTermo > 0) casados++;
    total += melhorDoTermo;
  }
  // Media pelos termos ENCONTRADOS, sem bonus artificial: quem casa 5 campos
  // com 1 termo nao pode empatar com quem casa os 5 termos.
  const base = casados > 0 ? total / termos.length : 0;
  return Math.round(Math.min(base, 1) * 1000) / 1000;
}

/** Ordena por score e corta no limite, mantendo ordem estavel no empate. */
export function ranquear<T extends { score: number }>(itens: readonly T[], limite: number): T[] {
  return [...itens]
    .map((item, indice) => ({ item, indice }))
    .sort((a, b) => b.item.score - a.item.score || a.indice - b.indice)
    .slice(0, limite)
    .map((x) => x.item);
}

/** Mensagem de erro devolvida ao cliente. Erro interno nao vira corpo puro. */
export function mensagemErroPublica(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e ?? "");
  const limpa = msg.split("\n")[0].trim();
  // Mensagem do Postgres expoe nome de tabela/coluna e as vezes o filtro.
  if (/relation|column|syntax|parser|PGRST|violates/i.test(limpa)) return "query_failed";
  return limpa.slice(0, 200) || "query_failed";
}
