import { useMemo, useState } from "react";
import { MapPin, Users } from "lucide-react";
import {
  MAPBOX_ATTRIBUTION,
  OsmMap,
  type OsmMapArea,
  type OsmMapMarker,
} from "@/components/map/OsmMap";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGeofenceEvents } from "@/hooks/useGeofenceEvents";
import { useGeofenceOccupancy } from "@/hooks/useGeofenceOccupancy";
import { useMapboxToken } from "@/hooks/useMapboxToken";
import { resolveTileSource } from "@/lib/map/tileProvider";

interface AreaOption {
  id: string;
  name: string;
  color?: string;
  /** Cerca do tipo circulo: centro + raio em metros. */
  latitude?: number | null;
  longitude?: number | null;
  radiusMeters?: number | null;
  /** Cerca do tipo poligono: anel GeoJSON [lng, lat]. */
  coordinates?: number[][] | null;
  /** Formato alternativo aceito pela API de geofences (array plano). */
  flatCoordinates?: number[][] | null;
}

interface GeofenceOccupancyMapProps {
  areas: AreaOption[];
}

function formatMoment(value: string | null) {
  if (!value) return "sem registro";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "sem registro";
  return date.toLocaleString("pt-BR");
}

/**
 * Mapa do time dentro das areas monitoradas. Mostra a ultima posicao
 * conhecida de cada funcionario que esta dentro de uma cerca — o painel
 * "Dentro agora" lista nomes, mas nao onde eles estao.
 */
export function GeofenceOccupancyMap({ areas }: GeofenceOccupancyMapProps) {
  const { inside } = useGeofenceEvents();
  const { data, isLoading, error } = useGeofenceOccupancy();
  const { token: mapboxToken } = useMapboxToken();
  const tileSource = useMemo(() => resolveTileSource({ mapboxToken }), [mapboxToken]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const markers = useMemo<OsmMapMarker[]>(() => {
    if (!data) return [];
    const nameOf = new Map(inside.map((row) => [`${row.employee_id}:${row.device_id}`, row]));
    const markersOut: OsmMapMarker[] = [];
    const seen = new Set<string>();

    for (const points of data.byGeofence.values()) {
      for (const point of points) {
        const key = `${point.employeeId}:${point.deviceId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const row = nameOf.get(key);
        markersOut.push({
          id: key,
          latitude: point.latitude,
          longitude: point.longitude,
          label: row?.employee_name ?? "Funcionario",
          description: row
            ? `${row.geofence_name} · ${formatMoment(point.lastChecked)}`
            : undefined,
          tone: "online",
        });
      }
    }
    return markersOut;
  }, [data, inside]);

  const areaSummary = useMemo(() => {
    if (!data) return [];
    return areas
      .map((area) => ({ area, count: data.byGeofence.get(area.id)?.length ?? 0 }))
      .filter((entry) => entry.count > 0)
      .sort((left, right) => right.count - left.count);
  }, [areas, data]);

  const selected = markers.find((marker) => marker.id === selectedId);

  const mapAreas = useMemo<OsmMapArea[]>(() => {
    const mapped: OsmMapArea[] = [];
    areas.forEach((area) => {
      if (area.coordinates && area.coordinates.length >= 3) {
        mapped.push({
          id: area.id,
          kind: "polygon",
          coordinates: area.coordinates,
          color: area.color,
        });
        return;
      }
      const latitude = Number(area.latitude);
      const longitude = Number(area.longitude);
      const radiusMeters = Number(area.radiusMeters);
      if (Number.isFinite(latitude) && Number.isFinite(longitude) && radiusMeters > 0) {
        mapped.push({
          id: area.id,
          kind: "circle",
          latitude,
          longitude,
          radiusMeters,
          color: area.color,
        });
      }
    });
    return mapped;
  }, [areas]);

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <MapPin className="text-primary h-4 w-4" />
            Onde esta o time agora
          </CardTitle>
          <CardDescription>
            Ultima posicao conhecida de quem esta dentro de uma area monitorada.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <Skeleton className="h-[360px] w-full" />
          ) : error ? (
            <p className="text-destructive text-sm">Nao foi possivel carregar as posicoes.</p>
          ) : markers.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Nenhuma posicao registrada para quem esta dentro das areas agora.
              {data && data.withoutPosition > 0
                ? ` ${data.withoutPosition} funcionario(s) estao dentro, mas sem evento anterior com coordenada.`
                : ""}
            </p>
          ) : (
            <>
              <OsmMap
                markers={markers}
                areas={mapAreas}
                tileUrl={tileSource.tileUrl}
                attribution={tileSource.usingMapbox ? MAPBOX_ATTRIBUTION : undefined}
                selectedId={selectedId}
                onMarkerClick={(id) => setSelectedId((current) => (current === id ? null : id))}
                ariaLabel="Mapa do time dentro das areas monitoradas"
              />
              <p aria-live="polite" className="text-muted-foreground text-sm">
                {selected
                  ? `${selected.label}${selected.description ? ` · ${selected.description}` : ""}`
                  : "Selecione um marcador para ver o funcionario."}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="text-primary h-4 w-4" />
            Ocupacao por area
          </CardTitle>
          <CardDescription>
            {data ? `${data.insideCount} pessoa(s) dentro no ultimo check.` : "Carregando..."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((index) => (
                <Skeleton key={index} className="h-8 w-full" />
              ))}
            </div>
          ) : areaSummary.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Nenhuma area com pessoas dentro no momento.
            </p>
          ) : (
            <ul className="space-y-2">
              {areaSummary.map(({ area, count }) => (
                <li key={area.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: area.color ?? "hsl(var(--primary))" }}
                    />
                    {area.name}
                  </span>
                  <Badge variant="outline">{count}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default GeofenceOccupancyMap;
