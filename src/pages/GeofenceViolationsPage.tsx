import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Search,
  MapPin,
  Smartphone,
  Calendar as CalendarIcon,
  Download,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { DateRangePicker } from "@/components/DateRangePicker";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useGeofenceViolations } from "@/hooks/useGeofenceViolations";
import { generateGeofencePDFReport } from "@/utils/geofenceReport";

export default function GeofenceViolationsPage() {
  const { toast } = useToast();
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [deviceFilter, setDeviceFilter] = useState("");
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });

  const {
    data: violations = [],
    isLoading,
    isError,
    refetch,
  } = useGeofenceViolations({
    employeeName: employeeFilter || undefined,
    device: deviceFilter || undefined,
    startDate: dateRange.from?.toISOString(),
    endDate: dateRange.to?.toISOString(),
  });

  const handleExport = () => {
    if (violations.length === 0) {
      toast({ title: "Sem dados para exportar", variant: "destructive" });
      return;
    }

    const period = dateRange.from
      ? `${format(dateRange.from, "MMMM yyyy", { locale: ptBR })}`
      : "Geral";

    generateGeofencePDFReport(
      violations as unknown as Parameters<typeof generateGeofencePDFReport>[0],
      period
    );
    toast({ title: "Relatório PDF gerado com sucesso!" });
  };

  return (
    <div className="space-y-3">
      <PageHeader
        title="Alertas de Geofencing"
        description="Monitoramento em tempo real de violações de cercas geográficas"
        showBackButton={false}
        actions={
          <Button variant="outline" onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Baixar PDF
          </Button>
        }
      />

      {/* Indicadores em faixa: numero e legenda lado a lado, 72 px de altura */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        <div className="bg-card flex items-center gap-3 rounded-md border p-3">
          <AlertTriangle className="text-destructive h-5 w-5 shrink-0" />
          <div className="min-w-0">
            <p className="text-2xl leading-7 font-semibold tabular-nums">{violations.length}</p>
            <p className="text-muted-foreground truncate text-xs">Total de Violações</p>
          </div>
        </div>
        <div className="bg-card flex items-center gap-3 rounded-md border p-3">
          <Smartphone className="text-primary h-5 w-5 shrink-0" />
          <div className="min-w-0">
            <p className="text-2xl leading-7 font-semibold tabular-nums">
              {new Set(violations.map((v) => v.device)).size}
            </p>
            <p className="text-muted-foreground truncate text-xs">Dispositivos Ativos</p>
          </div>
        </div>
        <div className="bg-card flex items-center gap-3 rounded-md border p-3">
          <MapPin className="text-warning h-5 w-5 shrink-0" />
          <div className="min-w-0">
            <p className="text-2xl leading-7 font-semibold tabular-nums">
              {new Set(violations.map((v) => v.nearest_geofence_id)).size}
            </p>
            <p className="text-muted-foreground truncate text-xs">Zonas com Ocorrências</p>
          </div>
        </div>
      </div>

      {/* Filtros em uma linha, sem cartao: o rotulo vive no aria-label */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
          <Input
            placeholder="Funcionário"
            aria-label="Funcionário"
            className="h-9 w-[200px] pl-8"
            value={employeeFilter}
            onChange={(e) => setEmployeeFilter(e.target.value)}
          />
        </div>
        <div className="relative">
          <Smartphone className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
          <Input
            placeholder="Dispositivo"
            aria-label="Dispositivo"
            className="h-9 w-[200px] pl-8"
            value={deviceFilter}
            onChange={(e) => setDeviceFilter(e.target.value)}
          />
        </div>
        <div className="w-[220px]">
          <DateRangePicker
            value={
              dateRange.from && dateRange.to
                ? { from: dateRange.from, to: dateRange.to }
                : undefined
            }
            onChange={(range) => setDateRange({ from: range?.from, to: range?.to })}
          />
        </div>
      </div>

      {/* Violations Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-4 p-8">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : isError && violations.length === 0 ? (
            <div className="py-8">
              <ErrorEmptyState
                title="Não foi possível carregar os alertas"
                errorMessage="As violações de cerca geográfica não puderam ser lidas agora."
                onRetry={() => void refetch()}
              />
            </div>
          ) : violations.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon={MapPin}
                title="Nenhum alerta encontrado"
                description="Nenhuma violação de geofence foi registrada com os filtros aplicados."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data/Hora</TableHead>
                    <TableHead>Funcionário</TableHead>
                    <TableHead>Dispositivo</TableHead>
                    <TableHead>Localização</TableHead>
                    <TableHead>Distância</TableHead>
                    <TableHead>Medida tomada</TableHead>
                    <TableHead className="text-right">Mapa</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {violations.map((violation) => (
                    <TableRow key={violation.id}>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="text-muted-foreground h-3 w-3" />
                          {format(new Date(violation.created_at), "dd/MM/yy HH:mm", {
                            locale: ptBR,
                          })}
                        </div>
                      </TableCell>
                      <TableCell
                        className="max-w-[200px] truncate font-medium"
                        title={violation.employee_name}
                      >
                        {violation.employee_name}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate" title={violation.device}>
                        {violation.device}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate" title={violation.detected_address}>
                          {violation.detected_address || "Endereço não detectado"}
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {violation.distance_meters}m
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            violation.action_taken === "blocked" ? "destructive" : "secondary"
                          }
                        >
                          {violation.action_taken === "blocked" ? "Bloqueado" : "Notificado"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Ver no mapa"
                          title="Ver no Mapa"
                          disabled={!violation.latitude || !violation.longitude}
                          onClick={() =>
                            window.open(
                              `https://www.google.com/maps?q=${violation.latitude},${violation.longitude}`,
                              "_blank",
                              "noopener,noreferrer"
                            )
                          }
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
