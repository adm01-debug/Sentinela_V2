import { useMutation, useQuery } from "@tanstack/react-query";
import { Activity, CalendarClock, Loader2, Siren, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Button } from "@/components/ui/button";
import { formatHours } from "@/lib/utils/number";

interface MttrRow {
  integration_id: string;
  integration_name: string;
  recovery_events: number;
  mttr_avg_seconds: number;
  mttr_p50_seconds: number;
  mttr_p95_seconds: number;
  mttr_max_seconds: number;
}

function fmt(sec: number | null | undefined): string {
  if (!sec || sec < 0) return "—";
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) return `${Math.round(sec / 60)}min`;
  if (sec < 86400) return formatHours(sec / 3600);
  return formatHours(sec / 3600);
}

function severityForMttr(sec: number): "default" | "secondary" | "destructive" {
  if (sec < 300) return "default"; // < 5min
  if (sec < 3600) return "secondary"; // < 1h
  return "destructive";
}

export function SlackWebhookMttrCard() {
  const {
    data = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["slack-webhook-mttr"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("slack_webhook_mttr" as never)
        .select("*")
        .order("mttr_p95_seconds", { ascending: false });
      if (error) throw error;
      return (data ?? []) as MttrRow[];
    },
    refetchInterval: 60_000,
  });

  const runMonitor = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("slack-mttr-monitor", {
        body: { trigger: "manual" },
      });
      if (error) throw error;
      return data as {
        alerts?: Array<{ integration: string; severity: string }>;
        checked?: number;
      };
    },
    onSuccess: (res) => {
      const n = res.alerts?.length ?? 0;
      toast.success(
        n === 0
          ? `Verificação concluída — ${res.checked ?? 0} integrações analisadas, sem degradação.`
          : `${n} alerta(s) proativo(s) disparados no Slack.`
      );
    },
    onError: (err: Error) => toast.error(`Falha na verificação: ${err.message}`),
  });

  const sendDigest = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("slack-weekly-digest", {
        body: { trigger: "manual" },
      });
      if (error) throw error;
      return data as { dispatched?: boolean; totals?: { violations?: number } };
    },
    onSuccess: (res) =>
      toast.success(
        `Digest enviado — ${res.totals?.violations ?? 0} violações consolidadas dos últimos 7 dias.`
      ),
    onError: (err: Error) => toast.error(`Falha ao enviar digest: ${err.message}`),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2">
            <Activity className="text-primary h-5 w-5" />
            MTTR de webhooks Slack
          </CardTitle>
          <CardDescription>
            Tempo entre auto-pausa da integração e o primeiro reenvio bem-sucedido. Alertas
            proativos rodam a cada hora quando p95 ≥ 30min. Digest semanal toda segunda 09:00 UTC.
          </CardDescription>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            size="sm"
            variant="outline"
            onClick={() => sendDigest.mutate()}
            disabled={sendDigest.isPending}
          >
            {sendDigest.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <CalendarClock className="mr-2 h-4 w-4" />
            )}
            Enviar digest
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => runMonitor.mutate()}
            disabled={runMonitor.isPending}
          >
            {runMonitor.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Siren className="mr-2 h-4 w-4" />
            )}
            Verificar agora
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-muted-foreground flex items-center justify-center py-6">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Calculando…
          </div>
        ) : isError ? (
          <ErrorEmptyState
            title="Não foi possível calcular o tempo de entrega"
            errorMessage="O histórico de webhooks não pôde ser lido agora."
            onRetry={() => void refetch()}
          />
        ) : data.length === 0 ? (
          <div className="border-border text-muted-foreground rounded-md border border-dashed p-6 text-center text-sm">
            <TrendingUp className="text-success mx-auto mb-2 h-6 w-6" />
            Nenhuma auto-pausa recuperada ainda. Os dados aparecem após o primeiro replay
            bem-sucedido pós-pausa.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-border text-muted-foreground border-b text-left text-xs">
                  <th className="pr-4 pb-2">Integração</th>
                  <th className="pr-4 pb-2 text-right tabular-nums">Eventos</th>
                  <th className="pr-4 pb-2 text-right tabular-nums">Médio</th>
                  <th className="pr-4 pb-2 text-right tabular-nums">p50</th>
                  <th className="pr-4 pb-2 text-right tabular-nums">p95</th>
                  <th className="pb-2 text-right tabular-nums">Máx.</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={row.integration_id} className="border-border/50 border-b">
                    <td className="py-2 pr-4 font-medium">{row.integration_name}</td>
                    <td className="text-muted-foreground py-2 pr-4 text-right tabular-nums">
                      {row.recovery_events}
                    </td>
                    <td className="py-2 pr-4 text-right tabular-nums">
                      {fmt(row.mttr_avg_seconds)}
                    </td>
                    <td className="py-2 pr-4 text-right tabular-nums">
                      <Badge variant={severityForMttr(row.mttr_p50_seconds)}>
                        {fmt(row.mttr_p50_seconds)}
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 text-right tabular-nums">
                      <Badge variant={severityForMttr(row.mttr_p95_seconds)}>
                        {fmt(row.mttr_p95_seconds)}
                      </Badge>
                    </td>
                    <td className="text-muted-foreground py-2 text-right tabular-nums">
                      {fmt(row.mttr_max_seconds)}
                    </td>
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
