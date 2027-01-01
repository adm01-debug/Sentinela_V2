import { useParams } from "react-router-dom";
import { Download, Calendar, User, FileText } from "lucide-react";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/Skeleton";
import { useReport } from "@/hooks/useReports";
import { exportAnalysisReportPdf } from "@/utils/analysisReportPdf";
import { label, REPORT_STATUS, REPORT_TYPE } from "@/constants/labels";
import { sanitizeHtml } from "@/lib/sanitizeHtml";

interface ReportData {
  id: string;
  report_type: string;
  summary: string | null;
  analysis_period_start: string | null;
  analysis_period_end: string | null;
  generated_by: string | null;
  created_at: string;
  risk_score: number | null;
  employee_name: string | null;
  insights: unknown;
  recommendations: unknown;
  raw_data: unknown;
  // Mapped fields
  name?: string;
  status?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
  createdBy?: string;
  content?: string;
}

export default function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: report, isLoading, isError, error, refetch } = useReport(id!);

  if (isLoading) return <Skeleton className="h-96" />;
  if (isError) {
    return (
      <ErrorEmptyState
        title="Não foi possível carregar o relatório"
        errorMessage={error instanceof Error ? error.message : undefined}
        onRetry={() => refetch()}
      />
    );
  }
  if (!report) return <p className="text-muted-foreground">Relatório não encontrado</p>;

  const r = report as ReportData;

  return (
    <div className="space-y-6">
      <PageHeader
        title={r.name || label(REPORT_TYPE, r.report_type)}
        showBackButton
        actions={
          <div className="flex items-center gap-2">
            <Badge variant={r.status === "completed" ? "default" : "secondary"}>
              {label(REPORT_STATUS, r.status)}
            </Badge>
            <Button size="sm" className="gap-2" onClick={() => exportAnalysisReportPdf(r)}>
              <Download className="h-4 w-4" />
              Baixar
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-4">
            <div className="text-muted-foreground flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span>Tipo</span>
            </div>
            <p className="mt-2 font-medium">{label(REPORT_TYPE, r.type || r.report_type)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-muted-foreground flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Período</span>
            </div>
            <p className="mt-2 font-medium">
              {r.startDate
                ? format(new Date(r.startDate), "dd/MM/yyyy")
                : r.analysis_period_start
                  ? format(new Date(r.analysis_period_start), "dd/MM/yyyy")
                  : "-"}
              {" - "}
              {r.endDate
                ? format(new Date(r.endDate), "dd/MM/yyyy")
                : r.analysis_period_end
                  ? format(new Date(r.analysis_period_end), "dd/MM/yyyy")
                  : "-"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-muted-foreground flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>Criado por</span>
            </div>
            <p className="mt-2 font-medium">{r.createdBy || r.generated_by || "-"}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conteúdo do Relatório</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            // contain:paint prende `position: fixed` do relatorio dentro deste quadro.
            className="prose prose-sm dark:prose-invert overflow-x-auto break-words [contain:paint]"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(r.content || r.summary || "") }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
