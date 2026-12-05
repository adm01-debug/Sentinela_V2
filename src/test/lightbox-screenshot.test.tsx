import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ScreenshotDetailPage from "@/pages/ScreenshotDetailPage";

vi.mock("@/hooks/useScreenshots", () => ({
  useScreenshot: () => ({
    isLoading: false,
    data: {
      url: "https://exemplo.test/foto.png",
      employee_name: "Maria Souza",
      app_name: "Chrome",
      captured_at: "2026-01-05T10:00:00Z",
    },
  }),
}));

vi.mock("react-router-dom", async () => {
  const real = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...real, useParams: () => ({ id: "abc" }), useNavigate: () => vi.fn() };
});

describe("ScreenshotDetailPage", () => {
  it("abre a captura num lightbox com zoom", () => {
    render(
      <MemoryRouter>
        <ScreenshotDetailPage />
      </MemoryRouter>
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /ampliar captura de tela/i }));
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("descreve a imagem para quem nao ve a foto", () => {
    render(
      <MemoryRouter>
        <ScreenshotDetailPage />
      </MemoryRouter>
    );
    const img = screen.getByAltText(/captura de tela de maria souza/i);
    expect(img.getAttribute("src")).toBe("https://exemplo.test/foto.png");
  });
});
