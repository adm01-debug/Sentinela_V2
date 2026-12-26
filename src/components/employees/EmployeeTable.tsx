import { memo, useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Edit,
  Trash2,
  Monitor,
  Smartphone,
  Link2,
  Mail,
  Phone,
  Building2,
  Briefcase,
  X,
} from "lucide-react";
import { TableEmptyState } from "@/components/EmptyStates";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { VirtualizedTable, type Column } from "@/components/VirtualizedTable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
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
import { cn } from "@/lib/utils";
import type { EmployeeWithDetails, EmployeeDevice } from "@/hooks/useEmployees";
import { statusConfig, getInitials } from "@/hooks/useEmployeesPage";

interface Team {
  id: string;
  name: string;
}

interface EmployeeTableProps {
  employees: EmployeeWithDetails[];
  teams: Team[];
  onEdit: (employee: EmployeeWithDetails) => void;
  onDelete: (employee: EmployeeWithDetails) => void;
  onAssignDevice: (employee: EmployeeWithDetails) => void;
  onUnassignDevice: (employeeId: string, deviceId: string) => void;
  isLoading?: boolean;
  hasFilters?: boolean;
  onCreate?: () => void;
  onClearFilters?: () => void;
}

const deviceTypeIcons = {
  desktop: Monitor,
  laptop: Monitor,
  mobile: Smartphone,
};

// Use VirtualizedTable for large lists (>50 items), regular table for small lists
const VIRTUALIZATION_THRESHOLD = 50;

