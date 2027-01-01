import { useSearchParams } from "react-router-dom";
import { RefreshCw, FileSymlink, ShieldAlert, HardDrive, Info, Usb } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { PageLayout } from "@/components/layout/PageLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileTransferCharts } from "@/components/file-transfers/FileTransferCharts";
import { FileTransferTable } from "@/components/file-transfers/FileTransferTable";
import { formatBytes } from "@/components/file-transfers/format";
import {
  CHANNEL_LABELS,
  SENSITIVITY_LABELS,
  DETECTED_TRANSFER_CHANNELS,
  VERDICT_LABELS,
  useFileTransfers,
  type FileTransferFilters,
  type TransferChannel,
  type TransferSensitivity,
  type TransferVerdict,
} from "@/hooks/useFileTransfers";

const PERIODS = [1, 7, 30, 90];

export default function FileTransfersPage() {
  const [params, setParams] = useSearchParams();

  const filters: FileTransferFilters = {
    search: params.get("q") ?? "",
    channel: (params.get("channel") as TransferChannel | "all") ?? "all",
    verdict: (params.get("verdict") as TransferVerdict | "all") ?? "all",
    sensitivity: (params.get("sensitivity") as TransferSensitivity | "all") ?? "all",
    days: Number(params.get("days") ?? 7),
  };

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === "all") next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const { transfers, stats, byChannelOverTime, topSenders, isLoading, isError, refetch } =
    useFileTransfers(filters);

  return (
    <PageLayout
      title="Transferências de Arquivos"
      subtitle={
        "Rastreamento de arquivos em pasta removível (USB), Downloads, pasta de nuvem " +
        "e impressão — os canais que o agente instalado observa hoje"
      }
      actions={
        <Button variant="outline" onClick={() => void refetch()}>
          <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
          Atualizar
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          compact
          icon={FileSymlink}
          iconColor="text-primary"
          value={stats.total}
          title="Eventos no período"
        />
        <StatCard
          compact
          icon={HardDrive}
          iconColor="text-primary"
          value={formatBytes(stats.outboundBytes)}
          title="Volume de saída"
        />
        <StatCard
          compact
          icon={ShieldAlert}
          iconColor="text-destructive"
          value={`${stats.blocked} / ${stats.flagged}`}
          title="Bloqueadas / sinalizadas"
        />
        <StatCard
          compact
          icon={Usb}
          iconColor="text-primary"
          value={stats.removableDevices}
          title="Dispositivos USB distintos"
        />
      </div>

      <Card>
        <CardContent className="grid gap-4 p-4 md:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-2">
            <Label htmlFor="ft-search">Busca</Label>
            <Input
              id="ft-search"
              value={filters.search}
              onChange={(e) => update("q", e.target.value)}
              placeholder="Arquivo, domínio ou app"
              maxLength={120}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ft-channel">Canal</Label>
            <Select value={filters.channel} onValueChange={(v) => update("channel", v)}>
              <SelectTrigger id="ft-channel">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {DETECTED_TRANSFER_CHANNELS.map((c) => (
                  <SelectItem key={c} value={c}>
                    {CHANNEL_LABELS[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ft-verdict">Veredito</Label>
            <Select value={filters.verdict} onValueChange={(v) => update("verdict", v)}>
              <SelectTrigger id="ft-verdict">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                {(Object.keys(VERDICT_LABELS) as TransferVerdict[]).map((v) => (
                  <SelectItem key={v} value={v}>
                    {VERDICT_LABELS[v]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ft-sensitivity">Classificação</Label>
            <Select value={filters.sensitivity} onValueChange={(v) => update("sensitivity", v)}>
              <SelectTrigger id="ft-sensitivity">
                <SelectValue placeholder="Todas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                {(Object.keys(SENSITIVITY_LABELS) as TransferSensitivity[]).map((s) => (
                  <SelectItem key={s} value={s}>
                    {SENSITIVITY_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ft-days">Período</Label>
            <Select value={String(filters.days)} onValueChange={(v) => update("days", v)}>
              <SelectTrigger id="ft-days">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODS.map((d) => (
                  <SelectItem key={d} value={String(d)}>
                    Últimos {d} {d === 1 ? "dia" : "dias"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="text-muted-foreground flex items-start gap-2 p-4 text-sm">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p data-testid="canais-nao-detectados">
            Envio pelo navegador (upload), anexo de e-mail e pasta de rede ainda não são detectados
            pelo agente: não aparecem nesta tela. O agente observa o arquivo já gravado e sinaliza o
            evento; o bloqueio depende do recurso de bloqueio do próprio equipamento.
          </p>
        </CardContent>
      </Card>

      <FileTransferCharts
        byChannelOverTime={byChannelOverTime}
        topSenders={topSenders}
        isLoading={isLoading}
      />

      {/* Falha de carga vira ErrorEmptyState dentro do FileTransferTable. */}
      <FileTransferTable
        transfers={transfers}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => void refetch()}
      />
    </PageLayout>
  );
}
