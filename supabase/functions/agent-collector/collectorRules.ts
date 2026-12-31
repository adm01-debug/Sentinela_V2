/**
 * Regras puras de `agent-collector`. A edge recebe o evento de toda estacao
 * instalada, entao tudo aqui e validado antes de encostar no banco: base64 da
 * captura, cabecalho `x-agent-key` e nome do funcionario.
 */

export const MAX_CAPTURA_BYTES = 8 * 1024 * 1024;
export const MAX_CHAVE_CHARS = 200;

const BASE64_RE = /^[A-Za-z0-9+/\r\n]+={0,2}$/;

export type RecusaBase64 = "vazio" | "invalido" | "grande_demais";

export type ResultadoDecodificacao =
  { ok: true; bytes: Uint8Array } | { ok: false; motivo: RecusaBase64 };

/** Teto do texto base64 para `maxBytes`, com folga para o padding. */
export function maxBase64Length(maxBytes: number = MAX_CAPTURA_BYTES): number {
  return Math.ceil(maxBytes / 3) * 4 + 4;
}

/**
 * O `atob` anterior decodificava a string inteira numa unica alocacao e nao
 * tinha teto: uma captura 4K em JPEG (~2 MB) virava ~2,7 MB de base64 e o
 * `Uint8Array.from(binario, fn)` montava um array JS de 2,7 milhoes de posicoes
 * antes de copiar para o buffer do storage. Estourava memoria e o evento
 * voltava 500.
 */
export function decodificarCaptura(
  valor: unknown,
  maxBytes: number = MAX_CAPTURA_BYTES
): ResultadoDecodificacao {
  if (typeof valor !== "string" || valor.length === 0) return { ok: false, motivo: "vazio" };
  if (valor.length > maxBase64Length(maxBytes)) return { ok: false, motivo: "grande_demais" };
  if (!BASE64_RE.test(valor)) return { ok: false, motivo: "invalido" };

  let binario: string;
  try {
    binario = atob(valor.replace(/[\r\n]/g, ""));
  } catch {
    return { ok: false, motivo: "invalido" };
  }

  if (binario.length === 0) return { ok: false, motivo: "vazio" };
  if (binario.length > maxBytes) return { ok: false, motivo: "grande_demais" };

  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);

  return { ok: true, bytes };
}

export function statusDaRecusa(motivo: RecusaBase64): number {
  return motivo === "invalido" ? 422 : motivo === "vazio" ? 422 : 413;
}

/**
 * O agente envia JPEG (`nativeImage.toJPEG`), mas a edge gravava tudo como
 * `image/jpeg` sem olhar o conteudo. Quando o `privacy_mode` redige a tela o
 * buffer pode vir PNG; o MIME guardado fica errado e o visualizador do painel
 * nao abre. O sniffing pelos 4 primeiros bytes resolve os dois formatos.
 */
export function mimeDaCaptura(bytes: Uint8Array): string {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46
  ) {
    return "image/webp";
  }
  return "application/octet-stream";
}

export function extensaoDoMime(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

/**
 * Caminho no bucket `violation-screenshots`. `employeeId` nulo deixava TODA
 * estacao sem funcionario vinculado na mesma pasta `unknown`, misturando
 * maquinas de empresas diferentes -- o nome do arquivo ainda e unico pelo
 * `agentKeyId`, mas a leitura por pasta ficava inutil. Cai para o id da chave.
 */
export function caminhoDaCaptura(
  employeeId: string | null | undefined,
  agentKeyId: string,
  agoraMs: number,
  extensao: string
): string {
  const pasta = employeeId && employeeId.length > 0 ? employeeId : `chave-${agentKeyId}`;
  return `${pasta}/${agenteSegmento(agentKeyId)}/${agoraMs}.${extensao}`;
}

function agenteSegmento(id: string): string {
  return id.replace(/[^A-Za-z0-9-]/g, "");
}

/**
 * Chave do cabecalho `x-agent-key`. O `agentKey` ia cru para o `.eq()`: espaco
 * acidental no fim (comum ao colar a chave) derrubava o agente com 403 e
 * `\u0000` fazia o PostgREST responder 400 antes da autenticacao.
 */
export function chaveDoAgente(valor: string | null): string | null {
  if (typeof valor !== "string") return null;
  const limpa = valor.trim();
  if (limpa.length < 8 || limpa.length > MAX_CHAVE_CHARS) return null;
  for (let i = 0; i < limpa.length; i++) {
    const c = limpa.charCodeAt(i);
    if (c < 0x21 || c > 0x7e) return null;
  }
  return limpa;
}

/**
 * O agente nao tem `employee_id`: a edge resolve por nome da empresa. A
 * resolucao usava `.single()` num `employee_name` livre -- duas pessoas
 * homonimas na mesma empresa faziam o cliente devolver erro e o `employee`
 * vinha null silenciosamente. Devolve todos e o chamador decide; aqui so
 * normalizamos para comparacao exata.
 */
export function nomeDoFuncionario(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const limpo = valor.trim();
  if (limpo.length === 0 || limpo.length > 200) return null;
  return limpo;
}

/**
 * Cota por estacao. Antes era `agent:${agentKeyId}` com 100 req/60 s e o
 * balde era compartilhado entre TODOS os tipos de evento: uma estacao com
 * captura a cada minuto mais teclado e atividade consumia o limite e passava a
 * receber 429 em rajada -- evento descartado em silencio, porque o agente so
 * registra o erro no log local.
 */
export function identificadorDeCota(
  agentKeyId: string,
  dataType: string,
  ip: string | null
): string {
  const tipo = /^[a-z_]{2,24}$/.test(dataType) ? dataType : "outro";
  const origem = ip && /^[0-9a-f.:]{3,45}$/.test(ip) ? ip : "sem-ip";
  return `agent:${agentKeyId}:${tipo}:${origem}`;
}

export function ipDoGateway(req: Request): string | null {
  const bruto =
    req.headers.get("cf-connecting-ip") ??
    req.headers.get("x-real-ip") ??
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0];
  const ip = (bruto ?? "").trim();
  return /^[0-9a-f.:]{3,45}$/.test(ip) ? ip : null;
}
