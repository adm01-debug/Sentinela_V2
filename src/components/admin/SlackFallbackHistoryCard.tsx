import { useQuery } from "@tanstack/react-query";
import { MailCheck, MailX } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ErrorEmptyState } from "@/components/EmptyStates";

interface FallbackLog {
  id: string;
  created_at: string;
  status: number;
  duration_ms: number | null;
  error_message: string | null;
  payload_summary: Record<string, unknown> | null;
}

export function SlackFallbackHistoryCard() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["slack-fallback-history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("edge_function_logs")
        .select("id, created_at, status, duration_ms, error_message, payload_summary")
        .eq("function_name", "slack-notify:fallback")
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as FallbackLog[];
    },
    refetchInterval: 60_000,
  });

  const successCount = data?.filter((l) => l.status < 300).length ?? 0;
  const failCount = (data?.length ?? 0) - successCount;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MailCheck className="text-primary h-5 w-5" />
          Histórico de Fallback Resend
        </CardTitle>
        <CardDescription>
          Últimas 20 execuções do fallback por e-mail quando o Slack falha.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Badge variant="secondary" className="gap-1">
            <MailCheck className="text-success h-3 w-3" /> {successCount} entregues
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <MailX className="text-destructive h-3 w-3" /> {failCount} falhas
          </Badge>
        </div>

        {isLoading && <p className="text-muted-foreground text-sm">Carregando...</p>}
        {!isLoading && isError && (
          <ErrorEmptyState
            title="Não foi possível carregar o histórico de fallback"
            errorMessage="Os envios de fallback não puderam ser lidos agora."
            onRetry={() => void refetch()}
          />
        )}
        {!isLoading && !isError && (data?.length ?? 0) === 0 && (
          <p className="text-muted-foreground text-sm">Nenhum envio de fallback registrado.</p>
        )}

        <div className="max-h-72 space-y-2 overflow-y-auto">
          {data?.map((log) => {
            const ok = log.status < 300;
            const meta = (log.payload_summary ?? {}) as {
              fallback?: { delivered?: number; recipients?: number; reason?: string };
            };
            const fb = meta.fallback;
            return (
              <div
                key={log.id}
                className="flex items-start justify-between gap-2 rounded-md border p-2 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {ok ? (
                      <MailCheck className="text-success h-4 w-4 flex-shrink-0" />
                    ) : (
                      <MailX className="text-destructive h-4 w-4 flex-shrink-0" />
                    )}
                    <span className="font-medium">
                      {fb?.delivered ?? 0}/{fb?.recipients ?? 0} destinatários
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {fb?.reason ?? "Motivo não informado"}
                    </Badge>
                  </div>
                  {log.error_message && (
                    <p className="text-destructive mt-1 truncate text-xs">{log.error_message}</p>
                  )}
                </div>
                <span className="text-muted-foreground text-xs whitespace-nowrap">
                  {formatDistanceToNow(new Date(log.created_at), { addSuffix: true, locale: ptBR })}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
