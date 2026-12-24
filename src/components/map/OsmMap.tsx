import { useMemo, useRef, useState } from "react";
import { MapPin, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TILE_SIZE = 256;
const VIEW_WIDTH = 640;
const VIEW_HEIGHT = 360;
const MIN_ZOOM = 3;
const MAX_ZOOM = 18;
const PAN_LIMIT = VIEW_WIDTH;

const DEFAULT_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_COPYRIGHT_URL = "https://www.openstreetmap.org/copyright";
export const OSM_ATTRIBUTION = { label: "OpenStreetMap", href: OSM_COPYRIGHT_URL } as const;
export const MAPBOX_ATTRIBUTION = {
  label: "Mapbox · OpenStreetMap",
  href: "https://www.mapbox.com/about/maps/",
} as const;

/**
 * Credito da fonte de tiles.
 *
 * O Mapbox exige o credito dele visivel quando os tiles sao dele; manter
 * "OpenStreetMap" fixo com tiles Mapbox seria violacao de licenca.
 */
export interface OsmMapAttribution {
  label: string;
  href: string;
}

export interface OsmMapMarker {
  id: string;
  latitude: number;
  longitude: number;
  label: string;
  description?: string;
  tone?: "default" | "online" | "offline" | "activity";
}

/** Area desenhada sobre o mapa: circulo (raio em metros) ou poligono (anel GeoJSON). */
export type OsmMapArea =
  | {
      id: string;
      kind: "circle";
      latitude: number;
      longitude: number;
      radiusMeters: number;
      color?: string;
    }
  | {
      id: string;
      kind: "polygon";
      /** Anel externo em [longitude, latitude] — mesmo formato do GeoJSON `coordinates[0]`. */
      coordinates: number[][];
      color?: string;
    };

interface OsmMapProps {
  markers: OsmMapMarker[];
  selectedId?: string | null;
  onMarkerClick?: (id: string) => void;
  zoom?: number;
  className?: string;
  ariaLabel?: string;
  tileUrl?: string;
  areas?: OsmMapArea[];
<<<<<<< HEAD
  /** Credito da fonte; padrao OpenStreetMap. */
  attribution?: OsmMapAttribution;
=======
  /** Clique/toque no mapa, com a coordenada geografica do ponto tocado. */
  onMapClick?: (latitude: number, longitude: number) => void;
  /**
   * Centro do mapa quando nao ha marcador nem area para enquadrar.
   *
   * Sem isso o mapa de uma cerca nova (zero vertices) caia no "nada a mostrar"
   * e nao havia como marcar o primeiro vertice.
   */
  center?: { latitude: number; longitude: number };
  /** `true` desenha o mapa mesmo sem marcador e sem area (modo desenho). */
  forceRender?: boolean;
>>>>>>> 09aff26ef (feat(geofence): editor de desenho do poligono no mapa)
}

const TONE_CLASS: Record<NonNullable<OsmMapMarker["tone"]>, string> = {
  default: "bg-primary text-primary-foreground",
  online: "bg-emerald-600 text-white",
  offline: "bg-muted-foreground text-white",
  activity: "bg-amber-500 text-white",
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function isValidCoordinate(latitude: number, longitude: number) {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -85.05112878 &&
    latitude <= 85.05112878 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/** Projecao Web Mercator (mesma usada pelos tiles do OSM). */
export function projectToWorld(latitude: number, longitude: number, zoom: number) {
  const scale = TILE_SIZE * 2 ** zoom;
  const latitudeRadians = (clamp(latitude, -85.05112878, 85.05112878) * Math.PI) / 180;
  const x = ((longitude + 180) / 360) * scale;
  const y =
    ((1 - Math.log(Math.tan(latitudeRadians) + 1 / Math.cos(latitudeRadians)) / Math.PI) / 2) *
    scale;
  return { x, y };
}

export function unprojectFromWorld(x: number, y: number, zoom: number) {
  const scale = TILE_SIZE * 2 ** zoom;
  const longitude = (x / scale) * 360 - 180;
  const latitudeRadians = Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / scale)));
  return { latitude: (latitudeRadians * 180) / Math.PI, longitude };
}

const EARTH_RADIUS_METERS = 6378137;
const CIRCLE_SEGMENTS = 64;

