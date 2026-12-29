import { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Database, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { DataError } from "@/components/ui/DataState";
import { EmptyState } from "@/components/EmptyState";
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
import {
  useBackupHealth,
  useDrDrills,
  useDrObjectives,
  useRecordBackupProbe,
  useRegisterDrill,
  type DrObjective,
} from "@/hooks/useDisasterRecovery";
import { label, DRILL_KIND } from "@/constants/labels";
import { formatNumber } from "@/lib/utils/number";

const TOM_BADGE: Record<
  DrObjective["conformance"],
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  conforme: { label: "Conforme", variant: "default" },
  sem_drill: { label: "Sem drill", variant: "destructive" },
  vencido: { label: "Vencido", variant: "destructive" },
  fora_da_meta: { label: "Fora da meta", variant: "secondary" },
};

function minutos(valor: number | null): string {
  if (valor === null || valor === undefined) return "—";
  if (valor < 60) return `${valor.toFixed(0)} min`;
  return `${formatNumber(valor / 60, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} h`;
}

function dataHora(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR");
}

/** `datetime-local` pede `YYYY-MM-DDTHH:mm`; o `toISOString` tem outro fuso. */
function agoraLocal(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 16);
}

function antes(minutosAtras: number): string {
  const d = new Date(Date.now() - minutosAtras * 60_000);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 16);
}

