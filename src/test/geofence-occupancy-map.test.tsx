import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const statesLimit = vi.fn();
const eventsLimit = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "geofence_states") {
        const builder = {
          select: () => builder,
          eq: () => builder,
          limit: statesLimit,
        };
        return builder;
      }
      const builder = {
        select: () => builder,
        not: () => builder,
        order: () => builder,
        limit: eventsLimit,
      };
      return builder;
    },
  },
}));

vi.mock("@/hooks/useGeofenceEvents", () => ({
  useGeofenceEvents: () => ({
    inside: [
      {
        employee_id: "e1",
        device_id: "d1",
        geofence_id: "g1",
        last_checked: "2026-11-28T12:00:00.000Z",
        employee_name: "Ana Souza",
        geofence_name: "Matriz",
      },
    ],
  }),
}));

import { GeofenceOccupancyMap } from "@/components/geofence/GeofenceOccupancyMap";

const renderMap = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <GeofenceOccupancyMap areas={[{ id: "g1", name: "Matriz", color: "#f00" }]} />
    </QueryClientProvider>
  );
};

describe("GeofenceOccupancyMap", () => {
  beforeEach(() => {
    statesLimit.mockReset();
    eventsLimit.mockReset();
  });

  it("plota quem esta dentro usando a ultima coordenada do evento", async () => {
    statesLimit.mockResolvedValue({
      data: [
        {
          employee_id: "e1",
          device_id: "d1",
          geofence_id: "g1",
          is_inside: true,
          last_checked: "2026-11-28T12:00:00.000Z",
        },
      ],
      error: null,
    });
    eventsLimit.mockResolvedValue({
      data: [
        {
          employee_id: "e1",
          device_id: "d1",
          geofence_id: "g1",
          location: { latitude: -23.55, longitude: -46.63 },
          occurred_at: "2026-11-28T11:59:00.000Z",
        },
      ],
      error: null,
    });

    renderMap();

    expect(await screen.findByText("1 pessoa(s) dentro no ultimo check.")).toBeTruthy();
    expect(screen.getByRole("listitem")).toBeTruthy();
    expect(screen.queryByText(/sem evento anterior com coordenada/)).toBeNull();
  });

  it("explica quando quem esta dentro nao tem coordenada registrada", async () => {
    statesLimit.mockResolvedValue({
      data: [
        {
          employee_id: "e1",
          device_id: "d1",
          geofence_id: "g1",
          is_inside: true,
          last_checked: "2026-11-28T12:00:00.000Z",
        },
      ],
      error: null,
    });
    eventsLimit.mockResolvedValue({ data: [], error: null });

    renderMap();

    expect(
      await screen.findByText(
        /1 funcionario\(s\) estao dentro, mas sem evento anterior com coordenada/
      )
    ).toBeTruthy();
  });
});
