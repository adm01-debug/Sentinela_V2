/**
 * Empacotador pericial do recorte de auditoria.
 *
 * O que este modulo NAO faz: imagem de disco (E01). E01 descreve um setor de
 * disco fisico; o que o Sentinela exporta e um RECORTE LOGICO da trilha de
 * auditoria. Chamar isso de E01 seria mentira pericial. O formato correto para
 * material logico e AFF4-Lite / pacote de arquivos com cadeia de hash.
 *
 * O que ele garante:
 *   * cada arquivo do pacote tem SHA-256 calculado sobre o conteudo entregue;
 *   * um `manifest.json` lista todos os arquivos com o hash e o `chain_hash`
 *     (o `manifest_hash` do selo), entao alterar um byte de qualquer arquivo
 *     deixa de bater;
 *   * `container.json` identifica o formato, a versao e a proveniencia, para o
 *     perito saber o que esta abrindo sem depender de documentacao do fabricante.
 *
 * O pacote e um ZIP — abre em qualquer sistema, sem ferramenta proprietaria.
 * O ZIP e escrito aqui mesmo (`stored`, sem compressao): sao ~60 linhas, evita
 * uma dependencia nova no bundle e mantem o pacote auditavel linha a linha.
 */

export const AFF4_LITE_VERSAO = "aff4-lite/1.0";

/** Arquivo dentro do pacote pericial. */
export interface ArquivoDoPacote {
  /** Caminho relativo dentro do pacote. */
  nome: string;
  /** Conteudo entregue ao perito. */
  conteudo: string;
  /** MIME do conteudo. */
  tipo: string;
}

export interface ContainerPericial {
  formato: string;
  versao: string;
  export_id: string;
  titulo: string;
  motivo: string;
  intervalo: { de: number; ate: number };
  registros: number;
  manifest_hash: string | null;
  criado_em: string;
  /** Por que nao e E01 — declarado no proprio pacote, nao num README. */
  justificativa_formato: string;
}

export interface EntradaManifesto {
  nome: string;
  sha256: string;
  bytes: number;
  tipo: string;
}

export interface ManifestoPericial {
  formato: string;
  gerado_em: string;
  export_id: string;
  manifest_hash: string | null;
  /** Hash SHA-256 do conteudo de cada arquivo, em hex minusculo. */
  arquivos: EntradaManifesto[];
  /** SHA-256 canonico de todos os hashes, na ordem do nome. */
  digest_do_conjunto: string;
}

/**
 * SHA-256 em hex. Usa WebCrypto (`crypto.subtle`), presente no navegador e no
 * Deno/Node 22 — os ambientes onde o pacote pode ser montado.
 */
