import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * E045: o painel so oferece o fator que tem servidor (o aplicativo autenticador).
 * SMS esta desligado no Auth e passkey nunca teve verificacao no servidor.
 */
const raiz = join(__dirname, "..", "..");

function ler(caminho: string): string {
  const completo = join(raiz, caminho);
  expect(existsSync(completo), `${caminho} n?o existe`).toBe(true);
  return readFileSync(completo, "utf8");
}

describe("E045 - segundo fator sem SMS e sem passkey", () => {
  it("os arquivos de SMS e passkey sairam do projeto", () => {
    for (const caminho of [
      "src/hooks/useMFAPhone.ts",
      "src/components/security/MFAPhoneEnroll.tsx",
      "src/hooks/useWebAuthn.ts",
      "src/components/security/WebAuthnSettings.tsx",
    ]) {
      expect(existsSync(join(raiz, caminho)), `${caminho} voltou`).toBe(false);
    }
  });

  it("o cadastro de 2FA so tem a aba do aplicativo autenticador", () => {
    const cadastro = ler("src/components/MFAEnroll.tsx");
    expect(cadastro).not.toContain("SMS_STEPS");
    expect(cadastro).not.toContain("TabsTrigger");
    expect(cadastro).toContain("aplicativo autenticador");
  });

  it("o painel de seguranca nao tem aba de passkeys", () => {
    const painel = ler("src/components/security/UnifiedSecurityPanel.tsx");
    expect(painel).not.toContain('value: "passkeys"');
    expect(painel).not.toContain("WebAuthnSettings");
  });
});
