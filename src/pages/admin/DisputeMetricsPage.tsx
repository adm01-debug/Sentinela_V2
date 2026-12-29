import { useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { format, subDays } from "date-fns";
import { AlertTriangle, CheckCircle2, Clock, Download, Gavel, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Line,
  LineChart,
  Legend,
} from "recharts";
import { StatCard } from "@/components/StatCard";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { PageLayout } from "@/components/layout/PageLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { DisputeSlaAlertsCard } from "@/components/disputes/DisputeSlaAlertsCard";
import { exportDisputeMetricsPdf } from "@/utils/disputeMetricsPdf";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useChartColors } from "@/hooks/useChartColors";
import { useDisputeMetrics, DISPUTE_SLA_HOURS } from "@/hooks/useDisputeMetrics";
import {
  DISPUTE_CATEGORY_LABEL,
  DISPUTE_STATUS_LABEL,
  type DisputeCategory,
  type DisputeStatus,
} from "@/hooks/useViolationDisputes";
import { formatHours, formatPercent } from "@/lib/utils/number";

export default function DisputeMetricsPage() {
  // Janela vivem no endereco
  const [searchParams, setSearchParams] = useSearchParams();
  const setFilterParam = useCallback(
    (key: string, value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) next.delete(key);
          else next.set(key, value);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );
  const from = searchParams.get("de") ?? format(subDays(new Date(), 30), "yyyy-MM-dd");
  const to = searchParams.get("ate") ?? format(new Date(), "yyyy-MM-dd");
  const setFrom = useCallback((v: string) => setFilterParam("de", v), [setFilterParam]);
  const setTo = useCallback((v: string) => setFilterParam("ate", v), [setFilterParam]);

  const params = useMemo(
    () => ({
      from: new Date(`${from}T00:00:00`).toISOString(),
      to: new Date(`${to}T23:59:59`).toISOString(),
    }),
    [from, to]
  );

  const { data, isLoading, isError, refetch } = useDisputeMetrics(params);
  const colors = useChartColors();

  const complianceVariant = (pct: number) =>
    pct >= 90 ? "default" : pct >= 70 ? "secondary" : "destructive";

  const statusData = useMemo(
    () =>
      data
        ? (Object.entries(data.byStatus) as [DisputeStatus, number][]).map(([k, v]) => ({
            name: DISPUTE_STATUS_LABEL[k] ?? k,
            value: v,
          }))
        : [],
    [data]
  );

  const categoryData = useMemo(
    () =>
      data
        ? Object.entries(data.byCategory).map(([k, v]) => ({
            name: DISPUTE_CATEGORY_LABEL[k as DisputeCategory] ?? k,
            value: v,
          }))
        : [],
    [data]
  );

  return (
    <PageLayout>
      <PageHeader
        title="Métricas de Contestação (SLA)"
        description={`Acompanhamento do SLA de ${DISPUTE_SLA_HOURS}h para julgamento formal de contestações LGPD.`}
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled={!data}
            onClick={() =>
              data && exportDisputeMetricsPdf({ from: params.from, to: params.to, metrics: data })
            }
          >
            <Download className="mr-2 h-4 w-4" />
            Exportar PDF
          </Button>
        }
      />

      <DisputeSlaAlertsCard />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Período</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="from">De</Label>
            <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="to">Até</Label>
            <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : isError && !data ? (
        <ErrorEmptyState
          title="Não foi possível carregar as métricas de disputa"
          errorMessage="As disputas do período não puderam ser lidas agora."
          onRetry={() => void refetch()}
        />
      ) : data ? (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <StatCard
              compact
              icon={Gavel}
              title="Total no período"
              value={data.total}
              description={`${data.pending} pendentes`}
            />
            <StatCard
              compact
              icon={TrendingUp}
              title={`Compliance ${DISPUTE_SLA_HOURS}h`}
              value={formatPercent(data.slaCompliancePct, 1)}
              badge={
                <Badge variant={complianceVariant(data.slaCompliancePct)}>
                  {data.resolvedWithinSla} on-time
                </Badge>
              }
            />
            <StatCard
              compact
              icon={Clock}
              title="Tempo médio de julgamento"
              value={data.avgResolutionHours ? formatHours(data.avgResolutionHours) : "—"}
              description={
                data.p90ResolutionHours ? `p90: ${formatHours(data.p90ResolutionHours)}` : ""
              }
            />
            <StatCard
              compact
              icon={AlertTriangle}
              title="Backlog fora de SLA"
              value={
                data.backlogAgeBuckets.find((b) => b.label === "72h-7d")!.count +
                data.backlogAgeBuckets.find((b) => b.label === ">7d")!.count
              }
              description="Pendentes > 72h"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Backlog por idade</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.backlogAgeBuckets}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                    <XAxis
                      dataKey="label"
                      stroke={colors.muted}
                      tick={{ fill: colors.muted, fontSize: 12 }}
                    />
                    <YAxis stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: colors.card,
                        border: `1px solid ${colors.border}`,
                      }}
                    />
                    <Bar dataKey="count" fill={colors.warning} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Distribuição por status</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                    <XAxis
                      dataKey="name"
                      stroke={colors.muted}
                      tick={{ fill: colors.muted, fontSize: 12 }}
                    />
                    <YAxis stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: colors.card,
                        border: `1px solid ${colors.border}`,
                      }}
                    />
                    <Bar dataKey="value" fill={colors.primary} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Categorias contestadas</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData} layout="vertical" margin={{ right: 24 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                    <XAxis
                      type="number"
                      stroke={colors.muted}
                      tick={{ fill: colors.muted, fontSize: 12 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={160}
                      stroke={colors.muted}
                      tick={{ fill: colors.muted, fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: colors.card,
                        border: `1px solid ${colors.border}`,
                      }}
                    />
                    <Bar dataKey="value" fill={colors.accent} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle2 className="text-success h-4 w-4" />
                  Linha do tempo (aberto vs julgado)
                </CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.timeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                    <XAxis
                      dataKey="date"
                      stroke={colors.muted}
                      tick={{ fill: colors.muted, fontSize: 12 }}
                      tickFormatter={(v) => format(new Date(v), "dd/MM")}
                      minTickGap={24}
                    />
                    <YAxis stroke={colors.muted} tick={{ fill: colors.muted, fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: colors.card,
                        border: `1px solid ${colors.border}`,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line
                      type="monotone"
                      dataKey="created"
                      name="Abertas"
                      stroke={colors.primary}
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="resolved"
                      name="Julgadas"
                      stroke={colors.success}
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </PageLayout>
  );
}
