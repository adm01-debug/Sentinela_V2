import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const checks = [
  {
    id: "rbac",
    name: "RBAC Configurado",
    weight: 20,
    passed: true,
    description: "Roles atribuidas",
  },
  {
    id: "mfa",
    name: "MFA Habilitado",
    weight: 20,
    passed: false,
    description: "Autenticacao multi-fator",
  },
];

vi.mock("@/hooks/useSecurityScore", () => ({
  useSecurityScore: () => ({
    score: 50,
    level: "fair",
    checks,
    passedChecks: checks.filter((c) => c.passed),
    failedChecks: checks.filter((c) => !c.passed),
    totalChecks: checks.length,
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

import { SecurityPostureCard } from "@/components/security/SecurityPostureCard";

const renderCard = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SecurityPostureCard />
    </QueryClientProvider>
  );
};

describe("SecurityPostureCard", () => {
  beforeEach(() => vi.clearAllMocks());

  it("mostra a nota e o nivel calculados", () => {
    renderCard();
    expect(screen.getByText("50")).toBeInTheDocument();
    expect(screen.getByText("Regular")).toBeInTheDocument();
  });

  it("lista os controles e aponta os pendentes", () => {
    renderCard();
    expect(screen.getByText("RBAC Configurado")).toBeInTheDocument();
    expect(screen.getByText("MFA Habilitado")).toBeInTheDocument();
    expect(screen.getByText(/1 item\(ns\) pendente/)).toBeInTheDocument();
  });
});
