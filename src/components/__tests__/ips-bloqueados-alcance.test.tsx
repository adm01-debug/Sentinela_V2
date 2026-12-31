import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { createElement } from "react";

vi.mock("@/hooks/useBlockedIPs", () => ({
  useBlockedIPs: () => ({
    data: [],
    activeBlocks: [],
    inactiveBlocks: [],
    isLoading: false,
    error: null,
    blockIP: vi.fn(),
    unblockIP: vi.fn(),
    deleteBlock: vi.fn(),
    isBlocking: false,
  }),
  BlockIPInput: {},
}));

import { BlockedIPsPanel } from "@/components/BlockedIPsPanel";

describe("painel de IPs bloqueados: alcance do bloqueio", () => {
  it("diz que vale para agentes e integracoes, nao para o login no site", () => {
    render(createElement(BlockedIPsPanel));
    expect(
      screen.getByText(
        /Vale para o envio de dados dos agentes e integra\u00e7\u00f5es, n\u00e3o para o login no site\./i,
      ),
    ).toBeInTheDocument();
  });
});
