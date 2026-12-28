import { useState } from "react";
import { Shield, Save, Lock, Plus, Pencil, Trash2, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/PageHeader";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useAuth } from "@/hooks/useAuth";
import {
  useRolesWithPermissions,
  usePermissionsByModule,
  useBulkUpdateRolePermissions,
  useCreateRole,
  useUpdateRole,
  useDeleteRole,
  type RoleWithPermissions,
} from "@/hooks/useGranularPermissions";
import { label, PERMISSION_MODULE, PERMISSION_ACTION } from "@/constants/labels";

/**
 * Matriz de permissoes por role. Leitura para qualquer usuario com acesso a
 * rota; edicao apenas para admin (as policies de roles/role_permissions no
 * banco ja exigem admin para escrita, isto evita oferecer o que falharia).
 */
export default function RolesPage() {
  const {
    data: roles = [],
    isLoading,
    isError: rolesError,
    refetch: refetchRoles,
  } = useRolesWithPermissions();
  const permissionsByModule = usePermissionsByModule();
  const bulkUpdate = useBulkUpdateRolePermissions();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.isAdmin === true;

  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Set<string>>(new Set());
  const [roleForm, setRoleForm] = useState<
    { mode: "create" } | { mode: "edit"; role: RoleWithPermissions } | null
  >(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<RoleWithPermissions | null>(null);

  const openCreate = () => {
    setRoleForm({ mode: "create" });
    setFormName("");
    setFormDescription("");
  };

  const openEdit = (role: RoleWithPermissions) => {
    setRoleForm({ mode: "edit", role });
    setFormName(role.name);
    setFormDescription(role.description ?? "");
  };

  const closeForm = () => setRoleForm(null);

  const submitForm = () => {
    const name = formName.trim();
    if (!name || !roleForm) return;
    const payload = { name, description: formDescription.trim() || undefined };
    if (roleForm.mode === "create") {
      createRole.mutate(payload, { onSuccess: closeForm });
    } else {
      updateRole.mutate({ id: roleForm.role.id, ...payload }, { onSuccess: closeForm });
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteRole.mutate(deleteTarget.id, {
      onSuccess: () => {
        if (selectedRoleId === deleteTarget.id) cancelEdit();
        setDeleteTarget(null);
      },
    });
  };

  const activeRole: RoleWithPermissions | undefined = selectedRoleId
    ? roles.find((r) => r.id === selectedRoleId)
    : undefined;

  const startEdit = (role: RoleWithPermissions) => {
    setSelectedRoleId(role.id);
    setDraft(new Set(role.permissions.map((p) => p.id)));
  };

  const cancelEdit = () => {
    setSelectedRoleId(null);
    setDraft(new Set());
  };

  const togglePermission = (permissionId: string) => {
    setDraft((prev) => {
      const next = new Set(prev);
      if (next.has(permissionId)) next.delete(permissionId);
      else next.add(permissionId);
      return next;
    });
  };

  const save = () => {
    if (!activeRole) return;
    bulkUpdate.mutate(
      { roleId: activeRole.id, permissionIds: Array.from(draft) },
      { onSuccess: cancelEdit }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4 p-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  const modules = Object.keys(permissionsByModule).sort();

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Funcoes e Permissoes"
        description="Cada funcao define o que o usuario pode ver e fazer. Marque as permissoes por modulo."
        actions={
          isAdmin ? (
            <Button onClick={openCreate} className="gap-1">
              <Plus className="h-4 w-4" />
              Nova funcao
            </Button>
          ) : undefined
        }
      />

      {rolesError && roles.length === 0 ? (
        <Card>
          <CardContent>
            <ErrorEmptyState
              title="Não foi possível carregar as funções"
              errorMessage="A lista de funções e permissões não respondeu."
              onRetry={() => void refetchRoles()}
              className="py-10"
            />
          </CardContent>
        </Card>
      ) : roles.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center">
            Nenhuma funcao encontrada no banco.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {roles.map((role) => {
            const editing = editingFor(role);
            return (
              <Card key={role.id} className={editing ? "ring-primary ring-2" : undefined}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Shield className="h-4 w-4" />
                      {role.name}
                    </CardTitle>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge variant="outline">{role.permissions.length} permissões</Badge>
                      <Badge variant="secondary" className="gap-1">
                        <Users className="h-3 w-3" />
                        {role.userCount}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{role.description ?? "Sem descrição"}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {role.is_system && (
                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                      <Lock className="h-3 w-3" />
                      Função do sistema
                    </div>
                  )}

                  {editing ? (
                    <div className="space-y-3">
                      {modules.map((module) => (
                        <div key={module}>
                          <p className="text-muted-foreground mb-1 text-xs font-medium uppercase">
                            {label(PERMISSION_MODULE, module)}
                          </p>
                          <div className="grid grid-cols-1 gap-1">
                            {permissionsByModule[module].map((perm) => (
                              <label
                                key={perm.id}
                                className="flex cursor-pointer items-center gap-2 text-sm"
                              >
                                <Checkbox
                                  checked={draft.has(perm.id)}
                                  onCheckedChange={() => togglePermission(perm.id)}
                                />
                                <span>{label(PERMISSION_ACTION, perm.action)}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                      <div className="flex gap-2 pt-1">
                        <Button size="sm" onClick={save} disabled={bulkUpdate.isPending}>
                          <Save className="mr-1 h-3.5 w-3.5" />
                          {bulkUpdate.isPending ? "Salvando..." : "Salvar"}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={cancelEdit}>
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.length === 0 && (
                          <span className="text-muted-foreground text-sm">
                            Nenhuma permissao atribuida
                          </span>
                        )}
                        {role.permissions.map((p) => (
                          <Badge key={p.id} variant="secondary" className="text-xs">
                            {p.name}
                          </Badge>
                        ))}
                      </div>
                      {isAdmin && (
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" onClick={() => startEdit(role)}>
                            Editar permissoes
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="gap-1"
                            onClick={() => openEdit(role)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Renomear
                          </Button>
                          {!role.is_system && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive gap-1"
                              onClick={() => setDeleteTarget(role)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Excluir
                            </Button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      <Dialog
        open={!!roleForm}
        onOpenChange={(open) => {
          if (!open) closeForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{roleForm?.mode === "edit" ? "Editar funcao" : "Nova funcao"}</DialogTitle>
            <DialogDescription>
              Uma funcao agrupa permissoes. Depois de criar, marque as permissoes no card.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="role-name">Nome</Label>
              <Input
                id="role-name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Ex.: Supervisor de turno"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="role-description">Descricao</Label>
              <Input
                id="role-description"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="O que esta funcao pode fazer"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeForm}>
              Cancelar
            </Button>
            <Button
              onClick={submitForm}
              disabled={!formName.trim() || createRole.isPending || updateRole.isPending}
            >
              {createRole.isPending || updateRole.isPending ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              A funcao sera removida junto com as permissoes vinculadas a ela. Usuarios com esta
              funcao perdem o acesso correspondente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteTarget(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleteRole.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteRole.isPending ? "Excluindo..." : "Excluir definitivamente"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );

  function editingFor(role: RoleWithPermissions) {
    return isAdmin && selectedRoleId === role.id;
  }
}

export { RolesPage };
