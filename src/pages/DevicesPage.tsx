import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  MoreVertical,
  Trash2,
  Power,
  PowerOff,
  Eye,
  HardDrive,
  Radio,
  User,
  BarChart3,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { EmptyState } from "@/components/EmptyState";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { SearchInput } from "@/components/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/PageHeader";
import { useDevicesPage } from "@/hooks/useDevicesPage";
import { useChartColors } from "@/hooks/useChartColors";
import { label, DEVICE_TYPE } from "@/constants/labels";

const typeIcons: Record<string, React.ReactNode> = {
  desktop: <Monitor className="h-5 w-5" />,
  mobile: <Smartphone className="h-5 w-5" />,
  tablet: <Tablet className="h-5 w-5" />,
};

export default function DevicesPage() {
  const [chartsOpen, setChartsOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    deviceId: string;
    deviceName: string;
    action: "delete" | "deactivate";
  } | null>(null);
  const {
    devices,
    stats,
    filters,
    selectedDevice,
    isDetailsOpen,
    isLoading,
    isRefreshing,
    isError,
    refetch,
    handleFilterChange,
    handleViewDetails,
    handleCloseDetails,
    handleDeactivate,
    handleReactivate,
    handleDelete,
    handleRefresh,
    isDeactivating,
    isDeleting,
  } = useDevicesPage();
  const navigate = useNavigate();
  const colors = useChartColors();

  const typeData = useMemo(
    () =>
      [
        { name: "Desktop", value: stats.desktop, color: colors.primary },
        { name: "Mobile", value: stats.mobile, color: colors.accent },
        {
          name: "Tablet",
          value: Math.max(0, stats.total - stats.desktop - stats.mobile),
          color: colors.warning,
        },
      ].filter((d) => d.value > 0),
    [stats, colors]
  );

  const statusData = useMemo(
    () =>
      [
        { name: "Ativos", value: stats.active, color: colors.success },
        { name: "Inativos", value: stats.total - stats.active, color: colors.muted },
      ].filter((d) => d.value > 0),
    [stats, colors]
  );

  // OS distribution
  const osData = useMemo(() => {
    const osMap: Record<string, number> = {};
    devices.forEach((d) => {
      const os = d.os_name || "Desconhecido";
      osMap[os] = (osMap[os] || 0) + 1;
    });
    return Object.entries(osMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [devices]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispositivos"
        description="Gerencie dispositivos monitorados"
        showBackButton={false}
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className=""
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-2 p-3">
            <HardDrive className="text-muted-foreground h-5 w-5 shrink-0" />
            <div className="min-w-0">
              <p className="text-2xl leading-7 font-semibold tabular-nums">{stats.total}</p>
              <p className="text-muted-foreground truncate text-xs">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-2 p-3">
            <Power className="text-success h-5 w-5 shrink-0" />
            <div className="min-w-0">
              <p className="text-2xl leading-7 font-semibold tabular-nums">{stats.active}</p>
              <p className="text-muted-foreground truncate text-xs">Ativos</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-2 p-3">
            <Monitor className="text-primary h-5 w-5 shrink-0" />
            <div className="min-w-0">
              <p className="text-2xl leading-7 font-semibold tabular-nums">{stats.desktop}</p>
              <p className="text-muted-foreground truncate text-xs">Desktop</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-2 p-3">
            <Smartphone className="text-accent h-5 w-5 shrink-0" />
            <div className="min-w-0">
              <p className="text-2xl leading-7 font-semibold tabular-nums">{stats.mobile}</p>
              <p className="text-muted-foreground truncate text-xs">Mobile</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Collapsible open={chartsOpen} onOpenChange={setChartsOpen}>
        <CollapsibleContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Por Tipo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={typeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {typeData.map((d, i) => (
                          <Cell key={i} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4">
                  {typeData.map((d) => (
                    <div key={d.name} className="flex items-center gap-1.5 text-xs">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-muted-foreground">{d.name}</span>
                      <span className="font-medium">{d.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {statusData.map((d, i) => (
                          <Cell key={i} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4">
                  {statusData.map((d) => (
                    <div key={d.name} className="flex items-center gap-1.5 text-xs">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-muted-foreground">{d.name}</span>
                      <span className="font-medium">{d.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Por Sistema Operacional</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={osData}
                      layout="vertical"
                      margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                      <XAxis
                        type="number"
                        tick={{ fill: colors.muted, fontSize: 12 }}
                        stroke={colors.border}
                        allowDecimals={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fill: colors.muted, fontSize: 12 }}
                        stroke={colors.border}
                        width={80}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar
                        dataKey="value"
                        name="Dispositivos"
                        fill={colors.info}
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Filters */}
      <Collapsible open={chartsOpen} onOpenChange={setChartsOpen}>
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={filters.search}
            onChange={(value) => handleFilterChange("search", value)}
            placeholder="Buscar por nome ou IP..."
            className="min-w-[200px] flex-1"
          />
          <Select value={filters.type} onValueChange={(v) => handleFilterChange("type", v)}>
            <SelectTrigger className="h-9 w-[140px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="desktop">Desktop</SelectItem>
              <SelectItem value="mobile">Mobile</SelectItem>
              <SelectItem value="tablet">Tablet</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filters.status} onValueChange={(v) => handleFilterChange("status", v)}>
            <SelectTrigger className="h-9 w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Ativos</SelectItem>
              <SelectItem value="inactive">Inativos</SelectItem>
            </SelectContent>
          </Select>
          <CollapsibleTrigger asChild>
            <Button size="sm" variant="outline" className="">
              <BarChart3 className="mr-2 h-4 w-4" /> Gráficos
            </Button>
          </CollapsibleTrigger>
        </div>
      </Collapsible>

      {/* Devices Table */}
      {isError && devices.length === 0 ? (
        <Card>
          <CardContent className="py-0">
            <ErrorEmptyState
              title="Não foi possível carregar os dispositivos"
              errorMessage="A lista de dispositivos da frota não pôde ser carregada agora."
              onRetry={refetch}
            />
          </CardContent>
        </Card>
      ) : devices.length === 0 ? (
        <Card>
          <CardContent className="py-0">
            <EmptyState
              icon={HardDrive}
              title="Nenhum dispositivo encontrado"
              description="Registre dispositivos para monitorar e gerenciar a frota da empresa."
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="divide-y p-0">
            {devices.map((device) => (
              <div
                key={device.id}
                className="hover:bg-accent/50 flex items-center justify-between px-4 py-2"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="bg-muted shrink-0 rounded-md p-1.5">
                    {typeIcons[device.device_type] || <Monitor className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm leading-5 font-medium">{device.name}</p>
                      <Badge variant={device.is_active ? "default" : "secondary"}>
                        {device.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                    <div className="text-muted-foreground flex flex-wrap gap-x-3 text-xs">
                      {device.os_name && (
                        <span>
                          {device.os_name} {device.os_version}
                        </span>
                      )}
                      {device.ip_address && <span>IP: {device.ip_address}</span>}
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {(device as { employee?: { name: string } }).employee?.name}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {device.last_seen && (
                    <span className="text-muted-foreground text-xs">
                      {formatDistanceToNow(new Date(device.last_seen), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  )}
                  {device.agent_version && (
                    <Badge variant="outline" className="text-xs">
                      v{device.agent_version}
                    </Badge>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label="Ações do dispositivo">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleViewDetails(device)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Detalhes
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(`/agents/${device.id}/live`)}>
                        <Radio className="mr-2 h-4 w-4" />
                        Visualização remota
                      </DropdownMenuItem>
                      {device.is_active ? (
                        <DropdownMenuItem
                          onClick={() =>
                            setPendingAction({
                              deviceId: device.id,
                              deviceName: device.name,
                              action: "deactivate",
                            })
                          }
                        >
                          <PowerOff className="mr-2 h-4 w-4" />
                          Desativar
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => handleReactivate(device.id)}>
                          <Power className="mr-2 h-4 w-4" />
                          Reativar
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() =>
                          setPendingAction({
                            deviceId: device.id,
                            deviceName: device.name,
                            action: "delete",
                          })
                        }
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remover
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Device Detail Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={handleCloseDetails}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalhes do Dispositivo</DialogTitle>
          </DialogHeader>
          {selectedDevice && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-muted-foreground text-sm">Nome</span>
                  <p className="font-medium">{selectedDevice.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Tipo</span>
                  <p>{label(DEVICE_TYPE, selectedDevice.device_type)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Sistema</span>
                  <p>
                    {selectedDevice.os_name} {selectedDevice.os_version}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Status</span>
                  <Badge variant={selectedDevice.is_active ? "default" : "secondary"}>
                    {selectedDevice.is_active ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">IP</span>
                  <p>{selectedDevice.ip_address || "N/A"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">MAC</span>
                  <p>{selectedDevice.mac_address || "N/A"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Agent</span>
                  <p>{selectedDevice.agent_version || "N/A"}</p>
                </div>
                <div>
                  <span className="text-muted-foreground text-sm">Última Atividade</span>
                  <p>
                    {selectedDevice.last_seen
                      ? formatDistanceToNow(new Date(selectedDevice.last_seen), {
                          addSuffix: true,
                          locale: ptBR,
                        })
                      : "N/A"}
                  </p>
                </div>
              </div>
              <DialogFooter className="gap-2">
                {selectedDevice.is_active ? (
                  <Button
                    variant="outline"
                    onClick={() =>
                      setPendingAction({
                        deviceId: selectedDevice.id,
                        deviceName: selectedDevice.name,
                        action: "deactivate",
                      })
                    }
                    disabled={isDeactivating}
                  >
                    Desativar
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => handleReactivate(selectedDevice.id)}>
                    Reativar
                  </Button>
                )}
                <Button
                  variant="destructive"
                  onClick={() =>
                    setPendingAction({
                      deviceId: selectedDevice.id,
                      deviceName: selectedDevice.name,
                      action: "delete",
                    })
                  }
                  disabled={isDeleting}
                >
                  Remover
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingAction?.action === "delete"
                ? `Excluir dispositivo ${pendingAction.deviceName}?`
                : `Desativar dispositivo ${pendingAction?.deviceName}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingAction?.action === "delete"
                ? "O cadastro do dispositivo e removido em definitivo. O computador para de aparecer na lista e o agente precisa ser cadastrado de novo para voltar a reportar."
                : "O dispositivo fica inativo e deixa de receber politicas ate ser reativado. Voce pode reativar depois pelo mesmo menu."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (!pendingAction) return;
                if (pendingAction.action === "delete") handleDelete(pendingAction.deviceId);
                else handleDeactivate(pendingAction.deviceId);
                setPendingAction(null);
              }}
            >
              {pendingAction?.action === "delete" ? "Excluir" : "Desativar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { DevicesPage };
