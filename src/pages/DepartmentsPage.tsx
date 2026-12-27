import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Plus, Building, MoreVertical, Edit, Trash2 } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchInput } from "@/components/ui/SearchInput";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
import { useDepartments } from "@/hooks/useDepartments";
import { ErrorEmptyState } from "@/components/EmptyStates";

export default function DepartmentsPage() {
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
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [deletingDepartment, setDeletingDepartment] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const { departments, createDepartment, deleteDepartment, isError, refetch } = useDepartments();

  const filtered = departments.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = async () => {
    await createDepartment.mutateAsync({ name });
    setOpen(false);
    setName("");
  };

  return (
    <PageTransition>
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Departamentos</h1>
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo
          </Button>
        </div>
        <SearchInput
          className="max-w-md"
          value={search}
          onChange={setSearch}
          placeholder="Buscar departamento..."
          aria-label="Buscar departamento"
        />
        {isError && departments.length === 0 ? (
          <ErrorEmptyState
            title="Não foi possível carregar os departamentos"
            errorMessage="A lista não respondeu. Os departamentos continuam cadastrados."
            onRetry={() => void refetch()}
            className="py-10"
          />
        ) : (
          filtered.length === 0 && (
            <p className="text-muted-foreground py-12 text-center text-sm">
              {search
                ? `Nenhum departamento encontrado para "${search}".`
                : "Nenhum departamento cadastrado ainda."}
            </p>
          )
        )}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dept) => (
            <Card key={dept.id}>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    {dept.name}
                  </CardTitle>
                  <CardDescription>{dept.employee_count || 0} funcionários</CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link to={`/admin/departments/${dept.id}`}>
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setDeletingDepartment(dept)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">{dept.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Departamento</DialogTitle>
            </DialogHeader>
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleCreate} disabled={createDepartment.isPending}>
                {createDepartment.isPending ? "Criando..." : "Criar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <AlertDialog
          open={deletingDepartment !== null}
          onOpenChange={(isOpen) => !isOpen && setDeletingDepartment(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir {deletingDepartment?.name}?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação não pode ser desfeita. O departamento será removido dos colaboradores
                vinculados a ele.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleteDepartment.isPending}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                disabled={deleteDepartment.isPending}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  if (!deletingDepartment) return;
                  deleteDepartment.mutate(deletingDepartment.id, {
                    onSettled: () => setDeletingDepartment(null),
                  });
                }}
              >
                {deleteDepartment.isPending ? "Excluindo..." : "Excluir"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </PageTransition>
  );
}
