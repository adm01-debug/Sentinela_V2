import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Posicao de referencia de um funcionario dentro de uma cerca. */
export interface GeofenceOccupancyPoint {
  employeeId: string;
  deviceId: string;
  geofenceId: string;
  latitude: number;
  longitude: number;
  lastChecked: string | null;
}

interface EventLocationRow {
  employee_id: string;
  device_id: string;
  geofence_id: string;
  location: unknown;
  occurred_at: string;
}

const MAX_EVENTS = 500;

function readCoordinates(location: unknown): { latitude: number; longitude: number } | null {
  if (!location || typeof location !== "object") return null;
  const value = location as { latitude?: unknown; longitude?: unknown };
  const latitude = typeof value.latitude === "number" ? value.latitude : Number.NaN;
  const longitude = typeof value.longitude === "number" ? value.longitude : Number.NaN;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude };
}

/**
 * Occupancy vem de `geofence_states` (uma linha por funcionario/device/cerca
 * com is_inside), nao de `geofence_violations`, que so recebe violacao real e
 * por isso nao serve como mapa do time.
 *
 * geofence_states nao guarda coordenada; a ultima posicao conhecida de cada
 * par funcionario/device e lida de `geofence_events.location`.
 */
export function useGeofenceOccupancy() {
  return useQuery({
    queryKey: ["geofence_occupancy"],
    queryFn: async () => {
      const [states, events] = await Promise.all([
        supabase
          .from("geofence_states")
          .select("employee_id, device_id, geofence_id, is_inside, last_checked")
          .eq("is_inside", true)
          .limit(500),
        supabase
          .from("geofence_events")
          .select("employee_id, device_id, geofence_id, location, occurred_at")
          .not("location", "is", null)
          .order("occurred_at", { ascending: false })
          .limit(MAX_EVENTS),
      ]);

      if (states.error) throw states.error;
      if (events.error) throw events.error;

      const latest = new Map<string, { latitude: number; longitude: number }>();
      for (const row of (events.data ?? []) as EventLocationRow[]) {
        const key = `${row.employee_id}:${row.device_id}`;
        if (latest.has(key)) continue;
        const coordinates = readCoordinates(row.location);
        if (coordinates) latest.set(key, coordinates);
      }

      const byGeofence = new Map<string, GeofenceOccupancyPoint[]>();
      let withoutPosition = 0;

      for (const state of states.data ?? []) {
        const coordinates = latest.get(`${state.employee_id}:${state.device_id}`);
        if (!coordinates) {
          withoutPosition += 1;
          continue;
        }
        const point: GeofenceOccupancyPoint = {
          employeeId: state.employee_id,
          deviceId: state.device_id,
          geofenceId: state.geofence_id,
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          lastChecked: state.last_checked ?? null,
        };
        const list = byGeofence.get(point.geofenceId) ?? [];
        list.push(point);
        byGeofence.set(point.geofenceId, list);
      }

      return {
        byGeofence,
        insideCount: (states.data ?? []).length,
        withoutPosition,
      };
    },
    staleTime: 60 * 1000,
  });
}

export default useGeofenceOccupancy;
