import { useMemo } from "react";
import { circleToRing } from "@/components/map/OsmMap";

interface PolygonPreviewProps {
  coordinates?: number[][];
  radius?: number;
  latitude?: number;
  longitude?: number;
  className?: string;
}

const WIDTH = 320;
const HEIGHT = 120;
const PADDING = 10;

/**
 * Previa da cerca antes de salvar. Mostra exatamente a forma que o mapa de
 * ocupacao vai desenhar depois — antes o formulario exibia apenas JSON.
 */
export function PolygonPreview({
  coordinates,
  radius,
  latitude,
  longitude,
  className,
}: PolygonPreviewProps) {
  const points = useMemo(() => {
    const ring =
      coordinates && coordinates.length >= 3
        ? coordinates
        : Number.isFinite(Number(radius)) &&
            Number(radius) > 0 &&
            Number.isFinite(Number(latitude)) &&
            Number.isFinite(Number(longitude))
          ? circleToRing(Number(latitude), Number(longitude), Number(radius))
          : [];

    const valid = ring.filter(
      (point) =>
        Array.isArray(point) &&
        point.length >= 2 &&
        Number.isFinite(Number(point[0])) &&
        Number.isFinite(Number(point[1]))
    );
    if (valid.length < 3) return null;

    const xs = valid.map((point) => Number(point[0]));
    const ys = valid.map((point) => Number(point[1]));
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = maxX - minX || 1e-9;
    const spanY = maxY - minY || 1e-9;
    const scale = Math.min((WIDTH - PADDING * 2) / spanX, (HEIGHT - PADDING * 2) / spanY);
    const offsetX = (WIDTH - spanX * scale) / 2;
    const offsetY = (HEIGHT - spanY * scale) / 2;

    return valid
      .map((point) => {
        const x = offsetX + (Number(point[0]) - minX) * scale;
        const y = HEIGHT - offsetY - (Number(point[1]) - minY) * scale;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [coordinates, radius, latitude, longitude]);

  if (!points) return null;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={className}
      role="img"
      aria-label="Previa da area da geofence"
      data-testid="polygon-preview"
    >
      <polygon
        points={points}
        className="fill-primary/15 stroke-primary"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  );
}
