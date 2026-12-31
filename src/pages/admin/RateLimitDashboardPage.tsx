import { useCallback, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  Building2,
  Gauge,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/EmptyStates";
import { DataError } from "@/components/ui/DataState";
import {
  RateLimitOverride,
  RateLimitOverrideInput,
  RateLimitSettings,
  useRateLimitDashboardPage,
} from "@/hooks/useRateLimitDashboardPage";
import { useRateLimitAlerts } from "@/hooks/useRateLimitLogs";

interface SettingsFormData {
  endpoint: string;
  max_requests: string;
  window_seconds: string;
  block_duration_seconds: string;
  is_active: boolean;
  company_id: string;
}

const EMPTY_FORM: SettingsFormData = {
  endpoint: "",
  max_requests: "60",
  window_seconds: "60",
  block_duration_seconds: "300",
  is_active: true,
  company_id: "",
};

interface OverrideFormData {
  company_id: string;
  endpoint: string;
  max_requests: string;
  window_seconds: string;
  note: string;
}

const EMPTY_OVERRIDE_FORM: OverrideFormData = {
  company_id: "",
  endpoint: "",
  max_requests: "120",
  window_seconds: "",
  note: "",
};

// Valor do Select para o limite global: o Radix nao aceita string vazia.
const GLOBAL_SCOPE = "__global__";

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("pt-BR");
};

