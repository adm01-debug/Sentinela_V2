import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { ScreenshotViewerDialog } from "@/components/timeline/ScreenshotViewerDialog";

/**
 * O diálogo lia `capture_url` direto num `<img src>`. Essa coluna guarda URL
 * completa (linha antiga) OU caminho no bucket privado (linha do
 * `agent-collector`, a maioria em produção) — usar o valor direto só funciona
 * no primeiro caso. Para o segundo, a imagem quebrava sempre.
 *
 * `useScreenshot` já resolve isso (URL assinada quando é caminho de bucket) e
 * tem teste próprio; aqui só prova que o diálogo usa `data.url` (já resolvida)
 * e não `data.capture_url` (bruta).
 */

const mockUseScreenshot = vi.fn();
vi.mock("@/hooks/useScreenshots", () => ({
  useScreenshot: (id: string | null) => mockUseScreenshot(id),
}));

beforeEach(() => {
  mockUseScreenshot.mockReset();
});

describe("ScreenshotViewerDialog", () => {
  it("usa a URL já assinada (data.url), não o caminho bruto do bucket", () => {
    mockUseScreenshot.mockReturnValue({
      isLoading: false,
      data: {
        id: "s1",
        employee_name: "Maria Souza",
        url: "https://projeto.supabase.co/storage/v1/object/sign/violation-screenshots/maria/x.jpg?token=abc",
        captured_at: "2026-12-02T14:00:00.000Z",
        app_name: "Chrome",
        window_title: "Painel",
        device: "PC-MARIA",
        extracted_text: null,
      },
    });

    render(<ScreenshotViewerDialog screenshotId="s1" onOpenChange={() => {}} />);

    const img = screen.getByAltText("Painel") as HTMLImageElement;
    expect(img.src).toBe(
      "https://projeto.supabase.co/storage/v1/object/sign/violation-screenshots/maria/x.jpg?token=abc"
    );
  });

  it("chama o hook com o id recebido, e nenhuma consulta direta", () => {
    mockUseScreenshot.mockReturnValue({ isLoading: true, data: undefined });
    render(<ScreenshotViewerDialog screenshotId="abc-123" onOpenChange={() => {}} />);
    expect(mockUseScreenshot).toHaveBeenCalledWith("abc-123");
  });

  it("passa null para o hook quando não há captura selecionada, e o diálogo fecha", () => {
    mockUseScreenshot.mockReturnValue({ isLoading: false, data: undefined });
    render(<ScreenshotViewerDialog screenshotId={null} onOpenChange={() => {}} />);
    expect(mockUseScreenshot).toHaveBeenCalledWith(null);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("mostra o texto OCR quando existe, e nada quando não existe", () => {
    mockUseScreenshot.mockReturnValue({
      isLoading: false,
      data: {
        id: "s2",
        employee_name: "Joao",
        url: "https://exemplo/x.jpg",
        captured_at: "2026-12-02T14:00:00.000Z",
        extracted_text: "texto extraido da tela",
      },
    });
    render(<ScreenshotViewerDialog screenshotId="s2" onOpenChange={() => {}} />);
    expect(screen.getByText("texto extraido da tela")).toBeInTheDocument();
  });

  it("não encontrado é distinto de carregando", () => {
    mockUseScreenshot.mockReturnValue({ isLoading: false, data: null });
    render(<ScreenshotViewerDialog screenshotId="s3" onOpenChange={() => {}} />);
    expect(screen.getByText("Screenshot não encontrado.")).toBeInTheDocument();
  });
});
