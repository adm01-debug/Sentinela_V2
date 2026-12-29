import { useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BarChart3, Loader2 } from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useAlerts, useAcknowledgeAlert, useAcknowledgeAllAlerts } from "@/hooks";
import { AlertList } from "@/components/AlertList";
import { AlertFilters } from "@/components/AlertFilters";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataError } from "@/components/ui/DataState";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useChartColors } from "@/hooks/useChartColors";
import { SEVERITY_CHART_KEY, normalizeSeverity, severityLabel } from "@/lib/severity";

export const AlertsPage = () => {
  const { t } = useTranslation();
  // Filtros vivem no endereco para sobreviver ao voltar do alerta
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => {
    const ack = searchParams.get("situacao");
    return {
      severity: searchParams.get("severidade") ?? undefined,
      acknowledged: ack === null ? undefined : ack === "true",
    };
  }, [searchParams]);
  const setFilters = useCallback(
    (next: { severity?: string; acknowledged?: boolean }) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          const put = (key: string, value?: string) => {
            if (!value || value === "all") params.delete(key);
            else params.set(key, value);
          };
          put("severidade", next.severity);
          put("situacao", next.acknowledged === undefined ? undefined : String(next.acknowledged));
          return params;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );
  const [confirmarTodos, setConfirmarTodos] = useState(false);
  const [reconhecendoId, setReconhecendoId] = useState<string | null>(null);
  const { data: alerts, isLoading, isError, error, refetch } = useAlerts(filters);
  const acknowledgeAlert = useAcknowledgeAlert();
  const acknowledgeAll = useAcknowledgeAllAlerts();
  const colors = useChartColors();

  const alertsList = useMemo(() => alerts?.data ?? [], [alerts]);
  const temFiltro = filters.severity !== undefined || filters.acknowledged !== undefined;
  const limparFiltros = () => setFilters({});

  const reconhecerUm = (id: string) => {
    setReconhecendoId(id);
    acknowledgeAlert.mutate(id, { onSettled: () => setReconhecendoId(null) });
  };

  const reconhecerTodos = () => {
    setConfirmarTodos(false);
    acknowledgeAll.mutate();
  };
  const unacknowledgedCount =
    alertsList.filter((a: { acknowledged?: boolean }) => !a.acknowledged).length || 0;

  // Severity distribution
  const severityData = useMemo(() => {
    const map: Record<string, number> = {};
    alertsList.forEach((a: { severity?: string }) => {
      const s = a.severity || "unknown";
      map[s] = (map[s] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => {
      const nivel = normalizeSeverity(name);
      return {
        name: nivel ? severityLabel(name, true) : name,
        value,
        color: nivel ? colors[SEVERITY_CHART_KEY[nivel]] : colors.accent,
      };
    });
  }, [alertsList, colors]);

  // Acknowledged vs pending
  const statusData = useMemo(() => {
    const acked = alertsList.filter((a: { acknowledged?: boolean }) => a.acknowledged).length;
    const pending = alertsList.length - acked;
    return [
      { name: "Pendentes", value: pending, color: colors.warning },
      { name: "Reconhecidos", value: acked, color: colors.success },
    ].filter((d) => d.value > 0);
  }, [alertsList, colors]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("nav.alerts")}
        description="Visualize e gerencie todos os alertas de segurança e violações de política."
        showBackButton={false}

        actions={
          unacknowledgedCount > 0 && (
            <Button
              variant="outline"
              size="icon"
              onClick={() => setConfirmarTodos(true)}
              disabled={acknowledgeAll.isPending}
              className="gap-2"
            >
              {acknowledgeAll.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Reconhecer Todos ({unacknowledgedCount})
            </Button>
          )
        }
      />

      <AlertDialog open={confirmarTodos} onOpenChange={setConfirmarTodos}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reconhecer todos os alertas pendentes?</AlertDialogTitle>
            <AlertDialogDescription>
              Inclui os que nao aparecem nesta lista. Nao da para desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={reconhecerTodos}>Reconhecer todos</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Charts — recolhidos para a lista de alertas caber na primeira tela */}
      <Collapsible defaultOpen={false} className="space-y-3">
        <AlertFilters
          filters={filters}
          onChange={setFilters}
          graficos={
            alertsList.length > 0 ? (
              <CollapsibleTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Graficos
                </Button>
              </CollapsibleTrigger>
            ) : undefined
          }
        />
        {alertsList.length > 0 && (
          <CollapsibleContent>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Alertas por Severidade</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={severityData}
                        margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: colors.muted, fontSize: 12 }}
                          stroke={colors.border}
                        />
                        <YAxis
                          tick={{ fill: colors.muted, fontSize: 12 }}
                          stroke={colors.border}
                          allowDecimals={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Bar dataKey="value" name="Alertas" radius={[4, 4, 0, 0]}>
                          {severityData.map((d, i) => (
                            <Cell key={i} fill={d.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Status dos Alertas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[160px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={65}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {statusData.map((d, i) => (
                            <Cell key={i} fill={d.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex justify-center gap-4">
                    {statusData.map((d) => (
                      <div key={d.name} className="flex items-center gap-1.5 text-xs">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: d.color }}
                        />
                        <span className="text-muted-foreground">{d.name}</span>
                        <span className="font-medium">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
                  </CollapsibleContent>
        )}
      </Collapsible>

      {isError ? (
        <DataError
          title="Não foi possível carregar os alertas"
          description={error instanceof Error ? error.message : undefined}
          onRetry={() => void refetch()}
        />
      ) : (
        <AlertList
          alerts={alertsList}
          isLoading={isLoading}
          onAcknowledge={reconhecerUm}
          acknowledgingId={reconhecendoId}
          filtered={temFiltro}
          onClearFilters={limparFiltros}
        />
      )}
    </div>
  );
};

export default AlertsPage;
