import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { GeofenceMapEditor, type DrawnPoint } from "./GeofenceMapEditor";

const CENTER = { lat: -23.55, lng: -46.63 };

function renderEditor(points: DrawnPoint[], isDrawing = true) {
  const handlers = {
    onMapClick: vi.fn(),
    onRemoveLast: vi.fn(),
    onClear: vi.fn(),
    onToggleDrawing: vi.fn(),
  };
  render(<GeofenceMapEditor points={points} isDrawing={isDrawing} center={CENTER} {...handlers} />);
  return handlers;
}

describe("GeofenceMapEditor", () => {
  it("sem vertices avisa que nada foi marcado e nao deixa desfazer", () => {
    renderEditor([]);
    expect(screen.getByText("Nenhum vértice marcado.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Desfazer último/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Limpar/i })).toBeDisabled();
  });

  it("conta os vertices e avisa que faltam para fechar", () => {
    renderEditor([
      { lat: -23.55, lng: -46.63 },
      { lat: -23.56, lng: -46.64 },
    ]);
    expect(screen.getByText("2 de 3 vértices mínimos.")).toBeInTheDocument();
  });

  it("com 3 vertices informa perimetro fechado", () => {
    renderEditor([
      { lat: -23.55, lng: -46.63 },
      { lat: -23.56, lng: -46.64 },
      { lat: -23.57, lng: -46.62 },
    ]);
    expect(screen.getByText(/perímetro fechado/)).toBeInTheDocument();
  });

  it("o mapa aparece mesmo sem vertice: a cerca nova precisa ser desenhada", () => {
    renderEditor([]);
    expect(screen.getByTestId("osm-map")).toBeInTheDocument();
    expect(screen.queryByTestId("osm-map-empty")).not.toBeInTheDocument();
  });

  it("mostra o poligono so a partir do terceiro vertice", () => {
    const { unmount } = render(
      <GeofenceMapEditor
        points={[
          { lat: -23.55, lng: -46.63 },
          { lat: -23.56, lng: -46.64 },
        ]}
        isDrawing
        center={CENTER}
        onMapClick={vi.fn()}
        onRemoveLast={vi.fn()}
        onClear={vi.fn()}
        onToggleDrawing={vi.fn()}
      />
    );
    expect(screen.queryByTestId("osm-map-area")).not.toBeInTheDocument();
    unmount();

    render(
      <GeofenceMapEditor
        points={[
          { lat: -23.55, lng: -46.63 },
          { lat: -23.56, lng: -46.64 },
          { lat: -23.57, lng: -46.62 },
        ]}
        isDrawing
        center={CENTER}
        onMapClick={vi.fn()}
        onRemoveLast={vi.fn()}
        onClear={vi.fn()}
        onToggleDrawing={vi.fn()}
      />
    );
    expect(screen.getByTestId("osm-map-area")).toBeInTheDocument();
  });

  it("mostra um marcador por vertice", () => {
    renderEditor([
      { lat: -23.55, lng: -46.63 },
      { lat: -23.56, lng: -46.64 },
    ]);
    expect(screen.getAllByTestId("osm-map-marker")).toHaveLength(2);
  });

  it("fora do modo desenho o mapa nao vira crosshair", () => {
    renderEditor([], false);
    const map = screen.getByTestId("osm-map");
    expect(map.className).not.toContain("cursor-crosshair");
  });
});