/**
 * Converte o raio em metros para deslocamento em graus. Usa a aproximacao
 * esferica — suficiente para raios de geofence (dezenas a milhares de metros).
 */
export function circleToRing(
  latitude: number,
  longitude: number,
  radiusMeters: number,
  segments = CIRCLE_SEGMENTS
): number[][] {
  const ring: number[][] = [];
  const latitudeRadians = (latitude * Math.PI) / 180;
  const deltaLatitude = (radiusMeters / EARTH_RADIUS_METERS) * (180 / Math.PI);
  const deltaLongitude =
    (radiusMeters / EARTH_RADIUS_METERS / Math.max(Math.cos(latitudeRadians), 1e-6)) *
    (180 / Math.PI);

  for (let step = 0; step < segments; step += 1) {
    const angle = (step / segments) * 2 * Math.PI;
    ring.push([
      longitude + deltaLongitude * Math.cos(angle),
      latitude + deltaLatitude * Math.sin(angle),
    ]);
  }
  return ring;
}

/** Anel de coordenadas de uma area, sempre no formato GeoJSON [lng, lat]. */
export function areaRing(area: OsmMapArea): number[][] {
  if (area.kind === "polygon") {
    return area.coordinates.filter(
      (point) =>
        Array.isArray(point) &&
        point.length >= 2 &&
        isValidCoordinate(Number(point[1]), Number(point[0]))
    );
  }
  if (!isValidCoordinate(area.latitude, area.longitude)) return [];
  const radius = Number(area.radiusMeters);
  if (!Number.isFinite(radius) || radius <= 0) return [];
  return circleToRing(area.latitude, area.longitude, radius);
}

/** Zoom que caberia todos os marcadores na viewport logica. */ export function fitZoom(
  markers: OsmMapMarker[]
) {
  const valid = markers.filter((marker) => isValidCoordinate(marker.latitude, marker.longitude));
  if (valid.length < 2) return 13;

  const latitudes = valid.map((marker) => marker.latitude);
  const longitudes = valid.map((marker) => marker.longitude);
  const latitudeSpan = Math.max(...latitudes) - Math.min(...latitudes);
  const longitudeSpan = Math.max(...longitudes) - Math.min(...longitudes);

  for (let zoom = MAX_ZOOM; zoom > MIN_ZOOM; zoom -= 1) {
    const topLeft = projectToWorld(Math.max(...latitudes), Math.min(...longitudes), zoom);
    const bottomRight = projectToWorld(Math.min(...latitudes), Math.max(...longitudes), zoom);
    const fitsWidth = bottomRight.x - topLeft.x <= VIEW_WIDTH * 0.8;
    const fitsHeight = bottomRight.y - topLeft.y <= VIEW_HEIGHT * 0.8;
    if (fitsWidth && fitsHeight) return zoom;
    if (latitudeSpan === 0 && longitudeSpan === 0) return zoom;
  }

  return MIN_ZOOM;
}

