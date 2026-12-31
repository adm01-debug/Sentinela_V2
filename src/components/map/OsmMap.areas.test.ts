import { describe, expect, it } from "vitest";
import { areaRing, circleToRing, isValidCoordinate } from "./OsmMap";

describe("circleToRing", () => {
  it("gera um anel fechado em volta do centro com o raio pedido", () => {
    const ring = circleToRing(-23.5505, -46.6333, 500);
    expect(ring).toHaveLength(64);
    for (const [lng, lat] of ring) {
      expect(isValidCoordinate(lat, lng)).toBe(true);
    }

    const lats = ring.map(([, lat]) => lat);
    const lngs = ring.map(([lng]) => lng);
    // o deslocamento maximo deve ficar perto de 500m em graus (~0.0045 graus de latitude)
    expect(Math.max(...lats) - Math.min(...lats)).toBeGreaterThan(0.008);
    expect(Math.max(...lats) - Math.min(...lats)).toBeLessThan(0.01);
    expect(Math.max(...lngs) - Math.min(...lngs)).toBeGreaterThan(0.008);
  });

  it("respeita a quantidade de segmentos pedida", () => {
    expect(circleToRing(0, 0, 100, 8)).toHaveLength(8);
  });
});

describe("areaRing", () => {
  it("devolve o anel do poligono filtrando pontos invalidos", () => {
    const ring = areaRing({
      id: "p1",
      kind: "polygon",
      coordinates: [
        [-46.64, -23.55],
        [-46.63, -23.55],
        [-46.63, -23.54],
        [Number.NaN, 10],
      ],
    });
    expect(ring).toHaveLength(3);
  });

  it("rejeita poligono com menos de 3 vertices validos", () => {
    expect(
      areaRing({
        id: "p2",
        kind: "polygon",
        coordinates: [
          [-46.64, -23.55],
          [-46.63, -23.55],
        ],
      })
    ).toHaveLength(2);
  });

  it("devolve anel vazio para circulo sem raio", () => {
    expect(
      areaRing({ id: "c1", kind: "circle", latitude: -23.55, longitude: -46.63, radiusMeters: 0 })
    ).toHaveLength(0);
  });

  it("converte circulo valido em anel", () => {
    const ring = areaRing({
      id: "c2",
      kind: "circle",
      latitude: -23.55,
      longitude: -46.63,
      radiusMeters: 300,
    });
    expect(ring.length).toBe(64);
  });
});
