import {
  AlertTriangle,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Power,
  PowerOff,
  Search,
  ShieldAlert,
  Trash2,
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
import { useViolationRulesPage } from "@/hooks/useViolationRulesPage";
import type { RuleFormData, RuleSeverity } from "@/hooks/useViolationRulesPage";

const SEVERITIES: Array<{
  value: RuleSeverity;
  label: string;
  variant: "outline" | "secondary" | "default" | "destructive";
}> = [
  { value: "critical", label: "Crítica", variant: "destructive" },
  { value: "high", label: "Alta", variant: "default" },
  { value: "medium", label: "Média", variant: "secondary" },
  { value: "low", label: "Baixa", variant: "outline" },
];

const severityMeta = Object.fromEntries(SEVERITIES.map((s) => [s.value, s]));

const valuePlaceholder: Record<string, string> = {
  blocked_site: "exemplo.com.br",
  blocked_keyword: "palavra a ser detectada",
  blocked_app: "nome-do-processo.exe",
  blocked_file_extension: ".exe",
  work_hours: "08:00-18:00",
};

export default function ViolationRulesPage() {
  const {
    searchTerm,
    setSearchTerm,
    typeFilter,
    setTypeFilter,
    severityFilter,
    setSeverityFilter,
    statusFilter,
    setStatusFilter,
    isDialogOpen,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    editingRule,
    deletingRule,
    setDeletingRule,
    formData,
    setFormData,
    rules,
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
    handleToggle,
    RULE_TYPES,
  } = useViolationRulesPage();

  const isSaving = isCreating || isUpdating;
  const typeLabel = (value: string) => RULE_TYPES.find((t) => t.value === value)?.label ?? value;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Regras de violação"
        description="Define o que conta como violação: sites, palavras-chave, aplicativos, extensões de arquivo e horário de trabalho."
        showBackButton={false}
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Nova regra
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard compact title="Regras" value={stats.total} icon={Layers} />
        <StatCard compact title="Ativas" value={stats.active} icon={Power} />
        <StatCard
          compact
          title="Críticas"
          value={stats.bySeverity.critical}
          icon={AlertTriangle}
          iconColor="destructive"
        />
        <StatCard
          compact
          title="Altas"
          value={stats.bySeverity.high}
          icon={ShieldAlert}
          iconColor="warning"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Regras cadastradas</CardTitle>
          <CardDescription>
            Cada regra e avaliada pelo motor de violações junto com os eventos coletados dos
            aparelhos.
          </CardDescription>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
              <Input
                placeholder="Buscar por valor ou descrição"
                className="h-9 pl-8"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-9 w-full sm:w-52" aria-label="Filtrar por tipo">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                {RULE_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="h-9 w-full sm:w-40" aria-label="Filtrar por severidade">
                <SelectValue placeholder="Severidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toda severidade</SelectItem>
                {SEVERITIES.map((severity) => (
                  <SelectItem key={severity.value} value={severity.value}>
                    {severity.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 w-full sm:w-36" aria-label="Filtrar por status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todo status</SelectItem>
                <SelectItem value="active">Ativas</SelectItem>
                <SelectItem value="inactive">Inativas</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-muted-foreground flex items-center justify-center py-12">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Carregando regras...
            </div>
          ) : isError && rules.length === 0 ? (
            <ErrorEmptyState
              title="Não foi possível carregar as regras"
              errorMessage="As regras de violação não puderam ser carregadas agora."
              onRetry={() => void refetch()}
            />
          ) : rules.length === 0 ? (
            <div className="text-muted-foreground py-12 text-center text-sm">
              {searchTerm ||
              typeFilter !== "all" ||
              severityFilter !== "all" ||
              statusFilter !== "all"
                ? "Nenhuma regra encontrada com esses filtros."
                : "Nenhuma regra cadastrada. Crie a primeira para o sistema saber o que e violação."}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Severidade</TableHead>
                  <TableHead>Avisos</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((rule) => {
                  const meta = severityMeta[rule.severity];
                  return (
                    <TableRow key={rule.id}>
                      <TableCell className="whitespace-nowrap">{typeLabel(rule.type)}</TableCell>
                      <TableCell>
                        <div className="max-w-[280px] truncate font-medium" title={rule.name}>
                          {rule.name}
                        </div>
                        {rule.description ? (
                          <div
                            className="text-muted-foreground max-w-[280px] truncate text-xs"
                            title={rule.description}
                          >
                            {rule.description}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant={meta?.variant ?? "secondary"}>
                          {meta?.label ?? rule.severity}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {rule.notify_employee && <Badge variant="outline">Funcionário</Badge>}
                          {rule.notify_admin && <Badge variant="outline">Admin</Badge>}
                          {!rule.notify_employee && !rule.notify_admin && (
                            <span className="text-muted-foreground text-xs">Sem aviso</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Badge variant={rule.is_active ? "default" : "outline"}>
                          {rule.is_active ? "Ativa" : "Inativa"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEdit(rule)}
                            aria-label={`Editar ${rule.name}`}
                            title={`Editar ${rule.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggle(rule)}
                            aria-label={`${rule.is_active ? "Desativar" : "Ativar"} ${rule.name}`}
                            title={`${rule.is_active ? "Desativar" : "Ativar"} ${rule.name}`}
                          >
                            {rule.is_active ? (
                              <PowerOff className="h-4 w-4" />
                            ) : (
                              <Power className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeletingRule(rule);
                              setIsDeleteDialogOpen(true);
                            }}
                            aria-label={`Excluir ${rule.name}`}
                            title={`Excluir ${rule.name}`}
                          >
                            <Trash2 className="text-destructive h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRule ? "Editar regra" : "Nova regra de violação"}</DialogTitle>
            <DialogDescription>
              A regra entra em vigor na próxima avaliação dos eventos coletados.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rule-type">Tipo</Label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData({ ...formData, type: value as RuleFormData["type"] })
                }
              >
                <SelectTrigger id="rule-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RULE_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-value">Valor detectado</Label>
              <Input
                id="rule-value"
                value={formData.name}
                onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                placeholder={valuePlaceholder[formData.type] ?? "valor"}
              />
              <p className="text-muted-foreground text-xs">
                Para horário de trabalho, use o intervalo no formato 08:00-18:00.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-description">Descrição</Label>
              <Textarea
                id="rule-description"
                value={formData.description}
                onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                placeholder="Por que esta regra existe"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-severity">Severidade</Label>
              <Select
                value={formData.severity}
                onValueChange={(value) =>
                  setFormData({ ...formData, severity: value as RuleSeverity })
                }
              >
                <SelectTrigger id="rule-severity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map((severity) => (
                    <SelectItem key={severity.value} value={severity.value}>
                      {severity.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="rule-notify-employee">Avisar o funcionário</Label>
                <p className="text-muted-foreground text-xs">
<<<<<<< HEAD
                  O colaborador recebe uma notificação quando a regra e violada.
=======
                  O funcionário recebe uma notificacao quando a regra e violada.
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
                </p>
              </div>
              <Switch
                id="rule-notify-employee"
                checked={formData.notify_employee}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, notify_employee: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="rule-notify-admin">Avisar o administrador</Label>
                <p className="text-muted-foreground text-xs">
                  O administrador e alertado quando a regra e violada.
                </p>
              </div>
              <Switch
                id="rule-notify-admin"
                checked={formData.notify_admin}
                onCheckedChange={(checked) => setFormData({ ...formData, notify_admin: checked })}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="rule-active">regra ativa</Label>
                <p className="text-muted-foreground text-xs">
                  Regras inativas ficam guardadas mas não geram violações.
                </p>
              </div>
              <Switch
                id="rule-active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={isSaving || formData.name.trim().length === 0}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingRule ? "Salvar" : "Criar regra"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) setDeletingRule(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir regra</DialogTitle>
            <DialogDescription>
              A regra &quot;{deletingRule?.name}&quot; será apagada e deixa de gerar violações.
              Violações já registradas são preservadas.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
