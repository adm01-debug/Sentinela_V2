import { useState } from "react";
import { endOfDay, format, parseISO } from "date-fns";
import { AlertTriangle, CalendarClock, FolderPlus, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ForensicCaseDialog } from "@/components/admin/ForensicCaseDialog";
import { EmptyState } from "@/components/EmptyState";
import { SEVERITY_BADGE_VARIANT, severityLabel, type BadgeVariant } from "@/lib/severity";
import {
  CASE_SOURCE_LABEL,
  CASE_STATUS_LABEL,
  useCreateForensicCase,
  useForensicCases,
  type ForensicCase,
  type ForensicCaseFilters,
  type ForensicCaseSeverity,
  type ForensicCaseStatus,
} from "@/hooks/useForensicCases";

const TOM_STATUS: Record<ForensicCaseStatus, "default" | "secondary" | "destructive" | "outline"> =
  {
    open: "outline",
    investigating: "default",
    pending_action: "secondary",
    closed: "secondary",
  };

const TOM_SEVERIDADE: Record<ForensicCaseSeverity, BadgeVariant> = SEVERITY_BADGE_VARIANT;
/** Prazo vencido sem conclusao: o caso esta atrasado. */
function estaAtrasado(caso: ForensicCase, agora: number): boolean {
  return (
    caso.status !== "closed" && caso.due_at !== null && new Date(caso.due_at).getTime() < agora
  );
}

function dataCurta(iso: string | null): string {
  if (!iso) return "—";
  return format(new Date(iso), "dd/MM/yyyy");
}

/**
 * Casos forenses: agrupam eventos de origens diferentes num incidente com dono,
 * prazo e conclusão. A timeline diz o que aconteceu; o caso diz quem respondeu,
 * ate quando e como terminou.
 */
