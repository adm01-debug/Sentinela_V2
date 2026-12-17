/**
 * Regras puras do `ocr-screenshot`. Ficam fora do `index.ts` porque cada uma
 * delas protege uma falha que hoje so apareceria em producao.
 */

/** Teto do arquivo aceito pelo provedor de visao (5 MB). */
export const MAX_IMAGEM_BYTES = 5 * 1024 * 1024;

/** Prefixo que o provedor devolve quando a imagem nao tem texto algum. */
export const SEM_TEXTO = "[NO TEXT DETECTED]";

/**
 * A imagem so pode sair do storage do proprio projeto.
 *
 * O `startsWith(`${supabaseUrl}/`)` antigo aceitava
 * `https://<projeto>.supabase.co.evil.example/...` (o atacante so precisa
 * registrar o dominio), e a edge buscava com service_role e mandava o corpo
 * para o provedor. Comparar a `origin` impede o sufixo colado.
 */
export function urlDoStoragePermitida(
  url: string,
  supabaseUrl: string,
): boolean {
  try {
    const alvo = new URL(url);
    const base = new URL(supabaseUrl);
    if (alvo.origin !== base.origin) return false;
    return alvo.protocol === "https:" || alvo.hostname === "localhost";
  } catch {
    return false;
  }
}

/**
 * `btoa(String.fromCharCode(...bytes))` estoura a pilha ("Maximum call stack
 * size exceeded") com imagem acima de ~100 KB, e toda captura de tela real
 * passa disso. Converte em blocos.
 */
export function bytesParaBase64(bytes: Uint8Array): string {
  const BLOCO = 0x8000;
  let binario = "";
  for (let i = 0; i < bytes.length; i += BLOCO) {
    binario += String.fromCharCode(...bytes.subarray(i, i + BLOCO));
  }
  return btoa(binario);
}

/** Content-Type de imagem aceito; qualquer outro vira image/png. */
export function mimeSeguro(contentType: string | null): string {
  const tipo = (contentType ?? "").split(";")[0].trim().toLowerCase();
  return /^image\/[a-z0-9.+-]+$/.test(tipo) ? tipo : "image/png";
}

export interface PalavraDetectada {
  keyword: string;
  count: number;
  positions: number[];
}

/**
 * Conta ocorrencias de cada palavra-chave, sem sobrepor (por isso o `pos +=
 * keyword.length`), ignorando maiusculas/minusculas.
 *
 * Palavra-chave vazia e descartada: `"".indexOf("")` devolve 0 sempre e o laco
 * antigo com uma linha em branco no catalogo travava a edge em loop infinito.
 */
export function detectarPalavras(
  texto: string,
  palavras: string[],
): PalavraDetectada[] {
  const achadas: PalavraDetectada[] = [];
  const alvo = texto.toLowerCase();

  for (const bruta of palavras) {
    const keyword = bruta.trim();
    if (!keyword) continue;
    const procurada = keyword.toLowerCase();
    const positions: number[] = [];
    let pos = 0;
    let encontrada = 0;
    while ((encontrada = alvo.indexOf(procurada, pos)) !== -1) {
      positions.push(encontrada);
      pos = encontrada + procurada.length;
    }
    if (positions.length > 0) {
      achadas.push({ keyword, count: positions.length, positions });
    }
  }

  return achadas;
}

/**
 * `[NO TEXT DETECTED]` e resposta legitima (imagem sem texto) e deve ser
 * gravada; lista de palavras so faz sentido quando ha texto de verdade.
 */
export function temTextoUtil(extractedText: string): boolean {
  const limpo = extractedText.trim();
  return limpo.length > 0 && limpo !== SEM_TEXTO;
}

/** Cota por chamador: service_role e um balde por usuario/agente. */
export function identificadorDeCota(
  auth: { user: { id: string } | null; isServiceRole: boolean },
  req: Request,
): string {
  if (auth.user?.id) return `user:${auth.user.id}`;
  if (auth.isServiceRole) {
    const agente = req.headers.get("x-agent-key-id")?.trim();
    return agente ? `agent:${agente}` : "service";
  }
  return "anon";
}