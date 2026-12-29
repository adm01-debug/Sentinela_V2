import { useQuery } from "@tanstack/react-query";
import { Loader2, Activity, AlertCircle, Clock, Zap } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { ChartTooltipContent } from "@/components/charts/ChartTooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DataError } from "@/components/ui/DataState";
import { formatPercent } from "@/lib/utils/number";
import { formatDateTime } from "@/lib/utils/date";
import { useChartColors } from "@/hooks/useChartColors";

const EdgeFunctionDashboard = () => {
  const colors = useChartColors();
  const {
    data: logs,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["edge-function-logs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("edge_function_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      return data;
    },
    refetchInterval: 10000,
  });

  // Remove specific RPC for now and use logs data

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Sem os logs a tela mostrava "100% de sucesso" e "0 ms": o vazio passava por
  // "tudo bem".
  if (isError) {
    return (
      <div className="space-y-6 p-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Monitoramento de Edge Functions</h1>
          <p className="text-muted-foreground">Acompanhe a performance e erros em tempo real.</p>
        </div>
        <DataError
          title="Não foi possível ler os logs das edge functions"
          error={error as Error}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  // Dividir por logs.length sem checar vazio produzia NaN nos cards quando a
  // tabela nao tinha registro: a tela mostrava "NaN%" e "NaNms".
  const total = logs?.length ?? 0;
  const temDados = total > 0;
  const errorRate = temDados ? (logs!.filter((l) => l.status >= 400).length / total) * 100 : 0;
  const avgDuration = temDados
    ? logs!.reduce((acc, l) => acc + (l.duration_ms || 0), 0) / total
    : 0;
  const successRate = 100 - errorRate;

  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Monitoramento de Edge Functions</h1>
        <p className="text-muted-foreground">Acompanhe a performance e erros em tempo real.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Requisições (100)</CardTitle>
            <Activity className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{logs?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Erro</CardTitle>
            <AlertCircle className="text-destructive h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{temDados ? formatPercent(errorRate, 1) : "—"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Latência Média</CardTitle>
            <Clock className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {temDados ? `${avgDuration.toFixed(0)}ms` : "—"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {/* Era o literal "99.9%" no JSX, ao lado de tres cards reais. O que
                os logos permitem medir e a taxa de sucesso das ultimas 100
                requisicoes — nao uptime —, entao o rotulo tambem mudou. */}
            <CardTitle className="text-sm font-medium">Taxa de Sucesso</CardTitle>
            <Zap className="text-success h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {temDados ? formatPercent(successRate, 1) : "—"}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Requisições por Minuto</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={logs?.slice(0, 20).reverse()}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                <XAxis dataKey="created_at" tick={false} />
                <YAxis tick={colors.axisTick} stroke={colors.border} />
                <Tooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(l) => `Requisição: ${format(new Date(l), "dd/MM HH:mm")}`}
                      valueFormatter={(v) => `${Math.round(v)} ms`}
                    />
                  }
                />
                <Bar dataKey="duration_ms" fill={colors.primary} name="Duração (ms)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Tempo de Resposta</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={logs?.slice(0, 20).reverse()}>
                <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                <XAxis dataKey="created_at" tick={false} />
                <YAxis tick={colors.axisTick} stroke={colors.border} />
                <Tooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(l) => `Requisição: ${format(new Date(l), "dd/MM HH:mm")}`}
                      valueFormatter={(v) => `${Math.round(v)} ms`}
                    />
                  }
                />
                <Line type="monotone" dataKey="duration_ms" stroke={colors.info} name="ms" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Logs Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Função</TableHead>
                <TableHead>Status</TableHead>
                <TableHead numeric>Duração</TableHead>
                <TableHead>Request ID</TableHead>
                <TableHead>Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs?.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">{log.function_name}</TableCell>
                  <TableCell>
                    <Badge variant={log.status >= 400 ? "destructive" : "secondary"}>
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell numeric>{log.duration_ms}ms</TableCell>
                  <TableCell className="font-mono text-xs">{log.request_id}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {formatDateTime(log.created_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default EdgeFunctionDashboard;
