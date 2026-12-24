import { describe, expect, it } from "vitest";
import { resolveTileSource } from "./tileProvider";

describe("resolveTileSource", () => {
  it("sem token cai no OSM, que nao cobra nem precisa de credencial", () => {
    const source = resolveTileSource({ mapboxToken: null });
    expect(source.usingMapbox).toBe(false);
    expect source(undefined);
  });
});