export default function DisasterRecoveryPage() {
  const objetivos = useDrObjectives();
  const drills = useDrDrills();
  const backups = useBackupHealth();
  const registrar = useRegisterDrill();
  const medirBackup = useRecordBackupProbe();

  const [service, setService] = useState("");
  const [tipo, setTipo] = useState<"drill" | "incident" | "restore">("drill");
  const [inicio, setInicio] = useState(antes(120));
  const [fim, setFim] = useState(agoraLocal());
  const [ultimaEscrita, setUltimaEscrita] = useState(antes(130));
  const [ultimaRestaurada, setUltimaRestaurada] = useState(antes(120));
  const [notas, setNotas] = useState("");
  const [fonte, setFonte] = useState("postgres");
  const [backupEm, setBackupEm] = useState(antes(10));
  const [restoreOk, setRestoreOk] = useState("ok");

  const lista = objetivos.data ?? [];
  const conformes = lista.filter((o) => o.conformance === "conforme").length;
  const pendentes = lista.filter((o) => o.conformance !== "conforme");
  const servicoSelecionado = service || lista[0]?.service || "";

  const registrarOk = () => {
    if (!servicoSelecionado) return;
    registrar.mutate({
      service: servicoSelecionado,
      kind: tipo,
      startedAt: inicio,
      recoveredAt: fim,
      lastWriteBeforeFailure: ultimaEscrita,
      lastWriteRestored: ultimaRestaurada,
      notes: notas,
    });
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <ShieldAlert className="h-6 w-6" />
            Alta Disponibilidade e Failover
          </h1>
          <p className="text-muted-foreground text-sm">
            RTO e RPO medidos do último drill — não é checklist em papel.
          </p>
        </div>
        <Badge variant={pendentes.length === 0 ? "default" : "destructive"}>
          {conformes}/{lista.length} conformes
        </Badge>
      </div>

      {objetivos.isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : objetivos.isError ? (
        <Card>
          <CardContent className="text-destructive p-6 text-sm">
            Não foi possível carregar os objetivos de recuperação.
          </CardContent>
        </Card>
      ) : lista.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="Nenhum objetivo cadastrado"
          description="Cadastre RTO e RPO por serviço em dr_objectives."
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Conformidade por serviço
            </CardTitle>
            <CardDescription>
              Vencido e sem drill aparecem primeiro: são os que mais expõem a operação.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Serviço</TableHead>
                  <TableHead>Meta RTO</TableHead>
                  <TableHead>Meta RPO</TableHead>
                  <TableHead>Último drill</TableHead>
                  <TableHead>RTO medido</TableHead>
                  <TableHead>RPO medido</TableHead>
                  <TableHead>Situação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lista.map((o) => (
                  <TableRow key={o.service}>
                    <TableCell className="font-medium">{o.service}</TableCell>
                    <TableCell>{minutos(o.rto_minutes)}</TableCell>
                    <TableCell>{minutos(o.rpo_minutes)}</TableCell>
                    <TableCell>
                      {o.last_drill_at
                        ? `${dataHora(o.last_drill_at)} (${o.days_since_drill}d)`
                        : "nunca"}
                    </TableCell>
                    <TableCell>{minutos(o.last_rto_minutes)}</TableCell>
                    <TableCell>{minutos(o.last_rpo_minutes)}</TableCell>
                    <TableCell>
                      <Badge variant={TOM_BADGE[o.conformance]?.variant ?? "outline"}>
                        {TOM_BADGE[o.conformance]?.label ?? o.conformance}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Saúde do backup (RPO real)
          </CardTitle>
          <CardDescription>
            Idade do último backup restaurado e conferido, comparada ao RPO do serviço de banco.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {backups.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : backups.isError ? (
            <DataError
              title="Não foi possível ler a saúde do backup"
              error={backups.error as Error}
              onRetry={() => void backups.refetch()}
            />
          ) : (backups.data ?? []).length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Nenhum backup verificado ainda. Registre abaixo o primeiro teste de restauração.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fonte</TableHead>
                  <TableHead>Backup</TableHead>
                  <TableHead>Idade</TableHead>
                  <TableHead>RPO</TableHead>
                  <TableHead>Situação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(backups.data ?? []).map((b) => (
                  <TableRow key={b.source}>
                    <TableCell className="font-medium">{b.source}</TableCell>
                    <TableCell>{dataHora(b.last_backup_at)}</TableCell>
                    <TableCell>{minutos(b.age_minutes)}</TableCell>
                    <TableCell>{minutos(b.rpo_minutes)}</TableCell>
                    <TableCell>
                      <Badge variant={b.status === "ok" ? "default" : "destructive"}>
                        {b.status === "ok"
                          ? "Dentro do RPO"
                          : b.status === "restore_falhou"
                            ? "Restauração falhou"
                            : "RPO estourado"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="grid gap-3 md:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="fonte">Fonte</Label>
              <Input id="fonte" value={fonte} onChange={(e) => setFonte(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="backupEm">Backup feito em</Label>
              <Input
                id="backupEm"
                type="datetime-local"
                value={backupEm}
                onChange={(e) => setBackupEm(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="restoreOk">Restauração</Label>
              <Select value={restoreOk} onValueChange={setRestoreOk}>
                <SelectTrigger id="restoreOk">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ok">Restaurou e confere</SelectItem>
                  <SelectItem value="falhou">Falhou</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                className="w-full"
                disabled={!fonte.trim() || medirBackup.isPending}
                onClick={() =>
                  medirBackup.mutate({
                    source: fonte.trim(),
                    backupTakenAt: backupEm,
                    restoredOk: restoreOk === "ok",
                  })
                }
              >
                {medirBackup.isPending ? "Registrando..." : "Registrar teste"}
              </Button>
            </div>
          </div>
          {medirBackup.isError && (
            <p className="text-destructive text-sm">
              Não foi possível registrar: {(medirBackup.error as Error).message}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Registrar drill</CardTitle>
          <CardDescription>
            Informe só os horários. O RTO e o RPO são calculados pelo banco e comparados à meta do
            serviço.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="servico">Serviço</Label>
              <Select value={servicoSelecionado} onValueChange={setService}>
                <SelectTrigger id="servico">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {lista.map((o) => (
                    <SelectItem key={o.service} value={o.service}>
                      {o.service}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="tipo">Tipo</Label>
              <Select value={tipo} onValueChange={(v) => setTipo(v as typeof tipo)}>
                <SelectTrigger id="tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="drill">Drill programado</SelectItem>
                  <SelectItem value="incident">Incidente real</SelectItem>
                  <SelectItem value="restore">Teste de restauração</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="notas">Notas</Label>
              <Input id="notas" value={notas} onChange={(e) => setNotas(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="inicio">Falha começou</Label>
              <Input
                id="inicio"
                type="datetime-local"
                value={inicio}
                onChange={(e) => setInicio(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="fim">Serviço voltou</Label>
              <Input
                id="fim"
                type="datetime-local"
                value={fim}
                onChange={(e) => setFim(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ultimaEscrita">Último dado gravado antes</Label>
              <Input
                id="ultimaEscrita"
                type="datetime-local"
                value={ultimaEscrita}
                onChange={(e) => setUltimaEscrita(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ultimaRestaurada">Último dado recuperado</Label>
              <Input
                id="ultimaRestaurada"
                type="datetime-local"
                value={ultimaRestaurada}
                onChange={(e) => setUltimaRestaurada(e.target.value)}
              />
            </div>
          </div>
          {registrar.isError && (
            <p className="text-destructive text-sm">
              Não foi possível registrar: {(registrar.error as Error).message}
            </p>
          )}
          {registrar.isSuccess && (
            <p className="flex items-center gap-2 text-sm">
              {registrar.data?.passed ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              )}
              Registrado: RTO {minutos(Number(registrar.data?.rto_minutes))}, RPO{" "}
              {minutos(Number(registrar.data?.rpo_minutes))} —{" "}
              {registrar.data?.passed ? "dentro da meta" : "fora da meta"}.
            </p>
          )}
          <Button disabled={!servicoSelecionado || registrar.isPending} onClick={registrarOk}>
            {registrar.isPending ? "Registrando..." : "Registrar drill"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Histórico</CardTitle>
        </CardHeader>
        <CardContent>
          {drills.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : drills.isError ? (
            <DataError
              title="Não foi possível ler os testes de recuperação"
              error={drills.error as Error}
              onRetry={() => void drills.refetch()}
            />
          ) : (drills.data ?? []).length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Nenhum drill registrado ainda. O primeiro deve ser o de banco.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Início</TableHead>
                  <TableHead>Serviço</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>RTO</TableHead>
                  <TableHead>RPO</TableHead>
                  <TableHead>Resultado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(drills.data ?? []).map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>{dataHora(d.started_at)}</TableCell>
                    <TableCell>{d.service}</TableCell>
                    <TableCell>{label(DRILL_KIND, d.kind)}</TableCell>
                    <TableCell>{minutos(d.rto_minutes)}</TableCell>
                    <TableCell>{minutos(d.rpo_minutes)}</TableCell>
                    <TableCell>
                      <Badge variant={d.passed ? "default" : "destructive"}>
                        {d.passed ? "Aprovado" : "Reprovado"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