export function ForensicCasesTab() {
  const [filtros, setFiltros] = useState<ForensicCaseFilters>({ status: "all" });
  const consulta = useForensicCases(filtros);
  const [agora] = useState(() => Date.now());
  const cases = consulta.data ?? [];
  const { isLoading, error } = consulta;
  const criar = useCreateForensicCase();
  const [casoAberto, setCasoAberto] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    summary: "",
    employee_name: "",
    severity: "high" as ForensicCaseSeverity,
    due_at: "",
    source: "",
    sourceId: "",
  });

  const podeCriar = form.title.trim().length > 0 && !criar.isPending;

  const abrirCaso = async () => {
    await criar.mutateAsync({
      title: form.title.trim(),
      summary: form.summary.trim() || null,
      employee_name: form.employee_name.trim() || null,
      severity: form.severity,
      due_at: form.due_at ? endOfDay(parseISO(form.due_at)).toISOString() : null,
      event:
        form.source && form.sourceId.trim()
          ? { source: form.source, source_id: form.sourceId.trim() }
          : undefined,
    });
    setForm({
      title: "",
      summary: "",
      employee_name: "",
      severity: "high",
      due_at: "",
      source: "",
      sourceId: "",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Abrir caso</CardTitle>
          <CardDescription>
            O caso e o que o jurídico acompanha: um incidente pode juntar varias infrações de fontes
            diferentes. Sem caso, cada evento fica solto.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="fc-title">Título</Label>
            <Input
              id="fc-title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex.: vazamento de proposta para concorrente"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="fc-employee">Funcionário (opcional)</Label>
            <Input
              id="fc-employee"
              value={form.employee_name}
              onChange={(e) => setForm({ ...form, employee_name: e.target.value })}
              placeholder="Nome do funcionário investigado"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="fc-summary">Resumo</Label>
            <Textarea
              id="fc-summary"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="O que se sabe ate agora"
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="fc-severity">Severidade</Label>
              <Select
                value={form.severity}
                onValueChange={(v) => setForm({ ...form, severity: v as ForensicCaseSeverity })}
              >
                <SelectTrigger id="fc-severity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baixa</SelectItem>
                  <SelectItem value="medium">Média</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="critical">Crítica</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="fc-due">Prazo</Label>
              <Input
                id="fc-due"
                type="date"
                value={form.due_at}
                onChange={(e) => setForm({ ...form, due_at: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="fc-source">Vincular evento (opcional)</Label>
            <Select
              value={form.source || "none"}
              onValueChange={(v) => setForm({ ...form, source: v === "none" ? "" : v })}
            >
              <SelectTrigger id="fc-source">
                <SelectValue placeholder="Fonte do evento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sem evento agora</SelectItem>
                {Object.entries(CASE_SOURCE_LABEL).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="fc-source-id">ID do evento</Label>
            <Input
              id="fc-source-id"
              value={form.sourceId}
              onChange={(e) => setForm({ ...form, sourceId: e.target.value })}
              placeholder="Cole o id do evento de origem"
              disabled={!form.source}
            />
          </div>
          <div className="flex items-end md:col-span-2">
            <Button onClick={abrirCaso} disabled={!podeCriar}>
              <FolderPlus className="mr-2 h-4 w-4" />
              {criar.isPending ? "Abrindo…" : "Abrir caso"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>Casos</CardTitle>
            <CardDescription>
              Prazo vencido e caso sem dono são o que trava a resposta.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select
              value={filtros.status ?? "all"}
              onValueChange={(v) =>
                setFiltros({ ...filtros, status: v as ForensicCaseFilters["status"] })
              }
            >
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="open">Aberto</SelectItem>
                <SelectItem value="investigating">Em investigação</SelectItem>
                <SelectItem value="pending_action">Aguardando ação</SelectItem>
                <SelectItem value="closed">Encerrado</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant={filtros.onlyMine ? "default" : "outline"}
              size="sm"
              onClick={() => setFiltros({ ...filtros, onlyMine: !filtros.onlyMine })}
            >
              <UserRound className="mr-1 h-3 w-3" />
              Meus
            </Button>
            <Button
              variant={filtros.overdueOnly ? "destructive" : "outline"}
              size="sm"
              onClick={() => setFiltros({ ...filtros, overdueOnly: !filtros.overdueOnly })}
            >
              <CalendarClock className="mr-1 h-3 w-3" />
              Atrasados
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : error ? (
            <p className="text-destructive text-sm">
              Não foi possível carregar os casos:{" "}
              {error instanceof Error ? error.message : String(error)}
            </p>
          ) : cases.length === 0 ? (
            <EmptyState
              icon={FolderPlus}
              title="Nenhum caso"
              description="Abra o primeiro caso para agrupar os eventos de um incidente sob um responsável e um prazo."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Caso</TableHead>
                  <TableHead>Funcionário</TableHead>
                  <TableHead>Severidade</TableHead>
                  <TableHead>Situação</TableHead>
                  <TableHead>Prazo</TableHead>
                  <TableHead>Aberto em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cases.map((caso) => {
                  const atrasado = estaAtrasado(caso, agora);
                  return (
                    <TableRow key={caso.id}>
                      <TableCell>
                        <button
                          type="button"
                          className="focus-visible:ring-ring rounded-sm text-left font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
                          onClick={() => setCasoAberto(caso.id)}
                        >
                          {caso.title}
                        </button>
                        {caso.summary && (
                          <div className="text-muted-foreground line-clamp-1 text-xs">
                            {caso.summary}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">{caso.employee_name ?? "—"}</TableCell>
                      <TableCell>
                        <Badge variant={TOM_SEVERIDADE[caso.severity]}>
                          {severityLabel(caso.severity)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={TOM_STATUS[caso.status]}>
                          {CASE_STATUS_LABEL[caso.status]}
                        </Badge>
                        {!caso.owner_user_id && caso.status !== "closed" && (
                          <div className="text-muted-foreground mt-1 text-xs">sem dono</div>
                        )}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        {atrasado ? (
                          <span className="text-destructive inline-flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {dataCurta(caso.due_at)}
                          </span>
                        ) : (
                          dataCurta(caso.due_at)
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                        {dataCurta(caso.created_at)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ForensicCaseDialog caseId={casoAberto} onClose={() => setCasoAberto(null)} />
    </div>
  );
}
