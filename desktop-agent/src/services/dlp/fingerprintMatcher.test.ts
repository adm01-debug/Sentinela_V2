import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  CHUNK_SIZE,
  MAX_CHUNKS,
  MIN_CHUNK_CHARS,
  chunkText,
  normalizeText,
  sha256Hex,
} from "./fingerprintMatcher";

// O desktop e o cliente precisam produzir o MESMO chunk e o MESMO hash, senao o
// match nunca acontece e o sintoma e silencioso (nenhum erro, fingerprint so
// nao batendo). Os valores abaixo sao a fonte da verdade em
// src/hooks/useDlpFingerprintsPage.ts (CHUNK_SIZE/MIN_CHUNK_CHARS/
// MAX_CHUNKS_PER_DOCUMENT, chunkText, sha256Hex).
const CLIENT_CHUNK_SIZE = 256;
const CLIENT_MIN_CHUNK_CHARS = 32;
const CLIENT_MAX_CHUNKS = 2000;

/** Reimplementa o cliente direto com Web Crypto, sem importar o hook (React). */
async function clientFingerprint(text: string): Promise<string[]> {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  const chunks: string[] = [];
  for (let i = 0; i < normalized.length; i += CLIENT_CHUNK_SIZE) {
    const slice = normalized.slice(i, i + CLIENT_CHUNK_SIZE);
    if (slice.trim().length >= CLIENT_MIN_CHUNK_CHARS) chunks.push(slice);
  }
  if (chunks.length === 0) chunks.push(normalized);
  return chunks
    .slice(0, CLIENT_MAX_CHUNKS)
    .map((c) => createHash("sha256").update(c, "utf8").digest("hex"));
}

const DOCUMENTS: Array<[string, string]> = [
  ["documento curto", "Preco confidencial: 1.234,56 por unidade."],
  [
    "documento exato de um chunk",
    "Contrato de fornecimento com clausula de exclusividade para o territorio nacional e prazo de vigenciaindeterminado.",
  ],
  ["espacos e quebras", "Linha um   com  espacos\n\n\nLinha dois\tcom tabulacao\r\nLinha tres."],
  [
    "documento longo multi-chunk",
    Array.from({ length: 400 }, (_, i) => `palavra${i} segredo${i}`).join(" "),
  ],
  ["so espacos", "   \n\t  \n   "],
  [
    "texto com acentuacao",
    "Ação judicial sigilosa requerida pelo departamento jurídico da empresa.",
  ],
];

describe("paridade cliente -> desktop", () => {
  it("constantes iguais as do cliente", () => {
    expect(CHUNK_SIZE).toBe(CLIENT_CHUNK_SIZE);
    expect(MIN_CHUNK_CHARS).toBe(CLIENT_MIN_CHUNK_CHARS);
    expect(MAX_CHUNKS).toBe(CLIENT_MAX_CHUNKS);
  });

  it("normalizeText colapsa espacos e apara pontas", () => {
    expect(normalizeText("  a   b\n\nc\t")).toBe("a b c");
  });

  for (const [name, text] of DOCUMENTS) {
    it(`hashes identicos: ${name}`, async () => {
      const desktop = chunkText(text);
      const client = await clientFingerprint(text);
      expect(desktop.length).toBe(client.length);
      const desktopHashes = desktop.map((c) => sha256Hex(c));
      expect(desktopHashes).toEqual(client);
    });
  }

  it("texto vazio nao gera chunk", () => {
    expect(chunkText("")).toEqual([]);
    // Texto so com espacos normaliza para vazio: nenhum documento e registrado.
    expect(chunkText("   \n\t  \n   ")).toEqual([]);
  });
});