export async function sha256Hex(texto: string): Promise<string> {
  const bytes = new TextEncoder().encode(texto);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Digest do conjunto: concatena `nome:sha256` em ordem alfabetica e tira o
 * SHA-256 disso. Ordem fixa e o que permite ao perito recalcular.
 */
export function serializarDigest(arquivos: { nome: string; sha256: string }[]): string {
  return [...arquivos]
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .map((a) => `${a.nome}:${a.sha256}`)
    .join("\n");
}

export async function calcularDigestDoConjunto(
  arquivos: { nome: string; sha256: string }[]
): Promise<string> {
  return sha256Hex(serializarDigest(arquivos));
}

/** Monta o `container.json` declarando o que e o pacote. */
export function montarContainer(input: {
  exportId: string;
  titulo: string;
  motivo: string;
  de: number;
  ate: number;
  registros: number;
  manifestHash: string | null;
  agora: Date;
}): ContainerPericial {
  return {
    formato: AFF4_LITE_VERSAO,
    versao: "1.0",
    export_id: input.exportId,
    titulo: input.titulo,
    motivo: input.motivo,
    intervalo: { de: input.de, ate: input.ate },
    registros: input.registros,
    manifest_hash: input.manifestHash,
    criado_em: input.agora.toISOString(),
    justificativa_formato:
      "Pacote logico de trilha de auditoria, nao imagem de disco. E01 descreve setor " +
      "de disco fisico e nao se aplica a registros de aplicacao; AFF4-Lite foi usado " +
      "porque preserva a cadeia de hash sobre material logico e abre sem ferramenta " +
      "proprietaria. A cadeia original e reconferivel pelo manifesto.",
  };
}

/**
 * Monta o pacote completo. O `manifest.json` e montado por ULTIMO, depois dos
 * outros arquivos, porque ele precisa conter o hash deles.
 */
export async function montarPacotePericial(input: {
  container: ContainerPericial;
  manifestoTexto: string;
  evidencias: string;
  agora: Date;
}): Promise<{ arquivos: ArquivoDoPacote[]; manifesto: ManifestoPericial }> {
  const brutos: ArquivoDoPacote[] = [
    {
      nome: "container.json",
      conteudo: JSON.stringify(input.container, null, 2),
      tipo: "application/json",
    },
    {
      nome: "manifesto.txt",
      conteudo: input.manifestoTexto,
      tipo: "text/plain; charset=utf-8",
    },
    {
      nome: "evidencias.json",
      conteudo: input.evidencias,
      tipo: "application/json",
    },
  ];

  const comHash: EntradaManifesto[] = await Promise.all(
    brutos.map(async (a) => ({
      nome: a.nome,
      sha256: await sha256Hex(a.conteudo),
      bytes: new TextEncoder().encode(a.conteudo).length,
      tipo: a.tipo,
    }))
  );

  const digest = await calcularDigestDoConjunto(comHash);

  const manifesto: ManifestoPericial = {
    formato: AFF4_LITE_VERSAO,
    gerado_em: input.agora.toISOString(),
    export_id: input.container.export_id,
    manifest_hash: input.container.manifest_hash,
    arquivos: comHash,
    digest_do_conjunto: digest,
  };

  return {
    arquivos: [
      ...brutos,
      {
        nome: "manifest.json",
        conteudo: JSON.stringify(manifesto, null, 2),
        tipo: "application/json",
      },
    ],
    manifesto,
  };
}

/** Nome do arquivo entregue ao perito. */
export function nomeDoPacote(exportId: string, agora: Date): string {
  const data = agora.toISOString().slice(0, 10);
  return `custodia-${data}-${exportId.slice(0, 8)}.aff4.zip`;
}

// ---------------------------------------------------------------------------
// ZIP sem compressao (`stored`). Escrever a mao evita uma dependencia nova no
// bundle so para empacotar 4 arquivos de texto.
// ---------------------------------------------------------------------------

const CRC_TABELA = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

/** CRC-32 exigido pelo formato ZIP. */
export function crc32(dados: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < dados.length; i++) c = CRC_TABELA[(c ^ dados[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function cabecalhoLocal(nome: Uint8Array, dados: Uint8Array, crc: number): Uint8Array {
  const buf = new Uint8Array(30 + nome.length);
  const dv = new DataView(buf.buffer);
  dv.setUint32(0, 0x04034b50, true); // assinatura do cabecalho local
  dv.setUint16(4, 20, true); // versao necessaria
  dv.setUint16(6, 0x0800, true); // nomes em UTF-8
  dv.setUint16(8, 0, true); // metodo 0 = stored
  dv.setUint16(10, 0, true); // hora
  dv.setUint16(12, 0x21, true); // data fixa (1980-01-01)
  dv.setUint32(14, crc, true);
  dv.setUint32(18, dados.length, true);
  dv.setUint32(22, dados.length, true);
  dv.setUint16(26, nome.length, true);
  dv.setUint16(28, 0, true);
  buf.set(nome, 30);
  return buf;
}

function diretorioCentral(
  entradas: { nome: Uint8Array; crc: number; tamanho: number; offset: number }[]
): Uint8Array {
  const partes: Uint8Array[] = [];
  for (const e of entradas) {
    const buf = new Uint8Array(46 + e.nome.length);
    const dv = new DataView(buf.buffer);
    dv.setUint32(0, 0x02014b50, true); // assinatura do diretorio central
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 20, true);
    dv.setUint16(8, 0x0800, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint16(14, 0x21, true);
    dv.setUint32(16, e.crc, true);
    dv.setUint32(20, e.tamanho, true);
    dv.setUint32(24, e.tamanho, true);
    dv.setUint16(28, e.nome.length, true);
    dv.setUint16(30, 0, true);
    dv.setUint16(32, 0, true);
    dv.setUint16(34, 0, true);
    dv.setUint16(36, 0, true);
    dv.setUint32(38, 0, true);
    dv.setUint32(42, e.offset, true);
    buf.set(e.nome, 46);
    partes.push(buf);
  }
  return concatenar(partes);
}

function concatenar(partes: Uint8Array[]): Uint8Array {
  const total = partes.reduce((n, p) => n + p.length, 0);
  const saida = new Uint8Array(total);
  let offset = 0;
  for (const p of partes) {
    saida.set(p, offset);
    offset += p.length;
  }
  return saida;
}

/** Gera os bytes de um ZIP `stored` com os arquivos na ordem recebida. */
export function gerarZip(arquivos: { nome: string; conteudo: string }[]): Blob {
  const enc = new TextEncoder();
  const partes: Uint8Array[] = [];
  const entradas: { nome: Uint8Array; crc: number; tamanho: number; offset: number }[] = [];
  let offset = 0;

  for (const a of arquivos) {
    const nome = enc.encode(a.nome);
    const dados = enc.encode(a.conteudo);
    const crc = crc32(dados);
    const local = cabecalhoLocal(nome, dados, crc);
    partes.push(local, dados);
    entradas.push({ nome, crc, tamanho: dados.length, offset });
    offset += local.length + dados.length;
  }

  const dir = diretorioCentral(entradas);
  partes.push(dir);

  const fim = new Uint8Array(22);
  const dv = new DataView(fim.buffer);
  dv.setUint32(0, 0x06054b50, true); // assinatura de fim do diretorio
  dv.setUint16(8, entradas.length, true);
  dv.setUint16(10, entradas.length, true);
  dv.setUint32(12, dir.length, true);
  dv.setUint32(16, offset, true);
  partes.push(fim);

  return new Blob([concatenar(partes) as BlobPart], { type: "application/zip" });
}
