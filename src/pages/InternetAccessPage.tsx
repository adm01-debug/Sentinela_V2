import { Globe, Plus, Edit, Trash2, Shield, ShieldOff, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/SearchInput";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { useInternetAccessPage } from "@/hooks/useInternetAccessPage";

export default function InternetAccessPage() {
  const {
    searchTerm,
    setSearchTerm,
    typeFilter,
    setTypeFilter,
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
  } = useInternetAccessPage();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Acesso à Internet"
        description="Gerencie regras de acesso a sites e aplicações web"
        showBackButton={false}
        actions={
          <Button size="sm" onClick={handleOpenCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Nova regra
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <Card>
          <CardContent className="pt-4 text-center">
            <Globe className="text-primary mx-auto h-5 w-5" />
            <p className="mt-1 text-2xl font-bold">{stats.total}</p>
            <p className="text-muted-foreground text-xs">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <ShieldCheck className="text-success mx-auto h-5 w-5" />
            <p className="mt-1 text-2xl font-bold">{stats.active}</p>
            <p className="text-muted-foreground text-xs">Ativas</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <ShieldOff className="text-destructive mx-auto h-5 w-5" />
            <p className="mt-1 text-2xl font-bold">{stats.blocked}</p>
            <p className="text-muted-foreground text-xs">Bloqueios</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <Shield className="text-info mx-auto h-5 w-5" />
            <p className="mt-1 text-2xl font-bold">{stats.allowed}</p>
            <p className="text-muted-foreground text-xs">Permissões</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <Globe className="text-warning mx-auto h-5 w-5" />
            <p className="mt-1 text-2xl font-bold">{stats.totalBlocks}</p>
            <p className="text-muted-foreground text-xs">Total Bloqueados</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <SearchInput
          placeholder="Buscar regras..."
          value={searchTerm}
          onChange={setSearchTerm}
          className="min-w-[200px] flex-1"
        />
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="block">Bloqueio</SelectItem>
            <SelectItem value="allow">Permissão</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Rules List */}
      {isError && rules.length === 0 ? (
        <Card>
          <CardContent className="py-0">
            <ErrorEmptyState
              title="Não foi possível carregar as regras"
              errorMessage="As regras de acesso à internet não puderam ser carregadas agora."
              onRetry={refetch}
            />
          </CardContent>
        </Card>
      ) : rules.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-12 text-center">
            <Globe className="mx-auto mb-4 h-12 w-12 opacity-50" />
            <p>Nenhuma regra de acesso encontrada.</p>
            <p className="mt-1 text-sm">
              Crie regras para controlar o acesso à internet dos funcionários.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rules.map((rule) => (
            <Card key={rule.id} className="transition-shadow hover:shadow-md">
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex flex-1 items-center gap-4">
                  {rule.type === "block" ? (
                    <ShieldOff className="text-destructive h-5 w-5 shrink-0" />
                  ) : (
                    <ShieldCheck className="text-success h-5 w-5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{rule.name}</p>
                      <Badge variant={rule.type === "block" ? "destructive" : "default"}>
                        {rule.type === "block" ? "Bloqueio" : "Permissão"}
                      </Badge>
                      <Badge variant="outline">{rule.target_type}</Badge>
                      {rule.is_active && <Badge variant="secondary">Ativa</Badge>}
                    </div>
                    <p className="text-muted-foreground mt-1 truncate text-sm">
                      {rule.target_value || rule.description || "Sem detalhes"}
                    </p>
                  </div>
                </div>
                <div className="ml-4 flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(rule)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setDeletingRule(rule);
                      setIsDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingRule ? "Editar regra" : "Nova regra de acesso"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nome</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Bloquear redes sociais"
              />
            </div>
            <div>
              <Label>Descrição</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Descrição opcional"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo</Label>
                <Select
                  value={formData.type}
                  onValueChange={(v) =>
                    setFormData((prev) => ({ ...prev, type: v as "block" | "allow" }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="block">Bloqueio</SelectItem>
                    <SelectItem value="allow">Permissão</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Alvo</Label>
                <Select
                  value={formData.target_type}
                  onValueChange={(v) =>
                    setFormData((prev) => ({
                      ...prev,
                      target_type: v as "domain" | "url" | "regex",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="domain">Domínio</SelectItem>
                    <SelectItem value="url">URL</SelectItem>
                    <SelectItem value="regex">Expressão regular</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>
                {formData.target_type === "domain"
                  ? "Domínio"
                  : formData.target_type === "url"
                    ? "URL"
                    : "Expressão regular"}
              </Label>
              <Input
                value={formData.target_value}
                onChange={(e) => setFormData((prev) => ({ ...prev, target_value: e.target.value }))}
                placeholder={
                  formData.target_type === "domain"
                    ? "ex: facebook.com"
                    : formData.target_type === "url"
                      ? "ex: https://..."
                      : "ex: ^ads[.] .*"
                }
              />
            </div>
            <div>
              <Label>Aplicar a</Label>
              <Select
                value={formData.applies_to}
                onValueChange={(v) =>
                  setFormData((prev) => ({
                    ...prev,
                    applies_to: v as "all" | "teams" | "employees",
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="teams">Equipes</SelectItem>
                  <SelectItem value="employees">Funcionários</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label>Ativa</Label>
              <Switch
                checked={formData.is_active}
                onCheckedChange={(v) => setFormData((prev) => ({ ...prev, is_active: v }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseDialog}>
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isCreating || isUpdating || !formData.name || !formData.target_value}
            >
              {isCreating || isUpdating ? "Salvando..." : editingRule ? "Atualizar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir regra?</AlertDialogTitle>
            <AlertDialogDescription>
              A regra {deletingRule?.name} será removida permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export { InternetAccessPage };
