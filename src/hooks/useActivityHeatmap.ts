import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Dados dos heatmaps do dashboard (`ActivityHeatmap` / `CalendarHeatmap`).
 *
 * A fonte e `settings_audit_log` - a trilha oficial de auditoria, alimentada
 * pela RPC `log_settings_change` e pelos fluxos do app. `activity_logs` e a
 * segunda trilha, marcada como OBSOLETA na migration 20261127090000 e sem
 * nenhum produtor; ler dela deixava os heatmaps sempre vazios.
 *
 * O RLS de `settings_audit_log` libera SELECT apenas para admin (policy
 * "Admins can view audit log"), entao um colaborador comum recebe lista vazia
 * em vez de erro.
 */
export interface ActivityHeatmapPoint {
  day: number; // 0-6 (domingo-sabado)
  hour: number; // 0-23
  value: number;
}

export interface CalendarHeatmapPoint {
  date: string; // YYYY-MM-DD
  value: number;
}

export interface ActivityHeatmapSeries {
  hourly: ActivityHeatmapPoint[];
  daily: CalendarHeatmapPoint[];
  totalEvents: number;
}

interface AuditRow {
  created_at: string;
}

/** Fuso do app: os logs sao gravados em UTC e exibidos em Sao Paulo. */
const APP_TIME_ZONE = "America/Sao_Paulo";

function toLocalParts(iso: string): { day: number; hour: number; date: string } {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return { day: 0, hour: 0, date: "" };
  }
  const parts = new Intl.DateTimeFormat("pt-BR", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(parsed);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";

  // Dia da semana derivado da DATA local, nao do nome localizado: o pt-BR do
  // runner pode devolver "dom."/"sáb." ou o nome por extenso, e o mapa de
  // strings falhava e caia no `getDay()` do fuso do runner (UTC no CI).
  const year = Number(get("year"));
  const month = Number(get("month"));
  const dayOfMonth = Number(get("day"));
  const day = new Date(Date.UTC(year, month - 1, dayOfMonth)).getUTCDay();

  return {
    day,
    hour: Number(get("hour") ?? 0),
    date: `${get("year")}-${get("month")}-${get("day")}`,
  };
}

export function summarizeAuditRows(rows: AuditRow[]): ActivityHeatmapSeries {
  const hourlyMap = new Map<string, number>();
  const dailyMap = new Map<string, number>();

  for (const row of rows) {
    if (!row?.created_at) continue;
    const { day, hour, date } = toLocalParts(row.created_at);
    if (!date) continue;
    const hourKey = `${day}-${hour}`;
    hourlyMap.set(hourKey, (hourlyMap.get(hourKey) ?? 0) + 1);
    dailyMap.set(date, (dailyMap.get(date) ?? 0) + 1);
  }

  const hourly: ActivityHeatmapPoint[] = Array.from(hourlyMap.entries()).map(([key, value]) => {
    const [day, hour] = key.split("-").map(Number);
    return { day, hour, value };
  });

  const daily: CalendarHeatmapPoint[] = Array.from(dailyMap.entries())
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return { hourly, daily, totalEvents: rows.length };
}

export function useActivityHeatmap(days = 365) {
  return useQuery({
    queryKey: ["activity-heatmap", days],
    queryFn: async (): Promise<ActivityHeatmapSeries> => {
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from("settings_audit_log")
        .select("created_at")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(5000);

      if (error) throw error;
      return summarizeAuditRows((data ?? []) as AuditRow[]);
    },
    staleTime: 60_000,
  });
}
