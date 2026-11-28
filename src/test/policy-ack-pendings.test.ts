import { describe, expect, it } from "vitest";
import {
  buildPendingAcks,
  buildPolicyCoverage,
  normalizePersonName,
} from "@/hooks/usePolicyAckPendings";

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

describe("buildPolicyCoverage", () => {
  const pendingResult = buildPendingAcks({
    policies,
    employees,
    acknowledgedNames: ["Jose Ataides", "Ana Paula"],
    exemptNames: [],
    signatures: [
      { policyId: "p1", employeeName: "Jose Ataides", acknowledgedAt: "2026-11-01T10:00:00Z" },
      { policyId: "p2", employeeName: "Jose Ataides", acknowledgedAt: "2026-11-02T10:00:00Z" },
      { policyId: "p1", employeeName: "Ana Paula", acknowledgedAt: "2026-11-03T10:00:00Z" },
    ],
  });

  it("agrupa quem assinou por politica, mais recente primeiro", () => {
    const coverage = buildPolicyCoverage({
      pending: pendingResult,
      policies,
      signatures: pendingResult.signatures,
    });

    const p1 = coverage.find((item) => item.policy.id === "p1");
    expect(p1?.signed.map((entry) => entry.employeeName)).toEqual(["Ana Paula", "Jose Ataides"]);
    expect(p1?.signedCount).toBe(2);
    expect(p1?.pendingCount).toBe(0);
  });

  it("conta pendentes a partir do cruzamento de aceites", () => {
    const coverage = buildPolicyCoverage({
      pending: pendingResult,
      policies,
      signatures: pendingResult.signatures,
    });

    const p2 = coverage.find((item) => item.policy.id === "p2");
    expect(p2?.pendingCount).toBe(0);
    expect(p2?.rate).toBe(100);
  });

  it("nao inventa assinatura de politica sem aceite", () => {
    const coverage = buildPolicyCoverage({
      pending: pendingResult,
      policies: [...policies, { id: "p3", name: "Politica C" }],
      signatures: pendingResult.signatures,
    });

    const p3 = coverage.find((item) => item.policy.id === "p3");
    expect(p3?.signed).toHaveLength(0);
    expect(p3?.rate).toBe(100);
  });
});
