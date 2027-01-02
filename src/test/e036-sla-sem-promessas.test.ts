import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * E036/D31: o antigo SLA prometia 99,99%, telefone 24/7, credito e status.sentinela.app,
 * nada disso existe. O documento so pode ter metas internas sem numero de disponibilidade.
 */
const raiz = join(__dirname, "..", "..");
const ler = (rel: string) => readFileSync(join(raiz, rel), "utf8");

describe("SLA sem promessas que ninguem mede (E036)", () => {
  const sla = ler("docs/SLA.md");

  it("nao promete percentual de disponibilidade, 24/7, telefone, credito nem pagina de status", () => {
    expect(sla).not.toMatch(
      /99\.9|99,99|24\/7|status\.sentinela|support@sentinela|telefone de plantao|Downtime Credit|credito por queda/i
    );
    expect(sla).not.toMatch(/\|\s*Enterprise\s*\|\s*99/);
  });

  it("diz que nada foi medido e que nao ha compromisso com cliente", () => {
    expect(sla).toContain("Nada disso foi medido e nao ha compromisso com cliente");
    expect(sla).toContain("docs/MONITORING.md");
    expect(sla).toContain("30 dias de");
  });

  it("MONITORING registra o vigia externo, o que olha, quem recebe e como pausar", () => {
    const mon = ler("docs/MONITORING.md");
    expect(mon).toContain("Vigia externo (E036/D31)");
    expect(mon).toContain("sentinela-v2-promo-brindes-2027.vercel.app");
    expect(mon).toContain("/functions/v1/health-check");
    expect(mon).toContain("5 minutos");
    expect(mon).toContain("so o e-mail do dono");
    expect(mon).toContain("Como pausar");
  });
});
