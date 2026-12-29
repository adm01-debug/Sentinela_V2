import { useEffect, useState } from "react";
import { Keyboard, Clock, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";
import { formatNumber } from "@/lib/utils/number";

interface KeystrokeLog {
  id: string;
  employee_name: string;
  device: string | null;
  app_name: string | null;
  keystrokes_count: number;
  active_time_seconds: number;
  idle_time_seconds: number;
  recorded_at: string;
}

export function KeystrokeActivityCard() {
  const [logs, setLogs] = useState<KeystrokeLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;
    const rodar = async () => {
      const { data, error } = await supabase
        .from("keystroke_logs")
        .select("*")
        .order("recorded_at", { ascending: false })
        .limit(10);

      if (cancelado) return;
      if (error) {
        logger.error("Error fetching keystroke logs:", error);
        setFalhou(true);
        setLoading(false);
        return;
      }
      setLogs(data || []);
      setFalhou(false);
      setLoading(false);
    };
    void rodar();
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const tentarNovamente = () => {
    setLoading(true);
    setFalhou(false);
    setTentativa((n) => n + 1);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Keyboard className="text-primary h-5 w-5" />
            Atividade de Teclas
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Keyboard className="text-primary h-5 w-5" />
          Atividade de Teclas
        </CardTitle>
      </CardHeader>
      <CardContent>
        {falhou && logs.length === 0 ? (
          <ErrorEmptyState
            title="Não foi possível carregar os dados"
            errorMessage="Os registros não puderam ser carregados agora."
            onRetry={tentarNovamente}
          />
        ) : logs.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center">Nenhum registro de atividade</p>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="bg-muted/50 flex items-center justify-between rounded-lg p-3"
              >
                <div className="flex-1">
                  <p className="font-medium">{log.employee_name}</p>
                  <div className="text-muted-foreground mt-1 flex items-center gap-2 text-sm">
                    <span>{log.app_name || "Sistema"}</span>
                    {log.device && (
                      <Badge variant="outline" className="text-xs">
                        {log.device}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{formatNumber(log.keystrokes_count)}</p>
                  <p className="text-muted-foreground text-xs">teclas</p>
                </div>
                <div className="ml-4 text-right">
                  <div className="flex items-center gap-1 text-sm">
                    <Clock className="h-3 w-3" />
                    <span className="text-green-500">{formatTime(log.active_time_seconds)}</span>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    idle: {formatTime(log.idle_time_seconds)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
