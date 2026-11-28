import { describe, expect, it } from "vitest";
import { buildPendingAcks, normalizePersonName } from "@/hooks/usePolicyAckPendings";

const policies = [
  { id: "p1", name: "Politica A" },
  { id: "p2", name: "Politica B" },
];

const employees = [
  { id: "e1", name: "Jose Ataides", email: "jose@empresa.com" },
  { id: "e2", name: "Ana Paula", email: null },
];

describe("normalizePersonName", () => {
  it("ignora acento, caixa e espaco nas pontas", () => {
    expect(normalizePersonName("  JOSÉ   Ataídes ")).toBe("jose ataides");
  });

  it("trata nulo como vazio", () => {
    expect(normalizePersonName(null)).toBe("");
  });
});

describe("buildPendingAcks", () => {
  it("lista quem ainda nao assinou nenhuma politica, com todas as politicas vigentes", () => {
    const result = buildPendingAcks({
      policies,
      employees,
      acknowledgedNames: ["José Ataídes"],
      exemptNames: [],
    });

    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].employee.id).toBe("e2");
    expect(result.rows[0].policies.map((p) => p.id)).toEqual(["p1", "p2"]);
    expect(result.activePoliciesCount).toBe(2);
  });

  it("nao cobra de quem tem isencao, mesmo sem aceite", () => {
    const result = buildPendingAcks({
      policies,
      employees,
      acknowledgedNames: ["Jose Ataides"],
      exemptNames: ["Ana Paula"],
    });

    expect(result.rows).toHaveLength(0);
  });

  it("nao lista ninguem quando nao ha politica ativa", () => {
    const result = buildPendingAcks({
      policies: [],
      employees,
      acknowledgedNames: [],
      exemptNames: [],
    });

    expect(result.rows).toHaveLength(0);
    expect(result.activePoliciesCount).toBe(0);
  });

  it("ignora funcionario sem nome utilizavel", () => {
    const result = buildPendingAcks({
      policies,
      employees: [{ id: "e3", name: "   ", email: null }],
      acknowledgedNames: [],
      exemptNames: [],
    });

    expect(result.rows).toHaveLength(0);
  });
});
