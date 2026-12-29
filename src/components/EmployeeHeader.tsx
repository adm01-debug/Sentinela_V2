import { Edit, Trash2, Mail, Phone, MoreHorizontal, ShieldOff } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { EmployeeEditDialog } from "./EmployeeEditDialog";
import { EmployeeWithDetails } from "@/hooks/useEmployees";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useDeleteEmployee } from "@/hooks/useEmployees";
import { label, EMPLOYEE_STATUS } from "@/constants/labels";

interface Props {
  employee: EmployeeWithDetails;
  /** Abre a confirmacao de exclusao dos dados pessoais (LGPD). */
  onDeleteData?: () => void;
}

export const EmployeeHeader = ({ employee, onDeleteData }: Props) => {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const deleteEmployee = useDeleteEmployee();
  const navigate = useNavigate();

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleDelete = async () => {
    try {
      await deleteEmployee.mutateAsync(employee.id);
      navigate("/employees");
    } catch {
      // O aviso de erro ja vem do proprio hook de gravacao.
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const legacy = employee as unknown as Record<string, string | undefined>;
  const displayName = employee.full_name ?? legacy.name ?? "Sem nome";
  const avatarSrc = employee.avatar_url || legacy.avatar;
  const roleLabel = employee.role || legacy.position || "-";
  const departmentLabel = employee.department ?? "-";

  return (
    <div className="bg-card flex items-start justify-between rounded-lg p-6">
      <div className="flex gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={avatarSrc} alt={displayName} />
          <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{displayName}</h1>
            <Badge variant={employee.status === "active" ? "default" : "secondary"}>
              {label(EMPLOYEE_STATUS, employee.status)}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            {roleLabel} - {departmentLabel}
          </p>
          <div className="mt-2 flex gap-4 text-sm">
            <span className="flex items-center gap-1">
              <Mail className="h-4 w-4" /> {employee.email}
            </span>
            {employee.phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-4 w-4" /> {employee.phone}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setIsEditOpen(true)}>
          <Edit className="h-4 w-4" /> Editar
        </Button>
        <Button
          variant="destructive"
          onClick={() => setIsDeleteOpen(true)}
          disabled={deleteEmployee.isPending}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <EmployeeEditDialog
        employee={employee as any}
        isOpen={isEditOpen}
        onOpenChange={setIsEditOpen}
      />

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {displayName}?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O cadastro do funcionário será removido, junto com os
              vínculos de equipe e as métricas ligadas a ele.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteEmployee.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteEmployee.isPending}
              variant="destructive"
              onClick={() => void handleDelete()}
            >
              {deleteEmployee.isPending ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
