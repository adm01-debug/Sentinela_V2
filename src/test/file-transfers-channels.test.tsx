import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { DETECTED_TRANSFER_CHANNELS, UNDETECTED_TRANSFER_CHANNELS } from "@/hooks/useFileTransfers";

vi.mock("@/components/layout/PageLayout", () => ({
  PageLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/hooks/useFileTransfers", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/hooks/useFileTransfers")>();
  return {
    ...real,
    useFileTransfers: () => ({
      transfers: [],
      stats: { total: 0, outboundBytes: 0, blocked: 0, flagged: 0, removableDevices: 0 },
      byChannelOverTime: [],
      topSenders: [],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    }),
  };
});

vi.mock("@/components/file-transfers/FileTransferCharts", () => ({
  FileTransferCharts: () => null,
}));

vi.mock("@/components/file-transfers/FileTransferTable", () => ({
  FileTransferTable: () => null,
}));

import FileTransfersPage from "@/pages/admin/FileTransfersPage";

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/admin/file-transfers"]}>
      <FileTransfersPage />
    </MemoryRouter>
  );
}

describe("FileTransfersPage - canais que o agente enxerga", () => {
  it("lista exatamente os quatro canais detectados", () => {
    expect([...DETECTED_TRANSFER_CHANNELS].sort()).toEqual(
      ["browser_download", "cloud_sync", "print", "usb"].sort()
    );
  });

  it("os canais nao detectados continuam no schema, so nao aparecem na tela", () => {
    for (const canal of UNDETECTED_TRANSFER_CHANNELS) {
      expect((DETECTED_TRANSFER_CHANNELS as readonly string[]).includes(canal)).toBe(false);
    }
    expect(UNDETECTED_TRANSFER_CHANNELS).toHaveLength(3);
  });

  it("avisa que upload, anexo de e-mail e pasta de rede nao sao detectados", () => {
    renderPage();
    const aviso = screen.getByTestId("canais-nao-detectados");
    expect(aviso.textContent).toContain("(upload)");
    expect(aviso.textContent).toContain("anexo de e-mail");
    expect(aviso.textContent).toContain("pasta de rede");
    expect(UNDETECTED_TRANSFER_CHANNELS).toEqual([
      "browser_upload",
      "email_attach",
      "network_share",
    ]);
  });
});
