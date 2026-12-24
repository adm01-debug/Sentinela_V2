/**
 * Fonte de tiles do mapa.
 *
 * O `OsmMap` desenha com qualquer servidor de tiles raster. Enquanto o projeto
 * nao tem `MAPBOX_PUBLIC_TOKEN`, a fonte e o OSM, que e aberto e nao cobra. Com
 * o token configurado, o mapa passa a usar o Mapbox sem nenhuma mudanca no
 * componente: este modulo devolve a URL no mesmo formato `{z}/{x}/{y}`.
 */

/** Tiles raster do Mapbox "streets-v12": mesmo estilo do mapa padrao que a plataforma ja conhece. */
const MAPBOX_TILESET = "mapbox/streets-v12";
const MAPBOX_TILE_SIZE = 512;

export interface TileSource {
  /** URL no formato `...{z}/{x}/{y}...`, consumida direto pelo `OsmMap`. */
  tileUrl: string;
  /** `true` quando a fonte e o Mapbox (muda credito e atribuicao). */
  usingMapbox: boolean;
  /** Tamanho do tile em pixels na fonte. O OSM serve 256; o Mapbox, 512. */
  tileSize: number;
}

export interface TileSourceOptions {
  /** Token devolvido por `useMapboxToken`; `null` quando nao ha Mapbox configurado. */
  mapboxToken?: string | null;
}

/**
 * Resolve a fonte de tiles.
 *
 * `resolveTileSource(null)` e o caminho de hoje em producao (nenhum secret
 * Mapbox configurado) e precisa continuar funcionando: qualquer token ausente,
 * vazio ou com espaco cai no OSM em vez de gerar URL quebrada.
 */
export function resolveTileSource({ mapboxToken }: TileSourceOptions = {}): TileSource {
  const token = String(mapboxToken ?? "").trim();
  if (!token) {
    return {
      tileUrl: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      usingMapbox: false,
      tileSize: 256,
    };
  }

  return {
    tileUrl:
      `https://api.mapbox.com/styles/v1/${MAPBOX_TILESET}/tiles/${MAPBOX_TILE_SIZE}/` +
      `{z}/{x}/{y}@2x?access_token=${encodeURIComponent(token)}`,
    usingMapbox: true,
    tileSize: MAPBOX_TILE_SIZE,
  };
}
