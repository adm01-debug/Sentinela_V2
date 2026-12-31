import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * E050 (D02, resposta A): o bloqueio por pais e as chaves de VPN, proxy e Tor
 * nao tem deteccao no servidor; sairam do painel ate existir implementacao.
 */
const raiz = join(__dirname, "..", "..");
const ler = (caminho: string) => readFileSync(join(raiz, caminho), "utf8");

describe("E050 - geobloqueio fora do painel", () => {
  it("o painel de seguranca nao abre a aba de geobloqueio", () => {
    const painel = ler("src/components/security/UnifiedSecurityPanel.tsx");
    expect(painel).not.toContain("GeoBlockingManager");
    expect(painel).not.toContain('value: "geo"');
    expect(painel).not.toContain('TabsContent value="geo"');
  });

  it("os arquivos foram preservados com o aviso de retirada", () => {
    const componente = ler("src/components/security/GeoBlockingManager.tsx");
    const hook = ler("src/hooks/useGeoBlocking.ts");
    expect(componente).toContain("RETIRADO DA TELA (E050)");
    expect(hook).toContain("RETIRADO DA TELA (E050)");
    expect(hook).toContain("block_vpn");
    expect(hook).toContain("block_proxy");
    expect(hook).toContain("block_tor");
  });
});
