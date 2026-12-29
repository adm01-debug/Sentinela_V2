import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus, Search, MoreVertical, Mail, Shield, Trash2, Download, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import { useUsers, useDeleteUser } from "@/hooks/useUsers";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { useExport } from "@/hooks/useExport";
import { useFeature } from "@/lib/feature-flags/provider";
import { useToast } from "@/hooks/use-toast";
import { ROUTES, generateRoute } from "@/constants/routes";
import { label, ROLE } from "@/constants/labels";

const roleNameOf = (user: { role?: unknown }) => {
  const papel = user.role;
  if (papel && typeof papel === "object") {
    return String((papel as { name?: string }).name || "");
  }
  return String(papel || "");
};

export default function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") ?? "";
  const setSearch = (value: string) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value) next.delete("q");
        else next.set("q", value);
        return next;
      },
      { replace: true }
    );
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const { data: users, isError: usersError, refetch: refetchUsers } = useUsers();
  const { toast } = useToast();
  const deleteUser = useDeleteUser();
  const filtered = (users || []).filter(
    (u) => !search || u.name?.toLowerCase().includes(search.toLowerCase())
  );

  const { exportCSV: exportarCSV, exportPDF, isExporting } = useExport<Record<string, unknown>>();
  // A flag `export_pdf` e quem libera o botao de PDF: enquanto estiver desligada
  // (default do banco), a tela exporta so CSV, como antes.
  const { enabled: exportPdfEnabled } = useFeature("export_pdf");
  const linhasUsuarios = (linhas: typeof filtered) =>
    linhas.map((u) => ({
      nome: u.name ?? "",
      email: u.email ?? "",
      perfil:
        typeof u.role === "object"
          ? String((u.role as { name?: string })?.name ?? "")
          : String(u.role ?? ""),
    }));
  const exportarUsuarios = (linhas: typeof filtered) =>
    exportarCSV(linhasUsuarios(linhas), { filename: "usuarios" });
  const exportarUsuariosPDF = (linhas: typeof filtered) =>
    exportPDF(linhasUsuarios(linhas), {
      filename: "usuarios",
      title: "Usuários",
      columns: [
        { key: "nome", header: "Nome" },
        { key: "email", header: "E-mail" },
        { key: "perfil", header: "Perfil" },
      ],
    });

  const handleDelete = () => {
    if (!deletingUserId) return;
    deleteUser.mutate(deletingUserId, {
      onSuccess: () => {
        toast({ title: "Usuário removido" });
        setDeletingUserId(null);
      },
      onError: (e) =>
        toast({ title: "Erro", description: (e as Error).message, variant: "destructive" }),
    });
  };

  const deletingUser = users?.find((u) => u.id === deletingUserId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuários"
        showBackButton={false}
        actions={
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-2"
                  disabled={filtered.length === 0 || isExporting}
                >
                  <Download className="h-4 w-4" />
                  Exportar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => exportarUsuarios(filtered)}>
                  <Download className="h-4 w-4" /> CSV
                </DropdownMenuItem>
                {exportPdfEnabled && (
                  <DropdownMenuItem onSelect={() => void exportarUsuariosPDF(filtered)}>
                    <FileText className="h-4 w-4" /> PDF
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <Link to={ROUTES.ADMIN_USER_INVITE}>
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Convidar
              </Button>
            </Link>
          </div>
        }
      />

      <div className="relative max-w-md">
        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
        <Input
          placeholder="Buscar usuários..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card>
        <CardContent className="divide-y p-0">
          {filtered.map((user) => (
            <div key={user.id} className="hover:bg-muted/50 flex items-center justify-between p-4">
              <Link
                to={generateRoute.adminUser(user.id)}
                className="flex min-w-0 flex-1 items-center gap-4"
              >
                <Avatar>
                  <AvatarImage src={user.avatar ?? undefined} />
                  <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-medium" title={user.name}>
                    {user.name}
                  </p>
                  <p className="text-muted-foreground truncate text-sm" title={user.email}>
                    {user.email}
                  </p>
                </div>
              </Link>
              <div className="ml-4 flex shrink-0 items-center gap-4">
                <Badge>{label(ROLE, roleNameOf(user))}</Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => {
                        window.location.href = `mailto:${user.email}`;
                      }}
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      Enviar email
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={generateRoute.adminUser(user.id)}>
                        <Shield className="mr-2 h-4 w-4" />
                        Gerenciar permissões
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setDeletingUserId(user.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remover
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
          {usersError && !users?.length ? (
            <ErrorEmptyState
              title="Não foi possível carregar os usuários"
              errorMessage="A lista não respondeu. Os usuários continuam cadastrados."
              onRetry={() => void refetchUsers()}
              className="py-10"
            />
          ) : (
            filtered.length === 0 && (
              <div className="text-muted-foreground p-8 text-center">
                Nenhum usuário encontrado.
              </div>
            )
          )}
        </CardContent>
      </Card>

      <AlertDialog
        open={!!deletingUserId}
        onOpenChange={(open) => {
          if (!open) setDeletingUserId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover usuário?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação é irreversível. {deletingUser?.name} perderá acesso ao sistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
              disabled={deleteUser.isPending}
            >
              {deleteUser.isPending ? "Removendo..." : "Remover"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
