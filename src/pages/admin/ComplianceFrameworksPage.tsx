import { useMemo, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  CircleSlash,
  HelpCircle,
  RefreshCw,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ErrorEmptyState } from "@/components/EmptyStates";
import { supabase } from "@/integrations/supabase/client";
import {
  EVIDENCE_STATUS_LABEL,
  EVIDENCE_STATUS_VARIANT,
  useComplianceFrameworks,
  type ControlCoverage,
  type EvidenceStatus,
} from "@/hooks/useComplianceFrameworks";

const STATUS_ICON = {
  met: BadgeCheck,
  not_met: AlertTriangle,
  not_applicable: CircleSlash,
  pending: CalendarClock,
  unknown: HelpCircle,
} as const;

function statusPercentClass(percent: number | null) {
  if (percent === null) return "text-muted-foreground";
  if (percent >= 80) return "text-emerald-600 dark:text-emerald-400";
  if (percent >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-destructive";
}

interface EditState {
  coverage: ControlCoverage;
  status: EvidenceStatus;
  evidenceRef: string;
  notes: string;
  expiresAt: string;
}

export default function ComplianceFrameworksPage() {
  // Empresa selecionada vive no endereco
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCompanyId = searchParams.get("empresa") ?? "";
  const setSelectedCompanyId = useCallback(
    (value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) next.delete("empresa");
          else next.set("empresa", value);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // Aba da norma no endereco; valor desconhecido volta para a primeira norma.
  const normaParam = searchParams.get("norma");
  const setNormaParam = useCallback(
    (value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) next.delete("norma");
          else next.set("norma", value);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [edit, setEdit] = useState<EditState | null>(null);

  // `compliance_evidence` e por empresa: sem empresa selecionada nao existe
  // cobertura, so o catalogo. A tela parte da primeira empresa do usuario admin.
  const companiesQuery = useQuery({
    queryKey: ["compliance-frameworks", "companies"],
    queryFn: async () => {
      const { data, error } = await supabase.from("companies").select("id, name").order("name");
      if (error) throw error;
      return (data ?? []) as Array<{ id: string; name: string }>;
    },
  });

  const companies = companiesQuery.data ?? [];
  const companyId = selectedCompanyId || companies[0]?.id || null;

  const {
    coverage,
    scores,
    resumo,
    isLoading,
    isError,
    error,
    refresh,
    saveEvidence,
    isSaving,
    clearEvidence,
  } = useComplianceFrameworks(companyId);

  const totalControles = useMemo(() => scores.reduce((acc, s) => acc + s.total, 0), [scores]);
  const abaNorma =
    normaParam && scores.some((s) => s.framework.code === normaParam)
      ? normaParam
      : scores[0]?.framework.code;

  const submitEdit = async () => {
    if (!edit) return;
    await saveEvidence({
      controlId: edit.coverage.control.id,
      status: edit.status,
      evidenceRef: edit.evidenceRef,
      notes: edit.notes,
      expiresAt: edit.expiresAt || null,
    });
    setEdit(null);
  };

  if (companiesQuery.isLoading || isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (companiesQuery.isError || isError) {
    return (
      <div className="p-6">
        <ErrorEmptyState
          errorMessage={
            companiesQuery.error?.message ??
            (error as Error | null)?.message ??
            "Falha ao consultar o catálogo de normas e a evidência da empresa."
          }
          onRetry={refresh}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Normas de Conformidade"
        description="Controle a controle, o que a plataforma mede, o que está atendido e o que falta para cada certificação."
        actions={
          <div className="flex items-center gap-2">
            <Select value={companyId ?? ""} onValueChange={setSelectedCompanyId}>
              <SelectTrigger className="w-full sm:w-[220px]" aria-label="Empresa">
                <SelectValue placeholder="Empresa" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={refresh}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Remedir
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Normas acompanhadas</CardDescription>
            <CardTitle className="text-3xl">{resumo.frameworks}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            {totalControles} controles no catálogo
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Controles atendidos</CardDescription>
            <CardTitle className="text-3xl text-emerald-600 dark:text-emerald-400">
              {resumo.met}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            {resumo.notApplicable} marcados como não aplicáveis
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Lacunas de núcleo</CardDescription>
            <CardTitle className="text-destructive text-3xl">{resumo.gapsCriticos}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            Controles obrigatórios não atendidos
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Evidências vencendo</CardDescription>
            <CardTitle className="text-3xl">{resumo.vencendoEm30Dias}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            Vencem nos próximos 30 dias
          </CardContent>
        </Card>
      </div>

      {scores.length === 0 ? (
        <EmptyState
          title="Nenhuma norma com controles"
          description="O catálogo de normas esta vazio. Rode a migration de frameworks para carregar as normas."
        />
      ) : (
        <Tabs value={abaNorma} onValueChange={setNormaParam}>
          <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto sm:flex-wrap">
            {scores.map((s) => (
              <TabsTrigger
                key={s.framework.code}
                value={s.framework.code}
                className="shrink-0"
                title={s.framework.name}
              >
                {s.framework.code.toUpperCase()}
                <span className={`ml-2 text-xs font-semibold ${statusPercentClass(s.percent)}`}>
                  {s.percent === null ? "—" : `${s.percent}%`}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          {scores.map((score) => {
            const rows = coverage.filter((c) => c.framework.id === score.framework.id);
            return (
              <TabsContent key={score.framework.code} value={score.framework.code}>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex flex-wrap items-center gap-2">
                      {score.framework.name}
                      {score.framework.version && (
                        <Badge variant="outline">{score.framework.version}</Badge>
                      )}
                      <span className={`text-sm font-medium ${statusPercentClass(score.percent)}`}>
                        {score.met} de {score.total - score.notApplicable} aplicáveis atendidos
                      </span>
                    </CardTitle>
                    <CardDescription>
                      {score.framework.description ??
                        "Abrangência da norma e o que cada controle exige."}
                      {score.framework.authority && ` — ${score.framework.authority}`}
                    </CardDescription>
                    {score.coreGaps.length > 0 && (
                      <div className="border-destructive/40 bg-destructive/5 flex items-start gap-2 rounded-md border p-3 text-sm">
                        <AlertTriangle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                          {score.coreGaps.length} controle(s) de núcleo pendente(s):{" "}
                          {score.coreGaps.map((g) => g.control.code).join(", ")}. Certificação não
                          passa enquanto algum deles estiver aberto.
                        </span>
                      </div>
                    )}
                    {score.unknown > 0 && (
                      <p className="text-muted-foreground flex items-center gap-2 text-xs">
                        <HelpCircle className="h-3.5 w-3.5" />
                        {score.unknown} controle(s) não puderam ser medidos. &ldquo;Não
                        medido&rdquo; não é &ldquo;conforme&rdquo;.
                      </p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-24">Controle</TableHead>
                          <TableHead>Requisito</TableHead>
                          <TableHead className="w-28">Medição</TableHead>
                          <TableHead className="w-32">Situação</TableHead>
                          <TableHead>Evidência</TableHead>
                          <TableHead className="w-28 text-right">Ação</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rows.map((row) => {
                          const Icon = STATUS_ICON[row.status];
                          const isOpen = expanded[row.control.id];
                          return (
                            <TableRow key={row.control.id}>
                              <TableCell className="font-mono text-xs">
                                <div className="flex items-center gap-1">
                                  {row.control.description && (
                                    <button
                                      type="button"
                                      className="text-muted-foreground"
                                      onClick={() =>
                                        setExpanded((prev) => ({
                                          ...prev,
                                          [row.control.id]: !prev[row.control.id],
                                        }))
                                      }
                                      aria-label="Ver descrição"
                                    >
                                      {isOpen ? (
                                        <ChevronDown className="h-3.5 w-3.5" />
                                      ) : (
                                        <ChevronRight className="h-3.5 w-3.5" />
                                      )}
                                    </button>
                                  )}
                                  {row.control.code}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2 text-sm">
                                  {row.control.title}
                                  {row.control.is_core && (
                                    <Badge variant="outline" className="text-[10px]">
                                      núcleo
                                    </Badge>
                                  )}
                                </div>
                                {isOpen && row.control.description && (
                                  <p className="text-muted-foreground mt-1 text-xs">
                                    {row.control.description}
                                  </p>
                                )}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={row.mode === "automatico" ? "secondary" : "outline"}
                                >
                                  {row.mode === "automatico" ? "Automática" : "Documental"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={EVIDENCE_STATUS_VARIANT[row.status]}
                                  className="gap-1"
                                >
                                  <Icon className="h-3 w-3" />
                                  {EVIDENCE_STATUS_LABEL[row.status]}
                                </Badge>
                              </TableCell>
                              <TableCell
                                className={`text-muted-foreground max-w-[380px] truncate text-xs ${row.expired ? "text-destructive" : ""}`}
                                title={row.detail}
                              >
                                {row.detail}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() =>
                                    setEdit({
                                      coverage: row,
                                      status:
                                        row.evidence?.status ??
                                        (row.status === "unknown" || row.status === "pending"
                                          ? "met"
                                          : row.status),
                                      evidenceRef: row.evidence?.evidence_ref ?? "",
                                      notes: row.evidence?.notes ?? "",
                                      expiresAt: row.evidence?.expires_at?.slice(0, 10) ?? "",
                                    })
                                  }
                                >
                                  {row.evidence ? "Editar" : "Atestar"}
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      )}

      <p className="text-muted-foreground text-xs">
        Controles automáticos são medidos direto no banco a cada abertura da tela. Controles
        documentais so passam a contar com evidência anexada pelo administrador, e a evidência vence
        depois de 30 dias para ser reatestadada.
      </p>

      <Dialog open={!!edit} onOpenChange={(open) => !open && setEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {edit?.coverage.control.code} — {edit?.coverage.control.title}
            </DialogTitle>
            <DialogDescription>
              Medição automática: {edit?.coverage.detail}. Evidência anexada aqui tem prioridade
              sobre a medição.
            </DialogDescription>
          </DialogHeader>
          {edit && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="evidence-status">Situação</Label>
                <Select
                  value={edit.status}
                  onValueChange={(v) => setEdit({ ...edit, status: v as EvidenceStatus })}
                >
                  <SelectTrigger id="evidence-status" aria-label="Situação da evidência">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="met">Atendido</SelectItem>
                    <SelectItem value="not_met">Não atendido</SelectItem>
                    <SelectItem value="not_applicable">Não aplicável</SelectItem>
                  </SelectContent>
                </Select>
                {edit.coverage.evidence && (
                  <Button
                    variant="link"
                    size="sm"
                    className="text-destructive px-0"
                    disabled={isSaving}
                    onClick={async () => {
                      await clearEvidence(edit.coverage.evidence!.id);
                      setEdit(null);
                    }}
                  >
                    Remover evidência e voltar para a medição automática
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="evidence-ref">Referência da evidência</Label>
                <Input
                  id="evidence-ref"
                  placeholder="Ex.: política-interna-v3.pdf, auditoria 2026-Q1"
                  value={edit.evidenceRef}
                  onChange={(e) => setEdit({ ...edit, evidenceRef: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="evidence-notes">
                  Observações
                  {edit.status === "not_applicable" && (
                    <span className="text-muted-foreground ml-1 text-xs">
                      (obrigatório: por que este controle não se aplica)
                    </span>
                  )}
                </Label>
                <Textarea
                  id="evidence-notes"
                  rows={3}
                  value={edit.notes}
                  onChange={(e) => setEdit({ ...edit, notes: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="evidence-expires">Vale ate</Label>
                <Input
                  id="evidence-expires"
                  type="date"
                  value={edit.expiresAt}
                  onChange={(e) => setEdit({ ...edit, expiresAt: e.target.value })}
                />
                <p className="text-muted-foreground text-xs">
                  Em branco = 30 dias a partir de hoje.
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEdit(null)}>
              Cancelar
            </Button>
            <Button onClick={submitEdit} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
