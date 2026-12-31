import { describe, expect, it } from "vitest";
import { resolveTileSource } from "./tileProvider";

const OSM_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

describe("resolveTileSource", () => {
  it("sem token cai no OSM, que nao cobra nem precisa de credencial", () => {
    const source = resolveTileSource({ mapboxToken: null });
    expect(source.usingMapbox).toBe(false);
    expect(source.tileUrl).toBe(OSM_URL);
    expect(source.tileSize).toBe(256);
  });

  it("sem argumento nenhum tambem cai no OSM", () => {
    expect(resolveTileSource().tileUrl).toBe(OSM_URL);
  });

  it("token vazio ou so espaco nao gera URL quebrada", () => {
    expect(resolveTileSource({ mapboxToken: "" }).usingMapbox).toBe(false);
    expect(resolveTileSource({ mapboxToken: "   " }).usingMapbox).toBe(false);
  });

  it("com token usa o Mapbox mantendo o formato {z}/{x}/{y} do OsmMap", () => {
    const source = resolveTileSource({ mapboxToken: "pk.abc123" });
    expect(source.usingMapbox).toBe(true);
    expect(source.tileSize).toBe(512);
    expect(source.tileUrl).toContain("api.mapbox.com");
    expect(source.tileUrl).toContain("streets-v12");
    expect(source.tileUrl).toContain("{z}/{x}/{y}");
    expect(source.tileUrl).toContain("access_token=pk.abc123");
  });

  it("token com caractere especial vai codificado, nao cru na query", () => {
    const source = resolveTileSource({ mapboxToken: "pk.a+b/c=" });
    expect(source.tileUrl).toContain("access_token=pk.a%2Bb%2Fc%3D");
    expect(source.tileUrl).not.toContain("access_token=pk.a+b/c=");
  });

  it("token com espaco em volta e aparado antes de entrar na URL", () => {
    const source = resolveTileSource({ mapboxToken: "  pk.limpo  " });
    expect(source.tileUrl).toContain("access_token=pk.limpo");
    expect(source.tileUrl).not.toContain("%20pk.limpo");
  });
});
