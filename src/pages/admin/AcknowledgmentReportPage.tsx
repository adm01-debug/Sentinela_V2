import { useMemo, useState } from "react";
import { format, subDays } from "date-fns";
import { Download, FileText, ShieldCheck, Clock, BellOff, TrendingUp } from "lucide-react";
import { Send } from "lucide-react";
import { PageLayout } from "@/components/layout/PageLayout";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { usePendingAcknowledgments, useRequestAcknowledgment } from "@/hooks/usePolicyAckPendings";
import { useAcknowledgmentReport, formatAckDuration } from "@/hooks/useAcknowledgmentReport";
import { exportAcknowledgmentCsv, exportAcknowledgmentPdf } from "@/utils/acknowledgmentReportPdf";

export default function AcknowledgmentReportPage() {
  const [from, setFrom] = useState(format(subDays(new Date(), 30), "yyyy-MM-dd"));
  const [to, setTo] = useState(format(new Date(), "yyyy-MM-dd"));
  const [employee, setEmployee] = useState("");

  const params = useMemo(
    () => ({
      from: new Date(`${from}T00:00:00`).toISOString(),
      to: new Date(`${to}T23:59:59`).toISOString(),
      employee: employee.trim() || null,
    }),
    [from, to, employee]
  );

  const { data, isLoading } = useAcknowledgmentReport(params);

  const { data: pending, isLoading: pendingLoading } = usePendingAcknowledgments();
  const requestAck = useRequestAcknowledgment();
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);

  const toggleEmployee = (id: string) => {
    setSelectedEmployees((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const allSelected =
    (pending?.rows.length ?? 0) > 0 && selectedEmployees.length === pending?.rows.length;

  const toggleAll = () => {
    setSelectedEmployees(allSelected ? [] : (pending?.rows.map((row) => row.employee.id) ?? []));
  };

  const rateVariant = (rate: number, notified: number) => {
    if (notified === 0) return "outline";
    if (rate >= 90) return "default";
    if (rate >= 60) return "secondary";
    return "destructive";
  };

  return (
    <PageLayout>
      <PageHeader
        title="Relatório de Ciência LGPD"
        description="Taxa de reconhecimento das violações por colaborador com trilha assinada."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filtros</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="from">De</Label>
            <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="to">Até</Label>
            <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="emp">Colaborador (opcional)</Label>
            <Input
              id="emp"
              placeholder="Nome exato"
              value={employee}
              onChange={(e) => setEmployee(e.target.value)}
            />
          </div>
          <div className="flex items-end gap-2">
            <Button
              variant="outline"
              disabled={!data || data.rows.length === 0}
              onClick={() => data && exportAcknowledgmentCsv(data)}
              className="gap-2"
            >
              <Download className="h-4 w-4" /> CSV
            </Button>
            <Button
              disabled={!data || data.rows.length === 0}
              onClick={() => data && exportAcknowledgmentPdf(data, params)}
              className="gap-2"
            >
              <FileText className="h-4 w-4" /> PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Total de violações"
          value={isLoading ? null : (data?.totals.total ?? 0)}
          tone="text-foreground"
        />
        <StatCard
          icon={<ShieldCheck className="h-4 w-4" />}
          label="Ciência confirmada"
          value={isLoading ? null : (data?.totals.acknowledged ?? 0)}
          tone="text-success"
        />
        <StatCard
          icon={<Clock className="h-4 w-4" />}
          label="Aguardando ciência"
          value={isLoading ? null : (data?.totals.pending ?? 0)}
          tone="text-warning"
        />
        <StatCard
          icon={<BellOff className="h-4 w-4" />}
          label="Sem notificação"
          value={isLoading ? null : (data?.totals.notNotified ?? 0)}
          tone="text-muted-foreground"
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <span className="text-base leading-none font-semibold">Pendências de aceite</span>
            <p className="text-muted-foreground mt-1 text-sm">
              Colaboradores ativos que ainda não assinaram as políticas vigentes. Isentos não
              entram.
            </p>
          </div>
          <Button
            className="gap-2"
            disabled={selectedEmployees.length === 0 || requestAck.isPending}
            onClick={() => requestAck.mutate(selectedEmployees)}
          >
            <Send className="h-4 w-4" />
            {requestAck.isPending
              ? "Enviando..."
              : `Solicitar aceite (${selectedEmployees.length})`}
          </Button>
        </CardHeader>
        <CardContent className="pt-4">
          {pendingLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !pending || pending.rows.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              {pending && pending.activePoliciesCount === 0
                ? "Nenhuma política ativa no momento."
                : "Todos os colaboradores ativos já assinaram as políticas vigentes."}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={toggleAll}
                      aria-label="Selecionar todos"
                    />
                  </TableHead>
                  <TableHead>Colaborador</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead className="text-right">Políticas pendentes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pending.rows.map((row) => (
                  <TableRow key={row.employee.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedEmployees.includes(row.employee.id)}
                        onCheckedChange={() => toggleEmployee(row.employee.id)}
                        aria-label={`Selecionar ${row.employee.name}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{row.employee.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.employee.email || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={row.policies.length > 1 ? "destructive" : "secondary"}>
                        {row.policies.length} de {pending.activePoliciesCount}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ranking por colaborador</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !data || data.perEmployee.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              Nenhuma violação no período selecionado.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Colaborador</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Notif.</TableHead>
                  <TableHead className="text-right">Ciência</TableHead>
                  <TableHead className="text-right">Pendente</TableHead>
                  <TableHead className="text-right">Taxa</TableHead>
                  <TableHead className="text-right">Tempo médio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.perEmployee.map((e) => (
                  <TableRow key={e.employee}>
                    <TableCell className="font-medium">{e.employee}</TableCell>
                    <TableCell className="text-right">{e.total}</TableCell>
                    <TableCell className="text-right">{e.notified}</TableCell>
                    <TableCell className="text-success text-right">{e.acknowledged}</TableCell>
                    <TableCell className="text-warning text-right">{e.pending}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={rateVariant(e.ackRate, e.notified)}>
                        {e.notified === 0 ? "-" : `${e.ackRate.toFixed(1)}%`}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-right">
                      {formatAckDuration(e.avgAckSeconds)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </PageLayout>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | null;
  tone: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          {icon}
          {label}
        </div>
        <div className={`mt-2 text-2xl font-bold ${tone}`}>
          {value === null ? <Skeleton className="h-8 w-16" /> : value.toLocaleString("pt-BR")}
        </div>
      </CardContent>
    </Card>
  );
}
