import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DataError } from "@/components/ui/DataState";
import { Skeleton } from "@/components/ui/skeleton";
import { getSeverityBadge } from "./TelemetryComponents";

interface TelemetryRow {
  id: string;
  operation: string;
  table_name: string | null;
  rpc_name: string | null;
  duration_ms: number;
  record_count: number | null;
  query_limit: number | null;
  query_offset: number | null;
  count_mode: string | null;
  severity: string;
  error_message: string | null;
  created_at: string;
}

interface TelemetryTableProps {
  rows: TelemetryRow[];
  isLoading: boolean;
  isError?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  formatDuration: (ms: number) => string;
  formatTime: (iso: string) => string;
}

export function TelemetryTable({
  rows,
  isLoading,
  isError,
  error,
  onRetry,
  formatDuration,
  formatTime,
}: TelemetryTableProps) {
  return (
    <Card>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : isError ? (
          <DataError title="Nao foi possivel ler a telemetria" error={error} onRetry={onRetry} />
        ) : rows.length === 0 ? (
          <div className="text-muted-foreground py-16 text-center">
            <Activity className="mx-auto mb-3 h-12 w-12 opacity-30" />
            <p className="font-medium">Nenhuma query lenta registrada</p>
            <p className="mt-1 text-sm">Isso é bom! O sistema está performando bem.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30 border-b">
                  <th className="text-muted-foreground p-3 text-left font-medium">Quando</th>
                  <th className="text-muted-foreground p-3 text-left font-medium">Operação</th>
                  <th className="text-muted-foreground p-3 text-left font-medium">Tabela/RPC</th>
                  <th className="text-muted-foreground p-3 text-right font-medium">Duração</th>
                  <th className="text-muted-foreground p-3 text-right font-medium">Records</th>
                  <th className="text-muted-foreground p-3 text-right font-medium">Limit</th>
                  <th className="text-muted-foreground p-3 text-right font-medium">Offset</th>
                  <th className="text-muted-foreground p-3 text-left font-medium">Count</th>
                  <th className="text-muted-foreground p-3 text-left font-medium">Severidade</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-border/30 hover:bg-muted/20 border-b transition-colors"
                  >
                    <td className="text-muted-foreground p-3 font-mono text-xs whitespace-nowrap">
                      {formatTime(row.created_at)}
                    </td>
                    <td className="p-3">
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {row.operation}
                      </Badge>
                    </td>
                    <td className="p-3 font-mono text-xs font-medium">
                      {row.rpc_name || row.table_name || "-"}
                    </td>
                    <td className="p-3 text-right font-mono font-bold tabular-nums">
                      <span
                        className={
                          row.duration_ms >= 8000
                            ? "text-destructive"
                            : row.duration_ms >= 3000
                              ? "text-warning"
                              : ""
                        }
                      >
                        {formatDuration(row.duration_ms)}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono text-xs tabular-nums">
                      {row.record_count ?? "-"}
                    </td>
                    <td className="text-muted-foreground p-3 text-right font-mono text-xs tabular-nums">
                      {row.query_limit ?? "-"}
                    </td>
                    <td className="text-muted-foreground p-3 text-right font-mono text-xs tabular-nums">
                      {row.query_offset ?? "-"}
                    </td>
                    <td className="text-muted-foreground p-3 text-xs">{row.count_mode || "-"}</td>
                    <td className="p-3">{getSeverityBadge(row.severity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
