import { describe, expect, it, beforeEach } from "vitest";

import {
  clearFingerprints,
  chunkText,
  hasFingerprints,
  scanForFingerprints,
  setFingerprints,
  sha256Hex,
  type Fingerprint,
} from "./fingerprintMatcher";

const SECRET = "Operacao sigilosa: compra da empresa rival por 4,2 milhoes.";

function fingerprintsFor(text: string, overrides: Partial<Fingerprint> = {}): Fingerprint[] {
  return chunkText(text).map((chunk, index, all) => ({
    id: `fp-${index}`,
    document_name: "aquisicao-2026.pdf",
    document_type: "pdf",
    chunk_hash: sha256Hex(chunk),
    chunk_index: index,
    total_chunks: all.length,
    severity: "critical",
    action: "block",
    ...overrides,
  }));
}

describe("scanForFingerprints", () => {
  beforeEach(() => clearFingerprints());

  it("sem fingerprints carregados nao detecta nada", () => {
    expect(hasFingerprints()).toBe(false);
    const result = scanForFingerprints(SECRET);
    expect(result.matched).toBe(false);
    expect(result.highestAction).toBe("none");
  });

  it("detecta o documento em texto copiado igual", () => {
    setFingerprints(fingerprintsFor(SECRET));
    const result = scanForFingerprints(SECRET);
    expect(result.matched).toBe(true);
    const match = result.matches[0];
    expect(match.document_name).toBe("aquisicao-2026.pdf");
    expect(match.action).toBe("block");
    expect(result.highestAction).toBe("block");
  });

  it("detecta o documento no meio de um texto maior", () => {
    setFingerprints(fingerprintsFor(SECRET));
    const result = scanForFingerprints(`Nota do chefe.\n\n${SECRET}\n\nFim.`);
    expect(result.matches[0]?.document_name).toBe("aquisicao-2026.pdf");
  });

  it("detecta mesmo com espacos e quebras diferentes", () => {
    setFingerprints(fingerprintsFor(SECRET));
    const result = scanForFingerprints(SECRET.replace(/ /g, "   \n  "));
    expect(result.matched).toBe(true);
  });

  it("nao detecta texto que nao veio do documento", () => {
    setFingerprints(fingerprintsFor(SECRET));
    const result = scanForFingerprints("Bom dia, segue a ata da reuniao de ontem.");
    expect(result.matched).toBe(false);
  });

  it("detecta qualquer chunk de um documento longo", () => {
    const long = Array.from({ length: 400 }, (_, i) => `palavra${i} segredo${i}`).join(" ");
    const fps = fingerprintsFor(long);
    setFingerprints(fps);
    // O ultimo chunk pode ser menor que CHUNK_SIZE: a janela precisa usar o
    // comprimento real, senao esse trecho nunca casa.
    const lastChunk = chunkText(long).at(-1)!;
    expect(scanForFingerprints(lastChunk).matched).toBe(true);
    expect(scanForFingerprints(chunkText(long)[2]).matched).toBe(true);
  });

  it("usa a acao do fingerprint, nao um valor fixo", () => {
    setFingerprints(fingerprintsFor(SECRET, { action: "alert", severity: "low" }));
    const result = scanForFingerprints(SECRET);
    expect(result.matches[0].action).toBe("alert");
    expect(result.highestAction).toBe("alert");
    expect(result.highestSeverity).toBe("low");
  });

  // O sync pode nao trazer chunk_hash_length (a coluna nao existe; a edge
  // omite o campo). Nesse caso o documento colado inteiro precisa casar do
  // mesmo jeito, senao o recurso nao funciona em producao.
  it("detecta documento sem comprimento informado", () => {
    const fps = fingerprintsFor(SECRET).map(({ chunk_hash_length: _omit, ...rest }) => rest);
    setFingerprints(fps);
    expect(scanForFingerprints(SECRET).matched).toBe(true);
    const inEmail = `Nota do chefe.\n\n${SECRET}\n\nFim.`;
    expect(scanForFingerprints(inEmail).matched).toBe(true);
  });

  it("nao expoe o texto do documento no match", () => {
    setFingerprints(fingerprintsFor(SECRET));
    const serialized = JSON.stringify(scanForFingerprints(SECRET).matches);
    // O preview mostra so o inicio do trecho, o suficiente para o usuario
    // reconhecer o documento; o restante do conteudo protegido fica de fora.
    expect(serialized).not.toContain("4,2 milhoes");
  });
});
