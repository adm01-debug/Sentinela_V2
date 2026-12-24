import { useMemo } from "react";
import { MousePointerClick, RotateCcw, Trash2 } from "lucide-react";
import { OsmMap, type OsmMapArea, type OsmMapMarker } from "@/components/map/OsmMap";
import { Button } from "@/components/ui/button";

export interface DrawnPoint {
  lat: number;
  lng: number;
}

export interface GeofenceMapEditorProps {
  /** Vértices já marcados, na ordem em que serão ligados. */
  points: DrawnPoint[];
  isDrawing: boolean;
  onMapClick: (lat: number, lng: number) => void;
  onRemoveLast: () => void;
  onClear: () => void;
  onToggleDrawing: () => void;
  /** Centro inicial do mapa (não muda a cada ponto, para o mapa não pular). */
  center?: { lat: number; lng: number };
}

/** Anel GeoJSON a partir dos vértices desenhados; fecha se tiver 3 ou mais. */
function toRing(points: DrawnPoint[]): number[][] {
  const ring = points.map((point) => [point.lng, point.lat]);
  if (ring.length >= 3) ring.push(ring[0]);
  return ring;
}

/**
 * Desenho do polígono da geofence no mapa.
 *
 * O `useGeofencingPage` já acumulava os pontos (`drawnPoints`) e sabia receber
 * o clique (`handleMapClick`), mas nenhuma tela consumia: o polígono só podia
 * ser digitado ou importado. Este componente liga os dois.
 */
export function GeofenceMapEditor({
  points,
  isDrawing,
  onMapClick,
  onRemoveLast,
  onClear,
  onToggleDrawing,
  center,
}: GeofenceMapEditorProps) {
  const markers = useMemo<OsmMapMarker[]>(
    () =>
      points.map((point, index) => ({
        id: `vertex-${index}`,
        label: `Vértice ${index + 1}`,
        latitude: point.lat,
        longitude: point.lng,
        tone: "default",
      })),
    [points]
  );

  const areas = useMemo<OsmMapArea[]>(() => {
    const ring = toRing(points);
    if (ring.length < 4) return [];
    return [{ id: "desenho", kind: "polygon", coordinates: ring, color: "#2563eb" }];
  }, [points]);

  const canClose = points.length >= 3;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={isDrawing ? "default" : "outline"}
          className="h-7 gap-1 text-xs"
          onClick={onToggleDrawing}
          aria-pressed={isDrawing}
        >
          <MousePointerClick className="h-3 w-3" />
          {isDrawing ? "Desenhando — clique no mapa" : "Desenhar no mapa"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-7 gap-1 text-xs"
          onClick={onRemoveLast}
          disabled={points.length === 0}
        >
          <RotateCcw className="h-3 w-3" />
          Desfazer último
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-7 gap-1 text-xs"
          onClick={onClear}
          disabled={points.length === 0}
        >
          <Trash2 className="h-3 w-3" />
          Limpar
        </Button>
        <span aria-live="polite" className="text-muted-foreground text-xs">
          {points.length === 0
            ? "Nenhum vértice marcado."
            : canClose
              ? `${points.length} vértices — perímetro fechado.`
              : `${points.length} de 3 vértices mínimos.`}
        </span>
      </div>

      <OsmMap
        markers={markers}
        areas={areas}
        onMapClick={isDrawing ? onMapClick : undefined}
        center={center ? { latitude: center.lat, longitude: center.lng } : undefined}
        forceRender
        zoom={13}
        ariaLabel="Desenho do polígono da geofence"
      />
    </div>
  );
}

export default GeofenceMapEditor;