export function OsmMap({
  markers,
  selectedId,
  onMarkerClick,
  zoom: zoomProp,
  className,
  ariaLabel = "Mapa",
  tileUrl = DEFAULT_TILE_URL,
  areas,
<<<<<<< HEAD
  attribution = OSM_ATTRIBUTION,
=======
  onMapClick,
  center: centerProp,
  forceRender = false,
>>>>>>> 09aff26ef (feat(geofence): editor de desenho do poligono no mapa)
}: OsmMapProps) {
  const validMarkers = useMemo(
    () => markers.filter((marker) => isValidCoordinate(marker.latitude, marker.longitude)),
    [markers]
  );

  const renderedAreas = useMemo(
    () =>
      (areas ?? [])
        .map((area) => ({ area, ring: areaRing(area) }))
        .filter((entry) => entry.ring.length >= 3),
    [areas]
  );
  const hasAreas = renderedAreas.length > 0;

  const areaPoints = useMemo(
    () =>
      renderedAreas.flatMap(({ ring }) =>
        ring.map((point) => ({ latitude: point[1], longitude: point[0] }))
      ),
    [renderedAreas]
  );

  const [zoom, setZoom] = useState(
    () =>
      zoomProp ??
      fitZoom([
        ...validMarkers,
        ...areaPoints.map((point, index) => ({
          id: `area-point-${index}`,
          latitude: point.latitude,
          longitude: point.longitude,
          label: "",
        })),
      ])
  );
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; panX: number; panY: number } | null>(
    null
  );

  const center = useMemo(() => {
    if (validMarkers.length === 0 && !hasAreas) {
      // Uma cerca nova comeca onde o formulario diz, nao em Sao Paulo fixo.
      return centerProp ?? { latitude: -23.5505, longitude: -46.6333 };
    }
    const points = [
      ...validMarkers.map((marker) => ({ latitude: marker.latitude, longitude: marker.longitude })),
      ...areaPoints,
    ];
    const latitude = points.reduce((sum, point) => sum + point.latitude, 0) / points.length;
    const longitude = points.reduce((sum, point) => sum + point.longitude, 0) / points.length;
    return { latitude, longitude };
  }, [validMarkers, areaPoints, hasAreas, centerProp]);

  const layout = useMemo(() => {
    const centerWorld = projectToWorld(center.latitude, center.longitude, zoom);
    const originX = centerWorld.x - VIEW_WIDTH / 2 - pan.x;
    const originY = centerWorld.y - VIEW_HEIGHT / 2 - pan.y;

    const startTileX = Math.floor(originX / TILE_SIZE);
    const startTileY = Math.floor(originY / TILE_SIZE);
    const tileCount = 2 ** zoom;
    const tiles: Array<{ key: string; x: number; y: number; left: number; top: number }> = [];

    for (let column = 0; column * TILE_SIZE <= VIEW_WIDTH + TILE_SIZE; column += 1) {
      for (let row = 0; row * TILE_SIZE <= VIEW_HEIGHT + TILE_SIZE; row += 1) {
        const tileX = startTileX + column;
        const tileY = startTileY + row;
        if (row * TILE_SIZE - (originY - startTileY * TILE_SIZE) > VIEW_HEIGHT) continue;
        const wrappedX = ((tileX % tileCount) + tileCount) % tileCount;
        if (tileY < 0 || tileY >= tileCount) continue;
        tiles.push({
          key: `${zoom}/${wrappedX}/${tileY}`,
          x: wrappedX,
          y: tileY,
          left: tileX * TILE_SIZE - originX,
          top: tileY * TILE_SIZE - originY,
        });
      }
    }

    const positioned = validMarkers.map((marker) => {
      const world = projectToWorld(marker.latitude, marker.longitude, zoom);
      return { marker, left: world.x - originX, top: world.y - originY };
    });

    const positionedAreas = renderedAreas.map(({ area, ring }) => ({
      area,
      points: ring
        .map((point) => {
          const world = projectToWorld(point[1], point[0], zoom);
          return `${world.x - originX},${world.y - originY}`;
        })
        .join(" "),
    }));

    return { tiles, positioned, positionedAreas };
  }, [center.latitude, center.longitude, zoom, pan, validMarkers, renderedAreas]);

  const zoomBy = (delta: number) => {
    setZoom((current) => clamp(current + delta, MIN_ZOOM, MAX_ZOOM));
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    dragRef.current = { startX: event.clientX, startY: event.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const nextX = clamp(drag.panX - (event.clientX - drag.startX), -PAN_LIMIT, PAN_LIMIT);
    const nextY = clamp(drag.panY - (event.clientY - drag.startY), -PAN_LIMIT, PAN_LIMIT);
    setPan({ x: nextX, y: nextY });
  };

  /**
   * Diferenca em pixels entre apertar e soltar que ainda conta como clique.
   * Abaixo disso o usuario quis marcar um ponto; acima, arrastou o mapa.
   */
  const CLICK_TOLERANCE_PX = 4;

  const endDrag = () => {
    dragRef.current = null;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    endDrag();
    if (!drag || !onMapClick) return;
    const moved = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (moved > CLICK_TOLERANCE_PX) return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Mesma projecao do `layout`: o canto superior esquerdo em pixels e
    // `origin` do mundo, entao o ponto tocado vira mundo e depois coordenada.
    const centerWorld = projectToWorld(center.latitude, center.longitude, zoom);
    const originX = centerWorld.x - VIEW_WIDTH / 2 - pan.x;
    const originY = centerWorld.y - VIEW_HEIGHT / 2 - pan.y;
    const worldX = originX + ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH;
    const worldY = originY + ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT;
    const point = unprojectFromWorld(worldX, worldY, zoom);
    if (!isValidCoordinate(point.latitude, point.longitude)) return;
    onMapClick(point.latitude, point.longitude);
  };

  // Uma cerca sem ninguem dentro tem de aparecer: o vazio e "nada a mostrar",
  // nao "nada para desenhar".
  if (validMarkers.length === 0 && !hasAreas && !forceRender && !centerProp) {
    return (
      <div
        className={cn(
          "bg-muted/40 flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border text-center",
          className
        )}
        data-testid="osm-map-empty"
      >
        <MapPin className="text-muted-foreground h-10 w-10" aria-hidden="true" />
        <p className="text-muted-foreground text-sm">
          Nenhum ponto com localizacao para exibir no mapa.
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-muted relative aspect-video w-full touch-none overflow-hidden rounded-lg border",
        onMapClick && "cursor-crosshair",
        className
      )}
      role="application"
      aria-label={ariaLabel}
      data-testid="osm-map"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={endDrag}
    >
      {layout.tiles.map((tile) => (
        <img
          key={tile.key}
          src={tileUrl
            .replace("{z}", String(zoom))
            .replace("{x}", String(tile.x))
            .replace("{y}", String(tile.y))}
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="lazy"
          className="pointer-events-none absolute select-none"
          data-testid="osm-map-tile"
          style={{
            left: `${(tile.left / VIEW_WIDTH) * 100}%`,
            top: `${(tile.top / VIEW_HEIGHT) * 100}%`,
            width: `${(TILE_SIZE / VIEW_WIDTH) * 100}%`,
            height: `${(TILE_SIZE / VIEW_HEIGHT) * 100}%`,
          }}
        />
      ))}

      {layout.positionedAreas.map(({ area, points }) => (
        <svg
          key={area.id}
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          data-testid="osm-map-area"
        >
          <polygon
            points={points}
            fill={area.color ?? "currentColor"}
            fillOpacity={0.15}
            stroke={area.color ?? "currentColor"}
            strokeOpacity={0.8}
            strokeWidth={2}
            className={area.color ? undefined : "text-primary"}
          />
        </svg>
      ))}

      {layout.positioned.map(({ marker, left, top }) => {
        const isSelected = marker.id === selectedId;
        return (
          <button
            key={marker.id}
            type="button"
            onClick={() => onMarkerClick?.(marker.id)}
            aria-pressed={isSelected}
            aria-label={
              marker.description ? `${marker.label} - ${marker.description}` : marker.label
            }
            title={marker.description ? `${marker.label} - ${marker.description}` : marker.label}
            data-testid="osm-map-marker"
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white text-[10px] font-medium shadow-md transition-transform",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              isSelected ? "ring-primary scale-125 ring-2 ring-offset-1" : "hover:scale-110",
              TONE_CLASS[marker.tone ?? "default"],
              marker.tone === "activity" ? "h-3 w-3" : "h-5 w-5"
            )}
            style={{
              left: `${(left / VIEW_WIDTH) * 100}%`,
              top: `${(top / VIEW_HEIGHT) * 100}%`,
            }}
          />
        );
      })}

      <div className="absolute top-2 right-2 flex flex-col gap-1">
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className="h-8 w-8"
          onClick={() => zoomBy(1)}
          disabled={zoom >= MAX_ZOOM}
          aria-label="Aproximar"
        >
          <Plus className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          className="h-8 w-8"
          onClick={() => zoomBy(-1)}
          disabled={zoom <= MIN_ZOOM}
          aria-label="Afastar"
        >
          <Minus className="h-4 w-4" />
        </Button>
      </div>

      <a
        href={attribution.href}
        target="_blank"
        rel="noreferrer"
        data-testid="osm-map-attribution"
        className="bg-background/80 text-muted-foreground absolute right-1 bottom-1 rounded px-1 text-[10px] hover:underline"
      >
        {attribution.label}
      </a>
    </div>
  );
}

export default OsmMap;
