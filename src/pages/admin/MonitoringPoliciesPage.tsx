import {
  Camera,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  PowerOff,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { StatCard } from "@/components/StatCard";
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
import { Textarea } from "@/components/ui/textarea";
import { CapturaConsentCard } from "@/components/monitoring/CapturaConsentCard";
import { useMonitoringPoliciesPage } from "@/hooks/useMonitoringPoliciesPage";

import { SearchInput } from "@/components/ui/SearchInput";
const appliesToLabel: Record<string, string> = {
  all: "Todos",
  teams: "Equipes",
  employees: "Funcionários",
};

export default function MonitoringPoliciesPage() {
  const {
    searchTerm,
    setSearchTerm,
    isDialogOpen,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    editingPolicy,
    deletingPolicy,
    setDeletingPolicy,
    formData,
    setFormData,
    policies,
    stats,
    isLoading,
    isError,
    refetch,
    isCreating,
    isUpdating,
    isDeleting,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseDialog,
    handleSubmit,
    handleDelete,
  } = useMonitoringPoliciesPage();

  const isSaving = isCreating || isUpdating;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Políticas de monitoramento"
        description="Define o que e coletado dos aparelhos: capturas de tela, aplicativos, sites, localização e detecção de inatividade."
        showBackButton={false}
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Nova política
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard compact title="Políticas" value={stats.total} icon={Sliders} />
        <StatCard compact title="Ativas" value={stats.active} icon={ShieldCheck} />
        <StatCard compact title="Com captura de tela" value={stats.withScreenshots} icon={Camera} />
        <StatCard compact title="Com localização" value={stats.withLocation} icon={MapPin} />
      </div>

      <CapturaConsentCard />

      <Card>
        <CardHeader>
          <CardTitle>Configurações cadastradas</CardTitle>
          <CardDescription>
            Cada política é uma entrada de configuração lida pelo agente instalado no aparelho.
          </CardDescription>
          <SearchInput
            className="max-w-sm"
            value={searchTerm}
            onChange={(v) => setSearchTerm(v)}
            aria-label="Buscar por nome"
            placeholder="Buscar por nome"
          />
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-muted-foreground flex items-center justify-center py-12">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Carregando politicas...
            </div>
          ) : isError && policies.length === 0 ? (
            <ErrorEmptyState
              title="Não foi possível carregar as políticas"
              errorMessage="As políticas de monitoramento não puderam ser carregadas agora."
              onRetry={() => void refetch()}
            />
          ) : policies.length === 0 ? (
            <div className="text-muted-foreground py-12 text-center text-sm">
              {searchTerm
                ? "Nenhuma política encontrada para essa busca."
                : "Nenhuma política cadastrada. Crie a primeira para definir o que os aparelhos coletam."}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Política</TableHead>
                  <TableHead>Captura</TableHead>
                  <TableHead>Aplicação</TableHead>
                  <TableHead>Coleta</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {policies.map((policy) => (
                  <TableRow key={policy.id}>
                    <TableCell>
                      <div className="max-w-[280px] truncate font-medium" title={policy.name}>
                        {policy.name}
                      </div>
                      {policy.description ? (
                        <div
                          className="text-muted-foreground max-w-[280px] truncate text-xs"
                          title={policy.description}
                        >
                          {policy.description}
                        </div>
                      ) : null}
                    </TableCell>
                    <TableCell className="py-1 whitespace-nowrap">
                      {policy.screenshot_interval > 0
                        ? `a cada ${policy.screenshot_interval}s`
                        : "desligada"}
                    </TableCell>
                    <TableCell className="py-1 whitespace-nowrap">
                      {appliesToLabel[policy.applies_to] ?? policy.applies_to}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-nowrap gap-1">
                        {policy.app_tracking && <Badge variant="secondary">Apps</Badge>}
                        {policy.url_tracking && <Badge variant="secondary">Sites</Badge>}
                        {policy.location_tracking && <Badge variant="secondary">Local</Badge>}
                        {policy.keystroke_tracking && <Badge variant="secondary">Teclas</Badge>}
                        {policy.idle_detection && <Badge variant="secondary">Inatividade</Badge>}
                        {!policy.app_tracking &&
                          !policy.url_tracking &&
                          !policy.location_tracking &&
                          !policy.keystroke_tracking &&
                          !policy.idle_detection && (
                            <span className="text-muted-foreground text-xs">Nada coletado</span>
                          )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={policy.is_active ? "default" : "outline"}>
                        {policy.is_active ? "Ativa" : "Inativa"}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-1 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8"
                          onClick={() => handleOpenEdit(policy)}
                          aria-label={`Editar ${policy.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8"
                          disabled={!policy.is_active}
                          onClick={() => {
                            setDeletingPolicy(policy);
                            setIsDeleteDialogOpen(true);
                          }}
                          aria-label={`Desativar ${policy.name}`}
                        >
                          <PowerOff className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPolicy ? "Editar política" : "Nova política"}</DialogTitle>
            <DialogDescription>
              O agente instalado no aparelho aplica esta configuração na próxima sincronização.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="policy-name">Nome</Label>
              <Input
                id="policy-name"
                value={formData.name}
                onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                placeholder="Ex.: Comercial - jornada integral"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="policy-description">Descrição</Label>
              <Textarea
                id="policy-description"
                value={formData.description}
                onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                placeholder="Para quem esta política se aplica"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="policy-interval">Intervalo da captura (segundos)</Label>
                <Input
                  id="policy-interval"
                  type="number"
                  min={0}
                  value={formData.screenshot_interval}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      screenshot_interval: Number(event.target.value) || 0,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Use 0 para desligar a captura.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="policy-idle">Inatividade (segundos)</Label>
                <Input
                  id="policy-idle"
                  type="number"
                  min={0}
                  value={formData.idle_threshold}
                  onChange={(event) =>
                    setFormData({ ...formData, idle_threshold: Number(event.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="policy-applies-to">Aplicação</Label>
              <Select
                value={formData.applies_to}
                onValueChange={(value) =>
                  setFormData({ ...formData, applies_to: value as typeof formData.applies_to })
                }
              >
                <SelectTrigger id="policy-applies-to" aria-label="Aplicação">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="teams">Equipes</SelectItem>
                  <SelectItem value="employees">Funcionários</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 rounded-md border p-3">
              <p className="text-sm font-medium">O que coletar</p>
              {(
                [
                  ["activity_tracking", "Atividade geral"],
                  ["app_tracking", "Aplicativos abertos"],
                  ["url_tracking", "Sites visitados"],
                  ["keystroke_tracking", "Digitação"],
                  ["location_tracking", "Localização"],
                  ["idle_detection", "Detecção de inatividade"],
                  ["work_hours_only", "Somente no horário de trabalho"],
                  ["is_active", "Política ativa"],
                ] as const
              ).map(([field, label]) => (
                <div key={field} className="flex items-center justify-between gap-4">
                  <Label htmlFor={`policy-${field}`} className="font-normal">
                    {label}
                  </Label>
                  <Switch
                    id={`policy-${field}`}
                    checked={formData[field]}
                    onCheckedChange={(checked) => setFormData({ ...formData, [field]: checked })}
                  />
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={isSaving || formData.name.trim().length === 0}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingPolicy ? "Salvar" : "Criar política"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) setDeletingPolicy(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Desativar política</DialogTitle>
            <DialogDescription>
              A política &quot;{deletingPolicy?.name}&quot; será marcada como inativa e deixa de ser
              aplicada aos aparelhos. A configuração e preservada e pode ser reativada depois.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Desativar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