function EmployeeTableComponent({
  employees,
  teams,
  onEdit,
  onDelete,
  onAssignDevice,
  onUnassignDevice,
  isLoading = false,
  hasFilters = false,
  onCreate,
  onClearFilters,
}: EmployeeTableProps) {
  const { t } = useTranslation();
  // Vinculo que a pessoa pediu para desfazer: so sai daqui apos a confirmacao.
  const [desvincular, setDesvincular] = useState<{
    employeeId: string;
    employeeName: string;
    deviceId: string;
    deviceName: string;
  } | null>(null);

  const getTeamName = useCallback(
    (teamId: string | null) => {
      if (!teamId) return null;
      const team = teams.find((t) => t.id === teamId);
      return team?.name || null;
    },
    [teams]
  );

  const columns: Column<EmployeeWithDetails>[] = useMemo(
    () => [
      {
        key: "employee",
        header: t("employees.name"),
        width: "250px",
        render: (employee) => (
          <div className="flex items-center gap-3">
            <Avatar className="h-7 w-7">
              <AvatarImage src={employee.avatar_url || undefined} />
              <AvatarFallback className="text-xs">{getInitials(employee.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 leading-4">
              <Link
                to={`/employees/${employee.id}`}
                className="hover:text-primary truncate font-medium hover:underline"
              >
                {employee.name}
              </Link>
              {employee.position && (
                <p className="text-muted-foreground flex items-center gap-1 truncate text-xs">
                  <Briefcase className="h-3 w-3 flex-shrink-0" />
                  {employee.position}
                </p>
              )}
            </div>
          </div>
        ),
      },
      {
        key: "contact",
        header: t("employees.email"),
        width: "200px",
        render: (employee) => (
          <div className="min-w-0 space-y-0.5 leading-4">
            {employee.email && (
              <p className="flex items-center gap-1 truncate text-sm">
                <Mail className="text-muted-foreground h-3 w-3 flex-shrink-0" />
                <span className="truncate">{employee.email}</span>
              </p>
            )}
            {employee.phone && (
              <p className="flex items-center gap-1 text-sm">
                <Phone className="text-muted-foreground h-3 w-3 flex-shrink-0" />
                {employee.phone}
              </p>
            )}
          </div>
        ),
      },
      {
        key: "department",
        header: t("employees.department"),
        width: "150px",
        render: (employee) =>
          employee.department ? (
            <span className="flex items-center gap-1 text-sm">
              <Building2 className="text-muted-foreground h-3 w-3" />
              {employee.department}
            </span>
          ) : (
            <span className="text-muted-foreground">-</span>
          ),
      },
      {
        key: "team",
        header: t("employees.team"),
        width: "120px",
        render: (employee) => {
          const teamName = getTeamName(employee.team_id);
          return teamName ? (
            <Badge variant="outline" className="text-xs">
              {teamName}
            </Badge>
          ) : (
            <span className="text-muted-foreground text-sm">-</span>
          );
        },
      },
      {
        key: "status",
        header: t("employees.status"),
        width: "100px",
        render: (employee) => {
          const status = statusConfig[employee.status as keyof typeof statusConfig];
          return (
            <Badge className={cn("text-xs font-normal", status?.color)}>
              {status?.label || employee.status}
            </Badge>
          );
        },
      },
      {
        key: "devices",
        header: t("employees.devices"),
        width: "200px",
        render: (employee) => (
          <div className="flex flex-wrap gap-1">
            {employee.devices && employee.devices.length > 0 ? (
              employee.devices.slice(0, 2).map((device: EmployeeDevice) => {
                const DeviceIcon =
                  deviceTypeIcons[device.device_type as keyof typeof deviceTypeIcons] || Monitor;
                return (
                  <TooltipProvider key={device.id}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge
                          variant="secondary"
                          className="flex items-center gap-1 text-xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <DeviceIcon className="h-3 w-3" />
                          {device.device_name.slice(0, 10)}
                          {device.is_primary && <span>★</span>}
                          <button
                            type="button"
                            aria-label={`Desvincular ${device.device_name}`}
                            className="text-muted-foreground hover:text-destructive -my-1 flex h-6 w-6 items-center justify-center rounded"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDesvincular({
                                employeeId: employee.id,
                                employeeName: employee.name,
                                deviceId: device.id,
                                deviceName: device.device_name,
                              });
                            }}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{device.device_name}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                );
              })
            ) : (
              <span className="text-muted-foreground text-xs">{t("common.none")}</span>
            )}
            {employee.devices && employee.devices.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{employee.devices.length - 2}
              </Badge>
            )}
          </div>
        ),
      },
      {
        key: "actions",
        header: t("common.actions"),
        width: "120px",
        className: "justify-end",
        render: (employee) => (
          <div className="flex justify-end gap-1">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAssignDevice(employee);
                    }}
                  >
                    <Link2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("employees.assignDevice")}</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(employee);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("common.edit")}</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(employee);
                    }}
                  >
                    <Trash2 className="text-destructive h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("common.delete")}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        ),
      },
    ],
    [t, getTeamName, onAssignDevice, onEdit, onDelete]
  );

  if (isLoading) {
    return (
      <Card className="divide-y">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="px-4 py-2">
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </Card>
    );
  }

  if (employees.length === 0) {
    // Com filtro ativo, o vazio significa "nada bate com a busca", nao "sem cadastros".
    return (
      <TableEmptyState
        hasFilters={hasFilters}
        onClearFilters={onClearFilters}
        onCreate={onCreate}
        createLabel="Criar funcionário"
        size="lg"
      />
    );
  }

  const dialogoDesvincular = (
    <AlertDialog
      open={desvincular !== null}
      onOpenChange={(aberto) => {
        if (!aberto) setDesvincular(null);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Desvincular dispositivo?</AlertDialogTitle>
          <AlertDialogDescription>
            O dispositivo {desvincular?.deviceName} deixa de ser de {desvincular?.employeeName}.
            Para voltar a ver os dados dele, sera preciso vincular de novo.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() => {
              if (desvincular) {
                onUnassignDevice(desvincular.employeeId, desvincular.deviceId);
              }
              setDesvincular(null);
            }}
          >
            Desvincular
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  // Use virtualization for large lists
  if (employees.length > VIRTUALIZATION_THRESHOLD) {
    return (
      <>
        <VirtualizedTable
          data={employees}
          columns={columns}
          rowHeight={40}
          containerHeight={500}
          keyExtractor={(employee) => employee.id}
          emptyMessage={t("employees.noEmployees")}
        />
        {dialogoDesvincular}
      </>
    );
  }

  // Regular table for small lists (better for accessibility)
  return (
    <>
      <div className="bg-card rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={cn("h-10", column.className)}
                  style={{ width: column.width || "auto" }}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map((employee, index) => (
              <TableRow key={employee.id} className="h-10">
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    className={cn("py-1", column.className)}
                    style={{ width: column.width || "auto" }}
                  >
                    {column.render(employee, index)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {dialogoDesvincular}
    </>
  );
}

export const EmployeeTable = memo(EmployeeTableComponent);
