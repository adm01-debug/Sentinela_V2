import { useState } from "react";
import { BarChart3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { format, subDays } from "date-fns";
import { useActivities } from "@/hooks/useActivities";
import { useActivitySummary } from "@/hooks/useActivitySummary";
import { useActivityHeatmap } from "@/hooks/useActivityHeatmap";
import { ActivityFilters } from "@/components/ActivityFilters";
import { ActivityChart } from "@/components/ActivityChart";
import { ActivityTable } from "@/components/ActivityTable";
import { AnomalyDetectionPanel } from "@/components/AnomalyDetectionPanel";
import { ApplicationBreakdown } from "@/components/ApplicationBreakdown";
import { ActivityHeatmap, CalendarHeatmap } from "@/components/dashboard/heatmaps";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { PageHeader } from "@/components/layout/PageHeader";
import { XlsxExportButton } from "@/components/exports/XlsxExportButton";

export const ActivitiesPage = () => {
  const { t } = useTranslation();
  const [chartsOpen, setChartsOpen] = useState(false);
  const [filters, setFilters] = useState<{
    startDate: string;
    endDate: string;
    employeeId?: string;
  }>({
    startDate: format(subDays(new Date(), 7), "yyyy-MM-dd"),
    endDate: format(new Date(), "yyyy-MM-dd"),
  });
  const { data: activities, isLoading, isError, refetch } = useActivities(filters);
  const { summary } = useActivitySummary({
    startDate: filters.startDate,
    endDate: filters.endDate,
    employeeId: filters.employeeId,
  });
  const { data: heatmap } = useActivityHeatmap();

  const hourlyData = (summary?.hourlyDistribution ?? []).map((item) => ({
    date: `${String(item.hour).padStart(2, "0")}h`,
    value: item.count,
  }));
  const appsData = (summary?.topApplications ?? []).map((app) => ({
    app: app.name,
    duration: app.count,
    percentage: app.percentage,
  }));
  const activityList = Array.isArray(activities)
    ? activities
    : (activities as { data?: unknown[] })?.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("nav.activities")}
        description="Visualize e analise todas as atividades registradas no sistema."
        showBackButton={false}
        actions={
          <XlsxExportButton
            filename="atividades"
            sheets={[
              {
                name: "Atividades",
                rows: (activityList as Array<Record<string, unknown>>).map((a) => ({ ...a })),
              },
            ]}
            disabled={activityList.length === 0}
          />
        }
      />
      <ActivityFilters filters={filters} onChange={setFilters} />

      <Collapsible open={chartsOpen} onOpenChange={setChartsOpen}>
        <div className="flex justify-end">
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              <BarChart3 className="mr-2 h-4 w-4" /> Gráficos e anomalias
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <ActivityChart data={hourlyData} />
            </div>
            <div>
              <ApplicationBreakdown data={appsData} />
            </div>
          </div>

          <TooltipProvider>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <ActivityHeatmap title="Atividade por dia e hora" data={heatmap?.hourly ?? []} />
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Atividade nos últimos 12 meses</h3>
                <CalendarHeatmap data={heatmap?.daily ?? []} />
              </div>
            </div>
          </TooltipProvider>

          <AnomalyDetectionPanel />
        </CollapsibleContent>
      </Collapsible>

      {/* Falha de carga vira ErrorEmptyState dentro do ActivityTable. */}
      <ActivityTable
        activities={activityList as Parameters<typeof ActivityTable>[0]["activities"]}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => void refetch()}
      />
    </div>
  );
};

export default ActivitiesPage;
