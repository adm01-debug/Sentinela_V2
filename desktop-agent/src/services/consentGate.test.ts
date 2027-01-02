import { describe, expect, it } from "vitest";
import { decidirGate, decidirGatePorResposta } from "./consentGate";

const linhaVigente = {
  policy_id: "pol-1",
  policy_version: "2026-12",
  consent_id: "ace-1",
  signer_name: "Ana Silva",
  accepted_at: "2027-01-01T12:00:00.000Z",
};

describe("trava de aceite da captura de tela (E112)", () => {
  it("sem politica publicada nao captura", () => {
    expect(decidirGate([])).toEqual({ permite: false, motivo: "sem_politica" });
    expect(decidirGate(null)).toEqual({ permite: false, motivo: "sem_politica" });
  });

  it("com politica mas sem aceite nao captura", () => {
    const semAceite = { ...linhaVigente, consent_id: null, accepted_at: null };
    expect(decidirGate([semAceite])).toEqual({ permite: false, motivo: "sem_aceite" });
  });

  it("com politica e aceite vigente captura com quem, quando e versao", () => {
    const d = decidirGate([linhaVigente]);
    expect(d.permite).toBe(true);
    if (d.permite) {
      expect(d.aceite.policyVersion).toBe("2026-12");
      expect(d.aceite.signerName).toBe("Ana Silva");
      expect(d.aceite.acceptedAt).toBe("2027-01-01T12:00:00.000Z");
    }
  });

  it("resposta 200 com lista vazia (recusado) nao captura", () => {
    expect(decidirGatePorResposta(200, { aceite: [] }).permite).toBe(false);
    expect(decidirGatePorResposta(200, { aceite: [linhaVigente] }).permite).toBe(true);
  });

  it("erro do servidor, 403 ou formato inesperado nao captura", () => {
    // Cobre as tres formas de erro: 5xx, 4xx e 200 sem campo `aceite`.
    const casos: Array<[number, unknown]> = [
      [503, { code: "CONSENT_CHECK_FAILED" }],
      [403, { code: "CONSENT_REQUIRED" }],
      [200, null],
      [200, {}],
    ];
    for (const [status, corpo] of casos) {
      expect(decidirGatePorResposta(status, corpo)).toEqual({
        permite: false,
        motivo: "falha_consulta",
      });
    }
  });
});
