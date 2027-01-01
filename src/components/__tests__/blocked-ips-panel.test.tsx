import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/hooks/useBlockedIPs", () => ({
  useBlockedIPs: () => ({
    data: [],
    activeBlocks: [],
    inactiveBlocks: [],
    isLoading: false,
    blockIP: vi.fn(),
    unblockIP: vi.fn(),
    deleteBlock: vi.fn(),
    isBlocking: false,
  }),
}));

import { BlockedIPsPanel } from "@/components/BlockedIPsPanel";

describe("BlockedIPsPanel", () => {
  it("diz ate onde o bloqueio de IP vale (agentes e integracoes, nao o login)", () => {
    render(<BlockedIPsPanel />);
    expect(
      screen.getByText(/vale para o envio de dados dos agentes e integra/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/n.o bloqueia o login/i)).toBeInTheDocument();
  });
});