export default function RateLimitDashboardPage() {
  const {
    logs,
    settings,
    companies,
    overrides,
    stats,
    filters,
    isLoading,
    isError,
    error,
    overridesQuery,
    isRefreshing,
    handleFilterChange,
    handleUpdateSettings,
    handleCreateSettings,
    handleDeleteSettings,
    handleSaveOverride,
    handleDeleteOverride,
    handleRefresh,
    isUpdating,
    isCreating,
    isDeleting,
    isSavingOverride,
    isDeletingOverride,
  } = useRateLimitDashboardPage();
  const alertsQuery = useRateLimitAlerts();
  const alertsQueryAlerts = alertsQuery.data ?? [];

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<RateLimitSettings | null>(null);
  const [deleting, setDeleting] = useState<RateLimitSettings | null>(null);
  const [form, setForm] = useState<SettingsFormData>(EMPTY_FORM);

  const [isOverrideDialogOpen, setIsOverrideDialogOpen] = useState(false);
  const [editingOverride, setEditingOverride] = useState<RateLimitOverride | null>(null);
  const [deletingOverride, setDeletingOverride] = useState<RateLimitOverride | null>(null);
  const [overrideForm, setOverrideForm] = useState<OverrideFormData>(EMPTY_OVERRIDE_FORM);

  const endpointOptions = useMemo(() => {
    const values = new Set<string>();
    settings.forEach((item) => values.add(item.endpoint));
    logs.forEach((item) => values.add(item.endpoint));
    return Array.from(values).sort((a, b) => a.localeCompare(b));
  }, [settings, logs]);

  const identifierTypes = useMemo(
    () => Array.from(new Set(logs.map((item) => item.identifier_type))).sort(),
    [logs]
  );

  const companyName = useCallback(
    (id: string | null) =>
      (id ? companies.find((item) => item.id === id)?.name : undefined) ?? null,
    [companies]
  );

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setIsDialogOpen(true);
  };

  const openEdit = (item: RateLimitSettings) => {
    setEditing(item);
    setForm({
      endpoint: item.endpoint,
      max_requests: String(item.max_requests),
      window_seconds: String(item.window_seconds),
      block_duration_seconds: String(item.block_duration_seconds),
      is_active: item.is_active,
      company_id: item.company_id ?? "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  // A unicidade e por (endpoint, empresa): o limite global e o da empresa A convivem.
  const duplicateEndpoint = settings.some(
    (item) =>
      item.endpoint === form.endpoint.trim() &&
      (item.company_id ?? "") === form.company_id &&
      item.id !== editing?.id
  );

  const canSubmit =
    form.endpoint.trim().length > 0 &&
    Number(form.max_requests) > 0 &&
    Number(form.window_seconds) > 0 &&
    Number(form.block_duration_seconds) >= 0 &&
    !duplicateEndpoint;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const payload = {
      endpoint: form.endpoint.trim(),
      max_requests: Math.trunc(Number(form.max_requests)),
      window_seconds: Math.trunc(Number(form.window_seconds)),
      block_duration_seconds: Math.trunc(Number(form.block_duration_seconds)),
      is_active: form.is_active,
    };
    if (editing) {
      handleUpdateSettings({ id: editing.id, ...payload });
    } else {
      handleCreateSettings({ ...payload, company_id: form.company_id || null });
    }
    closeDialog();
  };

  const openCreateOverride = () => {
    setEditingOverride(null);
    setOverrideForm(EMPTY_OVERRIDE_FORM);
    setIsOverrideDialogOpen(true);
  };

  const openEditOverride = (item: RateLimitOverride) => {
    setEditingOverride(item);
    setOverrideForm({
      company_id: item.company_id,
      endpoint: item.endpoint,
      max_requests: String(item.max_requests),
      window_seconds: item.window_seconds === null ? "" : String(item.window_seconds),
      note: item.note ?? "",
    });
    setIsOverrideDialogOpen(true);
  };

  const closeOverrideDialog = () => {
    setIsOverrideDialogOpen(false);
    setEditingOverride(null);
    setOverrideForm(EMPTY_OVERRIDE_FORM);
  };

  // A chave e (empresa, endpoint): um override por par.
  const duplicateOverride = overrides.some(
    (item) =>
      item.company_id === overrideForm.company_id &&
      item.endpoint === overrideForm.endpoint.trim() &&
      !(
        editingOverride &&
        editingOverride.company_id === item.company_id &&
        editingOverride.endpoint === item.endpoint
      )
  );

  const windowSecondsValue = overrideForm.window_seconds.trim();
  const canSubmitOverride =
    overrideForm.company_id.length > 0 &&
    overrideForm.endpoint.trim().length > 0 &&
    Number(overrideForm.max_requests) > 0 &&
    (windowSecondsValue === "" || Number(windowSecondsValue) > 0) &&
    !duplicateOverride;

  const handleSubmitOverride = () => {
    if (!canSubmitOverride) return;
    const payload: RateLimitOverrideInput = {
      company_id: overrideForm.company_id,
      endpoint: overrideForm.endpoint.trim(),
      max_requests: Math.trunc(Number(overrideForm.max_requests)),
      window_seconds: windowSecondsValue === "" ? null : Math.trunc(Number(windowSecondsValue)),
      note: overrideForm.note.trim() || null,
    };
    handleSaveOverride(
      payload,
      editingOverride
        ? { company_id: editingOverride.company_id, endpoint: editingOverride.endpoint }
        : undefined
    );
    closeOverrideDialog();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rate Limiting"
        description="Volume de requisições por identificador e os limites aplicados por endpoint nas edge functions."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              Atualizar
            </Button>
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Novo limite
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Requisições observadas</CardDescription>
            <CardTitle className="text-2xl">
              {stats.totalRequests.toLocaleString("pt-BR")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            Soma das janelas lidas abaixo
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Identificadores únicos</CardDescription>
            <CardTitle className="text-2xl">{stats.uniqueIdentifiers}</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            IPs, usuários ou agentes distintos
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Endpoints mais chamados</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {stats.topEndpoints.length === 0 ? (
              <p className="text-muted-foreground text-xs">Sem dados no período</p>
            ) : (
              stats.topEndpoints.map(([endpoint, total]) => (
                <div key={endpoint} className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs">{endpoint}</span>
                  <span className="text-muted-foreground text-xs">{total}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Identificadores mais ativos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {stats.topIdentifiers.length === 0 ? (
              <p className="text-muted-foreground text-xs">Sem dados no período</p>
            ) : (
              stats.topIdentifiers.map(([identifier, total]) => (
                <div key={identifier} className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs">{identifier}</span>
                  <span className="text-muted-foreground text-xs">{total}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="h-5 w-5" />
            Limites por endpoint
          </CardTitle>
          <CardDescription>
            O servidor resolve o teto nesta ordem: limite da empresa, limite global e, se não houver
            nenhum, o default do código. Sem empresa selecionada, o limite vale para todas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
          ) : isError ? (
            <DataError
              title="Não foi possível ler os limites"
              error={error}
              onRetry={handleRefresh}
            />
          ) : settings.length === 0 ? (
            <EmptyState
              icon={Gauge}
              title="Nenhum limite configurado"
              description="Crie um limite para reduzir abuso em um endpoint específico."
              primaryAction={{ label: "Criar limite", onClick: openCreate, icon: Plus }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Escopo</TableHead>
                  <TableHead>Requisições</TableHead>
                  <TableHead className="hidden md:table-cell">Janela</TableHead>
                  <TableHead className="hidden md:table-cell">Bloqueio</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settings.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs">{item.endpoint}</TableCell>
                    <TableCell>
                      {item.company_id ? (
                        <Badge variant="outline">{companyName(item.company_id) ?? "Empresa"}</Badge>
                      ) : (
                        <Badge variant="secondary">Global</Badge>
                      )}
                    </TableCell>
                    <TableCell>{item.max_requests}</TableCell>
                    <TableCell className="hidden md:table-cell">{item.window_seconds}s</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {item.block_duration_seconds}s
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={item.is_active}
                          onCheckedChange={(checked) =>
                            handleUpdateSettings({ id: item.id, is_active: checked })
                          }
                          aria-label={`Ativar limite de ${item.endpoint}`}
                        />
                        <Badge variant={item.is_active ? "default" : "secondary"}>
                          {item.is_active ? "Ativo" : "Inativo"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleting(item)}>
                        <Trash2 className="text-destructive h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Override por empresa
            </CardTitle>
            <CardDescription>
              Nível mais alto da resolução: um override vale acima do limite da empresa e do limite
              global para o endpoint indicado. Janela vazia herda a do nível de baixo.
            </CardDescription>
          </div>
          <Button variant="outline" onClick={openCreateOverride}>
            <Plus className="mr-2 h-4 w-4" />
            Novo override
          </Button>
        </CardHeader>
        <CardContent>
          {overridesQuery.isError ? (
            <DataError
              title="Não foi possível ler as exceções por empresa"
              error={overridesQuery.error as Error}
              onRetry={() => void overridesQuery.refetch()}
            />
          ) : overridesQuery.isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
          ) : overrides.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="Nenhum override por empresa"
              description="Crie um override quando uma empresa precisa de um teto diferente do plano e do global."
              primaryAction={{
                label: "Criar override",
                onClick: openCreateOverride,
                icon: Plus,
              }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Empresa</TableHead>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Requisições</TableHead>
                  <TableHead className="hidden md:table-cell">Janela</TableHead>
                  <TableHead className="hidden lg:table-cell">Observação</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {overrides.map((item) => (
                  <TableRow key={`${item.company_id}:${item.endpoint}`}>
                    <TableCell>
                      <Badge variant="outline">
                        {companyName(item.company_id) ?? item.company_id}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{item.endpoint}</TableCell>
                    <TableCell>{item.max_requests}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {item.window_seconds === null ? "herdada" : `${item.window_seconds}s`}
                    </TableCell>
                    <TableCell className="hidden max-w-[240px] truncate text-xs lg:table-cell">
                      {item.note ?? "-"}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button variant="ghost" size="icon" onClick={() => openEditOverride(item)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeletingOverride(item)}>
                        <Trash2 className="text-destructive h-4 w-4" />
                      </Button>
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
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Requisições registradas
          </CardTitle>
          <CardDescription>
            Últimas 100 janelas de contagem registradas pelo rate limiter.
          </CardDescription>
          <div className="grid gap-2 pt-4 sm:grid-cols-3">
            <Input
              value={filters.search}
              onChange={(event) => handleFilterChange("search", event.target.value)}
              placeholder="Buscar identificador"
            />
            <Select
              value={filters.endpoint}
              onValueChange={(value) => handleFilterChange("endpoint", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Endpoint" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os endpoints</SelectItem>
                {endpointOptions.map((endpoint) => (
                  <SelectItem key={endpoint} value={endpoint}>
                    {endpoint}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.identifierType}
              onValueChange={(value) => handleFilterChange("identifierType", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                {identifierTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <AlertCircle className="text-destructive h-8 w-8" />
              <p className="text-muted-foreground text-sm">
                {error?.message ?? "Não foi possível carregar os logs de rate limit."}
              </p>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                Tentar novamente
              </Button>
            </div>
          ) : logs.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="Nenhuma requisição no período"
              description="Ajuste os filtros ou aguarde novas chamadas as edge functions."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Identificador</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Requisições</TableHead>
                  <TableHead className="hidden md:table-cell">Janela</TableHead>
                  <TableHead className="hidden lg:table-cell">Registrado em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs">{log.identifier}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{log.identifier_type}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{log.endpoint}</TableCell>
                    <TableCell>{log.request_count ?? 0}</TableCell>
                    <TableCell className="hidden text-xs md:table-cell">
                      {formatDateTime(log.window_start)}
                    </TableCell>
                    <TableCell className="hidden text-xs lg:table-cell">
                      {formatDateTime(log.created_at)}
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
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Estouros de limite
          </CardTitle>
          <CardDescription>
            Registros de rate_limit_violations gravados pelo limitador quando um identificador
            passou do limite do plano. Cada linha e uma janela que estourou.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {alertsQuery.isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
          ) : alertsQuery.isError ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <AlertCircle className="text-destructive h-8 w-8" />
              <p className="text-muted-foreground text-sm">
                {(alertsQuery.error as Error)?.message ??
                  "Não foi possível carregar os estouros de limite."}
              </p>
              <Button variant="outline" size="sm" onClick={() => void alertsQuery.refetch()}>
                Tentar novamente
              </Button>
            </div>
          ) : alertsQueryAlerts.length === 0 ? (
            <EmptyState
              icon={AlertCircle}
              title="Nenhum estouro registrado"
              description="Nenhum identificador ultrapassou o limite no período monitorado."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Identificador</TableHead>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Requisições</TableHead>
                  <TableHead className="hidden md:table-cell">Limite</TableHead>
                  <TableHead className="hidden md:table-cell">Janela</TableHead>
                  <TableHead className="hidden lg:table-cell">Registrado em</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alertsQueryAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell className="font-mono text-xs">{alert.bucket_key}</TableCell>
                    <TableCell className="font-mono text-xs">{alert.endpoint ?? "-"}</TableCell>
                    <TableCell>
                      <Badge variant={alert.hits > alert.limit_max ? "destructive" : "outline"}>
                        {alert.hits}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{alert.limit_max}</TableCell>
                    <TableCell className="hidden md:table-cell">{alert.window_seconds}s</TableCell>
                    <TableCell className="hidden text-xs lg:table-cell">
                      {formatDateTime(alert.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => (open ? setIsDialogOpen(true) : closeDialog())}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar limite" : "Novo limite"}</DialogTitle>
            <DialogDescription>
              Vale para todas as chamadas ao endpoint nas edge functions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rate-limit-scope">Escopo</Label>
              <Select
                value={form.company_id || GLOBAL_SCOPE}
                onValueChange={(value) =>
                  setForm({ ...form, company_id: value === GLOBAL_SCOPE ? "" : value })
                }
                disabled={!!editing}
              >
                <SelectTrigger id="rate-limit-scope">
                  <SelectValue placeholder="Global" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={GLOBAL_SCOPE}>Global (todas as empresas)</SelectItem>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-muted-foreground text-xs">
                O limite da empresa tem precedência sobre o global.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rate-limit-endpoint">Endpoint</Label>
              <Input
                id="rate-limit-endpoint"
                value={form.endpoint}
                onChange={(event) => setForm({ ...form, endpoint: event.target.value })}
                placeholder="Ex.: send-whatsapp"
                disabled={!!editing}
              />
              {duplicateEndpoint && (
                <p className="text-destructive text-xs">Já existe um limite para este endpoint.</p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="rate-limit-max">Requisições</Label>
                <Input
                  id="rate-limit-max"
                  type="number"
                  min={1}
                  value={form.max_requests}
                  onChange={(event) => setForm({ ...form, max_requests: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rate-limit-window">Janela (s)</Label>
                <Input
                  id="rate-limit-window"
                  type="number"
                  min={1}
                  value={form.window_seconds}
                  onChange={(event) => setForm({ ...form, window_seconds: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rate-limit-block">Bloqueio (s)</Label>
                <Input
                  id="rate-limit-block"
                  type="number"
                  min={0}
                  value={form.block_duration_seconds}
                  onChange={(event) =>
                    setForm({ ...form, block_duration_seconds: event.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="text-sm font-medium">Ativo</p>
                <p className="text-muted-foreground text-xs">
                  Desative para ignorar este limite sem apagar a configuração.
                </p>
              </div>
              <Switch
                checked={form.is_active}
                onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={!canSubmit || isUpdating || isCreating}>
              {(isUpdating || isCreating) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isOverrideDialogOpen}
        onOpenChange={(open) => (open ? setIsOverrideDialogOpen(true) : closeOverrideDialog())}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingOverride ? "Editar override" : "Novo override"}</DialogTitle>
            <DialogDescription>
              O override substitui o limite do endpoint para esta empresa, qualquer que seja o
              plano.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="override-company">Empresa</Label>
              <Select
                value={overrideForm.company_id}
                onValueChange={(value) => setOverrideForm({ ...overrideForm, company_id: value })}
                disabled={!!editingOverride}
              >
                <SelectTrigger id="override-company">
                  <SelectValue placeholder="Selecione a empresa" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="override-endpoint">Endpoint</Label>
              <Input
                id="override-endpoint"
                value={overrideForm.endpoint}
                onChange={(event) =>
                  setOverrideForm({ ...overrideForm, endpoint: event.target.value })
                }
                placeholder="Ex.: ocr-screenshot"
                disabled={!!editingOverride}
              />
              {duplicateOverride && (
                <p className="text-destructive text-xs">
                  Já existe um override para esta empresa neste endpoint.
                </p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="override-max">Requisições</Label>
                <Input
                  id="override-max"
                  type="number"
                  min={1}
                  value={overrideForm.max_requests}
                  onChange={(event) =>
                    setOverrideForm({ ...overrideForm, max_requests: event.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="override-window">Janela (s)</Label>
                <Input
                  id="override-window"
                  type="number"
                  min={1}
                  value={overrideForm.window_seconds}
                  onChange={(event) =>
                    setOverrideForm({ ...overrideForm, window_seconds: event.target.value })
                  }
                  placeholder="Herdar"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="override-note">Observação</Label>
              <Input
                id="override-note"
                value={overrideForm.note}
                onChange={(event) => setOverrideForm({ ...overrideForm, note: event.target.value })}
                placeholder="Ex.: contrato enterprise, pico de campanha"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeOverrideDialog}>
              Cancelar
            </Button>
            <Button
              onClick={handleSubmitOverride}
              disabled={!canSubmitOverride || isSavingOverride}
            >
              {isSavingOverride && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingOverride ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deletingOverride}
        onOpenChange={(open) => !open && setDeletingOverride(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir override</AlertDialogTitle>
            <AlertDialogDescription>
              A empresa &quot;{companyName(deletingOverride?.company_id ?? null) ?? "-"}&quot; volta
              a usar o limite da empresa e o global para &quot;{deletingOverride?.endpoint}&quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deletingOverride) {
                  handleDeleteOverride({
                    company_id: deletingOverride.company_id,
                    endpoint: deletingOverride.endpoint,
                  });
                }
                setDeletingOverride(null);
              }}
              disabled={isDeletingOverride}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir limite?</AlertDialogTitle>
            <AlertDialogDescription>
              O endpoint &quot;{deleting?.endpoint}&quot; volta a usar o default do código.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deleting) handleDeleteSettings(deleting.id);
                setDeleting(null);
              }}
              disabled={isDeleting}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
