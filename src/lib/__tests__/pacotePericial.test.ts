import { webcrypto } from "node:crypto";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

// jsdom nao expoe crypto.subtle; o navegador real expoe. Mesmo padrao do
// src/test/lgpd-flow.test.ts.
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
}

import {
  calcularDigestDoConjunto,
  crc32,
  gerarZip,
  montarContainer,
  montarPacotePericial,
  nomeDoPacote,
  serializarDigest,
  sha256Hex,
  AFF4_LITE_VERSAO,
} from "@/lib/pacotePericial";

const AGORA = new Date("2026-12-23T12:00:00Z");

/** Le um ZIP `stored` gerado por nos e devolve nome -> conteudo. */
function lerZip(blob: Blob): Promise<Record<string, string>> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(leitor.error);
    leitor.onload = () => {
      const buf = new Uint8Array(leitor.result as ArrayBuffer);
      const dv = new DataView(buf.buffer);
      // Acha o fim do diretorio central.
      let fim = -1;
      for (let i = buf.length - 22; i >= 0; i--) {
        if (dv.getUint32(i, true) === 0x06054b50) {
          fim = i;
          break;
        }
      }
      if (fim < 0) return reject(new Error("sem fim de diretorio central"));
      const total = dv.getUint16(fim + 10, true);
      const inicioDir = dv.getUint32(fim + 16, true);
      const dec = new TextDecoder();
      const saida: Record<string, string> = {};
      let p = inicioDir;
      for (let n = 0; n < total; n++) {
        const comprimentoNome = dv.getUint16(p + 28, true);
        const extra = dv.getUint16(p + 30, true);
        const comentario = dv.getUint16(p + 32, true);
        const offsetLocal = dv.getUint32(p + 42, true);
        const nome = dec.decode(buf.subarray(p + 46, p + 46 + comprimentoNome));
        const tamLocal = dv.getUint16(offsetLocal + 26, true);
        const extraLocal = dv.getUint16(offsetLocal + 28, true);
        const inicioDados = offsetLocal + 30 + tamLocal + extraLocal;
        const tamanho = dv.getUint32(offsetLocal + 18, true);
        saida[nome] = dec.decode(buf.subarray(inicioDados, inicioDados + tamanho));
        p += 46 + comprimentoNome + extra + comentario;
      }
      resolve(saida);
    };
    leitor.readAsArrayBuffer(blob);
  });
}

