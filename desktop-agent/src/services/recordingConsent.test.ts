import { createHash } from "crypto";
import { describe, expect, it } from "vitest";
import {
  buildConsent,
  isConsentValid,
  RECORDING_CONSENT_TERMS,
  RECORDING_CONSENT_VERSION,
  termsHash,
} from "./recordingConsent";

describe("consentimento da gravacao de tela", () => {
  const aceito = buildConsent("Maria Souza", true) as NonNullable<
    ReturnType<typeof buildConsent>
  >;

  it("aceita quando o nome foi informado e a caixa marcada", () => {
    expect(aceito).not.toBeNull();
    expect(aceito.signerName).toBe("Maria Souza");
    expect(aceito.version).toBe(RECORDING_CONSENT_VERSION);
    expect(aceito.termsHash).toBe(termsHash());
    expect(isConsentValid(aceito)).toBe(true);
  });

  it("nao grava aceite sem caixa marcada", () => {
    expect(buildConsent("Maria Souza", false)).toBeNull();
  });

  it("nao grava aceite sem nome utilizavel", () => {
    expect(buildConsent("", true)).toBeNull();
    expect(buildConsent("  ab  ", true)).toBeNull();
  });

  it("invalida aceite sem assinante, sem hash ou de versao anterior", () => {
    expect(isConsentValid({ ...aceito, signerName: "  " })).toBe(false);
    expect(isConsentValid({ ...aceito, termsHash: "0".repeat(64) })).toBe(false);
    expect(isConsentValid({ ...aceito, version: "2025-01-antigo" })).toBe(false);
    expect(isConsentValid(undefined)).toBe(false);
  });

  it("o hash muda quando o texto do termo muda", () => {
    const esperado = createHash("sha256")
      .update(`${RECORDING_CONSENT_VERSION}\n${RECORDING_CONSENT_TERMS}`)
      .digest("hex");
    expect(termsHash()).toBe(esperado);
    expect(RECORDING_CONSENT_TERMS).toContain("7 dias");
  });
});
