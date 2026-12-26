import { Edit, Trash2, Mail, Phone, MoreHorizontal, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
import { useDeleteEmployee } from "@/hooks/useEmployees";

interface Props {
  employee: EmployeeWithDetails;
  /** Exclusao dos dados do titular (LGPD). Sem isto o item do menu nao aparece. */
  onDeleteData?: () => void;
}

export const EmployeeHeader = ({ employee, onDeleteData }: Props) => {
  const [isEditOpen, setIsEditOpen] = useState(false);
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
    if (confirm(`Tem certeza que deseja excluir ${displayName}?`)) {
      try {
        await deleteEmployee.mutateAsync(employee.id);
        toast.success("Funcionário excluído com sucesso");
        navigate("/employees");
      } catch (error) {
        toast.error("Erro ao excluir funcionário");
      }
    }
  };

  const legacy = employee as unknown as Record<string, string | undefined>;
  const displayName = employee.full_name ?? legacy.name ?? "Sem nome";
  const avatarSrc = employee.avatar_url || legacy.avatar;
  const roleLabel = employee.role || legacy.position || "-";
  const departmentLabel = employee.department ?? "-";

  return (
    <div className="bg-card flex flex-wrap items-start justify-between gap-4 rounded-lg p-4">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={avatarSrc} alt={displayName} />
          <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
        </Avatar>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-medium">{roleLabel}</span>
            <span className="text-muted-foreground text-xs">{departmentLabel}</span>
            <Badge variant={employee.status === "active" ? "default" : "secondary"}>
              {employee.status}
            </Badge>
          </div>
          <div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm">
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
        <Button onClick={() => setIsEditOpen(true)}>
          <Edit className="mr-2 h-4 w-4" /> Editar
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Mais a??es">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              disabled={deleteEmployee.isPending}
              onSelect={() => void handleDelete()}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Excluir funcion?rio
            </DropdownMenuItem>
            {onDeleteData && (
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onSelect={() => onDeleteData()}
              >
                <ShieldAlert className="mr-2 h-4 w-4" /> Excluir dados (LGPD)
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <EmployeeEditDialog
        employee={employee as any}
        isOpen={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </div>
  );
};
