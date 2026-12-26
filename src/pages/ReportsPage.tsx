import { useState } from "react";
import { AlertCircle, FileText, Loader2, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useReports } from "@/hooks/useReports";
import { Card, CardContent } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { XlsxExportButton } from "@/components/exports/XlsxExportButton";
import { ReportRunsPanel } from "@/components/reports/ReportRunsPanel";

interface ReportItem {
  id: string;
  name?: string;
  report_type?: string;
  status?: string;
  created_at?: string;
}

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendente",
  processing: "Processando",
  completed: "Concluído",
  failed: "Falhou",
};

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "outline",
  processing: "secondary",
  completed: "default",
  failed: "destructive",
};

const PAGE_SIZE = 20;

const fmtData = (iso?: string) => {
  if (!iso) return "\u2014";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "\u2014";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const ReportsPage = () => {
  const navigate = useNavigate();
  const { data: reportsData, isLoading, isError, error } = useReports();
  const [page, setPage] = useState(1);

  const reports: ReportItem[] = Array.isArray(reportsData)
    ? reportsData
    : (reportsData as { data?: ReportItem[] })?.data || [];

  const totalPages = Math.max(1, Math.ceil(reports.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = reports.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Relatórios"
        description="Gere e visualize relatórios detalhados de atividades e produtividade."
        showBackButton={false}
        actions={
          <div className="flex gap-2">
            <XlsxExportButton
              filename="relatorios"
              size="sm"
              sheets={[
                {
                  name: "Relatórios",
                  rows: reports.map((r) => ({
                    Nome: r.name || r.report_type || "Sem título",
                    Tipo: r.report_type ?? "",
                    Status: STATUS_LABEL[r.status ?? "pending"] ?? r.status ?? "",
                    "Criado em": fmtData(r.created_at),
                  })),
                },
              ]}
              disabled={reports.length === 0}
            />
            <Button onClick={() => navigate("/reports/custom")} className="h-9 gap-2">
              <Plus className="h-4 w-4" />
              Novo Relatório
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-12" role="status" aria-live="polite">
          <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" />
          <span className="sr-only">Carregando relatórios…</span>
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="space-y-2 py-12 text-center">
            <AlertCircle className="text-destructive mx-auto h-10 w-10" />
            <p className="font-medium">Não foi possível carregar os relatórios</p>
            <p className="text-muted-foreground text-sm">
              {(error as Error)?.message || "Tente novamente em alguns instantes."}
            </p>
          </CardContent>
        </Card>
      ) : reports.length === 0 ? (
        <Card>
          <CardContent className="space-y-3 py-12 text-center">
            <FileText className="text-muted-foreground mx-auto h-10 w-10 opacity-50" />
            <div>
              <p className="font-medium">Nenhum relatório ainda</p>
              <p className="text-muted-foreground text-sm">
                Crie seu primeiro relatório personalizado.
              </p>
            </div>
            <Button onClick={() => navigate("/reports/custom")} className="gap-2">
              <Plus className="h-4 w-4" />
              Novo Relatório
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((report) => {
                  const status = report.status || "pending";
                  const nome =
                    report.name || report.report_type || "Relat\u00f3rio sem t\u00edtulo";
                  return (
                    <TableRow
                      key={report.id}
                      className="cursor-pointer"
                      onClick={() => navigate(`/reports/${report.id}`)}
                    >
                      <TableCell className="max-w-[420px]">
                        <button
                          type="button"
                          title={nome}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/reports/${report.id}`);
                          }}
                          className="hover:text-primary block max-w-full truncate text-left font-medium underline-offset-2 hover:underline"
                        >
                          {nome}
                        </button>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {report.report_type ?? "\u2014"}
                      </TableCell>
                      <TableCell className="text-muted-foreground tabular-nums">
                        {fmtData(report.created_at)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={STATUS_VARIANT[status] ?? "outline"}>
                          {STATUS_LABEL[status] ?? status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 border-t px-4 py-2">
                <span className="text-muted-foreground text-xs">
                  P\u00e1gina {currentPage} de {totalPages}
                </span>
                <Pagination className="mx-0 w-auto">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setPage(Math.max(1, currentPage - 1));
                        }}
                        aria-disabled={currentPage === 1}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                      />
                    </PaginationItem>
                    {Array.from({ length: totalPages })
                      .slice(0, 5)
                      .map((_, i) => {
                        const pageNum = i + 1;
                        return (
                          <PaginationItem key={pageNum}>
                            <PaginationLink
                              href="#"
                              isActive={pageNum === currentPage}
                              onClick={(e) => {
                                e.preventDefault();
                                setPage(pageNum);
                              }}
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      })}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setPage(Math.min(totalPages, currentPage + 1));
                        }}
                        aria-disabled={currentPage === totalPages}
                        className={
                          currentPage === totalPages ? "pointer-events-none opacity-50" : ""
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <ReportRunsPanel />
    </div>
  );
};

export default ReportsPage;
