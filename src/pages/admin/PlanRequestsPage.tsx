import { useMemo, useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyStates";
import { useAuth } from "@/hooks/useAuth";
import {
  PLAN_REQUEST_STATUS_LABEL,
  type PlanRequestStatus,
  useAdminPlanChangeRequests,
  useReviewPlanChangeRequest,
} from "@/hooks/usePlanChangeRequests";
import { label, PLAN } from "@/constants/labels";

type StatusFilter = "all" | PlanRequestStatus;

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "pending", label: PLAN_REQUEST_STATUS_LABEL.pending },
  { value: "contacted", label: PLAN_REQUEST_STATUS_LABEL.contacted },
  { value: "approved", label: PLAN_REQUEST_STATUS_LABEL.approved },
  { value: "rejected", label: PLAN_REQUEST_STATUS_LABEL.rejected },
  { value: "cancelled", label: PLAN_REQUEST_STATUS_LABEL.cancelled },
  { value: "all", label: "Todos os status" },
];

const STATUS_BADGE: Record<PlanRequestStatus, "default" | "secondary" | "outline" | "destructive"> =
  {
    pending: "default",
    contacted: "secondary",
    approved: "outline",
    rejected: "destructive",
    cancelled: "outline",
  };

export default function PlanRequestsPage() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  // A chave por linha e `${id}:${status}` para o texto digitado nao vazar para
  // outro pedido quando a linha muda de status ou o filtro troca.
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const requestsQuery = useAdminPlanChangeRequests(statusFilter);
  const review = useReviewPlanChangeRequest();

  const rows = useMemo(() => requestsQuery.data ?? [], [requestsQuery.data]);
  const pendingInView = useMemo(() => rows.filter((r) => r.status === "pending").length, [rows]);

  const submitReview = (id: string, status: Exclude<PlanRequestStatus, "cancelled">) => {
    review.mutate({ id, status, adminNotes: notesById[id], reviewerId: user?.id });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Solicitações de plano"
        description="Pedidos de mudança de plano feitos em Configurações > Planos e Cobrança."
        actions={
          <Button
            variant="outline"
            disabled={requestsQuery.isFetching}
            onClick={() => void requestsQuery.refetch()}
          >
            {requestsQuery.isFetching ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Atualizar
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>
            {statusFilter === "pending"
              ? `${pendingInView} aguardando contato`
              : `${rows.length} solicitação(ões)`}
          </CardTitle>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <SelectTrigger className="w-56" aria-label="Filtrar por status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTERS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {requestsQuery.isLoading ? (
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" /> Carregando solicitações...
            </div>
          ) : requestsQuery.isError ? (
            <p className="text-destructive text-sm">
              Erro ao carregar: {(requestsQuery.error as Error).message}
            </p>
          ) : rows.length === 0 ? (
            <EmptyState
              title="Nenhuma solicitação"
              description="Não há pedidos de mudança de plano com este filtro."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Registrada em</TableHead>
                    <TableHead>Plano atual</TableHead>
                    <TableHead>Plano pedido</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Observação do admin</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => {
                    const editable = r.status === "pending" || r.status === "contacted";
                    return (
                      <TableRow key={r.id}>
                        <TableCell className="text-sm whitespace-nowrap">
                          {new Date(r.created_at).toLocaleString("pt-BR")}
                        </TableCell>
                        <TableCell>{r.current_plan ? label(PLAN, r.current_plan) : "—"}</TableCell>
                        <TableCell className="font-medium">
                          {label(PLAN, r.requested_plan)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={STATUS_BADGE[r.status]}>
                            {PLAN_REQUEST_STATUS_LABEL[r.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className="min-w-64">
                          {editable ? (
                            <Textarea
                              rows={2}
                              placeholder="Anotação interna sobre este pedido"
                              value={notesById[r.id] ?? r.admin_notes ?? ""}
                              onChange={(e) =>
                                setNotesById((prev) => ({ ...prev, [r.id]: e.target.value }))
                              }
                              aria-label={`Observação da solicitação de ${label(PLAN, r.requested_plan)}`}
                            />
                          ) : (
                            <span className="text-muted-foreground text-sm">
                              {r.admin_notes ?? "—"}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            {editable && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={review.isPending}
                                onClick={() => submitReview(r.id, "contacted")}
                              >
                                Em contato
                              </Button>
                            )}
                            {r.status !== "approved" && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={review.isPending}
                                onClick={() => submitReview(r.id, "approved")}
                              >
                                <CheckCircle2 className="mr-1 h-4 w-4" /> Aprovar
                              </Button>
                            )}
                            {editable && (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={review.isPending}
                                onClick={() => submitReview(r.id, "rejected")}
                              >
                                <XCircle className="mr-1 h-4 w-4" /> Recusar
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