describe("pacote pericial - hash", () => {
  it("sha256Hex bate com o vetor conhecido 'abc'", async () => {
    expect(await sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });

  it("serializarDigest ordena por nome, para o perito recalcular", () => {
    const a = serializarDigest([
      { nome: "z.txt", sha256: "aaa" },
      { nome: "a.txt", sha256: "bbb" },
    ]);
    expect(a).toBe("a.txt:bbb\nz.txt:aaa");
  });

  it("digest do conjunto muda se qualquer arquivo mudar", async () => {
    const d1 = await calcularDigestDoConjunto([{ nome: "a", sha256: "111" }]);
    const d2 = await calcularDigestDoConjunto([{ nome: "a", sha256: "112" }]);
    expect(d1).not.toBe(d2);
  });
});

describe("pacote pericial - container", () => {
  it("declara no proprio pacote por que nao e E01", () => {
    const c = montarContainer({
      exportId: "11111111-2222-3333-4444-555555555555",
      titulo: "Caso X",
      motivo: "Auditoria",
      de: 1,
      ate: 99,
      registros: 98,
      manifestHash: "abc",
      agora: AGORA,
    });
    expect(c.formato).toBe(AFF4_LITE_VERSAO);
    expect(c.justificativa_formato).toMatch(/nao imagem de disco/i);
    expect(c.intervalo).toEqual({ de: 1, ate: 99 });
  });
});

describe("pacote pericial - montagem", () => {
  it("lista os 3 arquivos de conteudo mais o manifest.json", async () => {
    const container = montarContainer({
      exportId: "11111111-2222-3333-4444-555555555555",
      titulo: "Caso X",
      motivo: "Auditoria",
      de: 1,
      ate: 2,
      registros: 2,
      manifestHash: "abc",
      agora: AGORA,
    });
    const { arquivos, manifesto } = await montarPacotePericial({
      container,
      manifestoTexto: "title=Caso X\n1|aaa\n2|bbb",
      evidencias: '[{"seq":1}]',
      agora: AGORA,
    });

    expect(arquivos.map((a) => a.nome)).toEqual([
      "container.json",
      "manifesto.txt",
      "evidencias.json",
      "manifest.json",
    ]);
    // O manifest.json cobre os outros tres, nao a si mesmo.
    expect(manifesto.arquivos).toHaveLength(3);
    expect(manifesto.arquivos.every((a) => a.sha256.length === 64)).toBe(true);
    expect(manifesto.manifest_hash).toBe("abc");
  });

  it("o hash do manifesto confere com o conteudo de fato gerado", async () => {
    const container = montarContainer({
      exportId: "11111111-2222-3333-4444-555555555555",
      titulo: "T",
      motivo: "M",
      de: 1,
      ate: 1,
      registros: 1,
      manifestHash: null,
      agora: AGORA,
    });
    const { arquivos, manifesto } = await montarPacotePericial({
      container,
      manifestoTexto: "m",
      evidencias: "e",
      agora: AGORA,
    });
    for (const entrada of manifesto.arquivos) {
      const arq = arquivos.find((a) => a.nome === entrada.nome)!;
      expect(await sha256Hex(arq.conteudo)).toBe(entrada.sha256);
    }
    const digest = await calcularDigestDoConjunto(manifesto.arquivos);
    expect(digest).toBe(manifesto.digest_do_conjunto);
  });

  it("nome do pacote tem data e id curto e extensao aff4.zip", () => {
    expect(nomeDoPacote("abcdef12-0000-0000-0000-000000000000", AGORA)).toBe(
      "custodia-2026-12-23-abcdef12.aff4.zip"
    );
  });
});

describe("pacote pericial - ZIP", () => {
  it("crc32 bate com o vetor conhecido de '123456789'", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  it("o ZIP gerado abre e devolve o conteudo original", async () => {
    const blob = gerarZip([
      { nome: "a.txt", conteudo: "conteudo A" },
      { nome: "b.json", conteudo: '{"x":1}' },
    ]);
    const lido = await lerZip(blob);
    expect(lido["a.txt"]).toBe("conteudo A");
    expect(lido["b.json"]).toBe('{"x":1}');
  });

  it("o ZIP do pacote pericial abre com os 4 arquivos", async () => {
    const container = montarContainer({
      exportId: "11111111-2222-3333-4444-555555555555",
      titulo: "Caso",
      motivo: "M",
      de: 1,
      ate: 1,
      registros: 1,
      manifestHash: "h",
      agora: AGORA,
    });
    const { arquivos } = await montarPacotePericial({
      container,
      manifestoTexto: "m",
      evidencias: "[]",
      agora: AGORA,
    });
    const lido = await lerZip(gerarZip(arquivos));
    expect(Object.keys(lido).sort()).toEqual([
      "container.json",
      "evidencias.json",
      "manifest.json",
      "manifesto.txt",
    ]);
    // O conteudo que o perito abre e o mesmo que foi hasheado.
    const manifestoLido = JSON.parse(lido["manifest.json"]);
    expect(manifestoLido.digest_do_conjunto).toHaveLength(64);
  });

  it("inflate nao e necessario: o zip e stored (sem compressao)", async () => {
    const blob = gerarZip([{ nome: "x.txt", conteudo: "abc" }]);
    const buf = new Uint8Array(await blob.arrayBuffer());
    const dv = new DataView(buf.buffer);
    expect(dv.getUint16(8, true)).toBe(0); // metodo 0 = stored
    // Sanidade: zlib existe no ambiente de teste, mas nao precisamos dele.
    expect(typeof inflateSync).toBe("function");
  });
});
