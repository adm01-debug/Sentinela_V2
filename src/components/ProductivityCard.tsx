import { useEffect, useState } from "react";
import { TrendingUp, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";

interface ProductivityLog {
  id: string;
  employee_name: string;
  device: string | null;
  productive_time_seconds: number;
  unproductive_time_seconds: number;
  neutral_time_seconds: number;
  apps_used: unknown;
  recorded_date: string;
}

export function ProductivityCard() {
  const [logs, setLogs] = useState<ProductivityLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;
    const rodar = async () => {
      const { data, error } = await supabase
        .from("productivity_logs")
        .select("*")
        .order("recorded_date", { ascending: false })
        .limit(10);

      if (cancelado) return;
      if (error) {
        logger.error("Error fetching productivity logs:", error);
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

  const getProductivityScore = (log: ProductivityLog) => {
    const total =
      log.productive_time_seconds + log.unproductive_time_seconds + log.neutral_time_seconds;
    if (total === 0) return 0;
    return Math.round((log.productive_time_seconds / total) * 100);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-destructive";
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="text-primary h-5 w-5" />
            Produtividade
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
          <TrendingUp className="text-primary h-5 w-5" />
          Produtividade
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
          <p className="text-muted-foreground py-8 text-center">Nenhum registro de produtividade</p>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => {
              const score = getProductivityScore(log);
              return (
                <div key={log.id} className="bg-muted/50 rounded-lg p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{log.employee_name}</p>
                      <p className="text-muted-foreground text-xs">
                        {new Date(log.recorded_date).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${getScoreColor(score)}`}>{score}%</p>
                      <p className="text-muted-foreground text-xs">produtivo</p>
                    </div>
                  </div>
                  <Progress value={score} className="mb-2 h-2" />
                  <div className="text-muted-foreground flex gap-4 text-xs">
                    <span className="flex items-center gap-1">
                      <span className="bg-success h-2 w-2 rounded-full" />
                      Produtivo: {formatTime(log.productive_time_seconds)}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="bg-destructive h-2 w-2 rounded-full" />
                      Improdutivo: {formatTime(log.unproductive_time_seconds)}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="bg-muted-foreground h-2 w-2 rounded-full" />
                      Neutro: {formatTime(log.neutral_time_seconds)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
