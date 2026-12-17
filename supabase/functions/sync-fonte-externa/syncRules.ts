// Regras de transformacao dos dados que vem das fontes externas (Singu, DP,
// Promo Gifts) antes de entrar no Sentinela. Sao puras de proposito: rodam a
// cada linha de cada sincronizacao e nao podem depender de rede para serem
// verificadas.

/** Junta um array da origem (TEXT[]) em texto unico; null quando vazio. */
export function paraTexto(valor: unknown): string | null {
  if (!Array.isArray(valor) || valor.length === 0) return null;
  return valor.filter((v) => v != null && String(v).trim() !== "").join(", ") || null;
}

/**
 * Mascara o CPF antes de gravar: `123.456.789-01` vira `123.***.***-01`, que e
 * o suficiente para o colaborador se reconhecer e nao serve como documento.
 *
 * CPF com quantidade de digitos diferente de 11 devolve `null` em vez de
 * mascarado. E proposital: dado malformado na origem nao vira um "CPF
 * parcialmente confiavel" no Sentinela — e melhor nao ter o campo do que ter
 * um identificador errado que alguem depois usa para casar cadastro.
 */
export function mascararCpf(cpf: string | null | undefined): string | null {
  if (!cpf) return null;
  const digitos = String(cpf).replace(/\D/g, "");
  if (digitos.length !== 11) return null;
  // Documento com todos os digitos iguais tem 11 digitos mas nunca e CPF
  // real: mascarar daria a impressao de identificador confiavel.
  if (/^(\d)\1{10}$/.test(digitos)) return null;
  return `${digitos.slice(0, 3)}.***.***-${digitos.slice(9)}`;
}

/**
 * Um CPF so com digitos repetidos (`000.000.000-00`, `111...`) passa na regra
 * dos 11 digitos e nunca e um CPF real. Recebe o mesmo tratamento do
 * malformado.
 */
export function cpfPlausivel(cpf: string | null | undefined): boolean {
  if (!cpf) return false;
  const digitos = String(cpf).replace(/\D/g, "");
  if (digitos.length !== 11) return false;
  return !/^(\d)\1{10}$/.test(digitos);
}

export const FONTES_VALIDAS = ["singu", "departamento_pessoal", "promo_gifts"] as const;

export type Fonte = (typeof FONTES_VALIDAS)[number];

export function fonteValida(valor: unknown): valor is Fonte {
  return typeof valor === "string" && (FONTES_VALIDAS as readonly string[]).includes(valor);
}

/** Nome da variavel de ambiente por fonte — cada uma tem credencial propria. */
export function nomeDasVariaveis(fonte: Fonte): { url: string; key: string } {
  if (fonte === "singu") return { url: "SINGU_SUPABASE_URL", key: "SINGU_SERVICE_KEY" };
  if (fonte === "departamento_pessoal") {
    return { url: "DP_SUPABASE_URL", key: "DP_SERVICE_KEY" };
  }
  return { url: "PROMO_GIFTS_SUPABASE_URL", key: "PROMO_GIFTS_SERVICE_KEY" };
}
