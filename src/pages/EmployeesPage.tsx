import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BarChart3, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEmployeesPage } from "@/hooks/useEmployeesPage";
import { EmployeeStatsCards } from "@/components/employees/EmployeeStatsCards";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { EmployeeFilters } from "@/components/employees/EmployeeFilters";
import { EmployeeTable } from "@/components/employees/EmployeeTable";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useChartColors } from "@/hooks/useChartColors";
import { BaseBarChart, BaseDonutChart } from "@/components/charts";
import { XlsxExportButton } from "@/components/exports/XlsxExportButton";
import { EmployeeFormDialog } from "@/components/employees/EmployeeFormDialog";
import { DeviceAssignDialog } from "@/components/employees/DeviceAssignDialog";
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

export const EmployeesPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const colors = useChartColors();
  const {
    employees,
    filteredEmployees,
    teams,
    stats,
    loading,
    isError,
    refetch,
    filters,
    setSearchTerm,
    setStatusFilter,
    setTeamFilter,
    clearFilters,
    openCreateDialog,
    openEditDialog,
    openDeleteDialog,
    openDeviceDialog,
    handleUnassignDevice,
    selectedEmployee,
    formData,
    setFormData,
    deviceData,
    setDeviceData,
    isEditOpen,
    isDeleteOpen,
    isDeviceOpen,
    isUpdating,
    isDeleting,
    isAssigningDevice,
    handleUpdate,
    handleDelete,
    handleAssignDevice,
    closeEditDialog,
    closeDeleteDialog,
    closeDeviceDialog,
  } = useEmployeesPage();

  const safeTeams = Array.isArray(teams)
    ? (teams as Array<{ id?: string; name?: string }>).map((t) => ({
        id: String(t.id || ""),
        name: String(t.name || ""),
      }))
    : [];

  const STATUS_LABELS: Record<string, string> = {
    active: "Ativos",
    inactive: "Inativos",
    vacation: "Férias",
    leave: "Afastados",
  };

  // Department distribution — usa base completa (não filtrada) para métrica agregada estável
  const departmentData = useMemo(() => {
    const deptMap: Record<string, number> = {};
    employees.forEach((emp) => {
      const dept = String(emp.department || "Sem Departamento");
      deptMap[dept] = (deptMap[dept] || 0) + 1;
    });
    return Object.entries(deptMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [employees]);

  // Status distribution para pie chart — usa base completa
  const statusData = useMemo(() => {
    const statusMap: Record<string, number> = {};
    employees.forEach((emp) => {
      const status = String(emp.status || "unknown");
      statusMap[status] = (statusMap[status] || 0) + 1;
    });
    return Object.entries(statusMap).map(([name, value]) => ({
      name: STATUS_LABELS[name] ?? name,
      value,
    }));
    // STATUS_LABELS e um mapa literal: recriado a cada render, mas com os mesmos valores.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employees]);

  const PIE_COLORS = [
    colors.success,
    colors.muted,
    colors.warning,
    colors.info,
    colors.destructive,
  ];

  return (
    <div className="space-y-3">
      <PageHeader
        title={t("employees.title")}
        description={t("employees.subtitle")}
        showBackButton={false}

        actions={
          <div className="flex gap-2">
            <XlsxExportButton
              size="sm"
              filename="funcionarios"
              sheets={[
                {
                  name: "Funcionários",
                  rows: filteredEmployees.map((e) => ({
                    Nome: String(e.name ?? e.full_name ?? ""),
                    Email: String(e.email ?? ""),
                    Departamento: String(e.department ?? ""),
                    Cargo: String(e.position ?? ""),
                    Status: STATUS_LABELS[String(e.status ?? "")] ?? String(e.status ?? ""),
                    "Contratado em": e.hire_date
                      ? new Date(e.hire_date).toLocaleDateString("pt-BR")
                      : "",
                  })),
                },
              ]}
              disabled={filteredEmployees.length === 0}
            />
            <Button size="sm" onClick={() => navigate("/employees/new")} className="gap-2">
              <Plus className="h-4 w-4" />
              {t("employees.addEmployee")}
            </Button>
          </div>
        }
      />

      <EmployeeStatsCards stats={stats} isLoading={loading} />

      <Collapsible defaultOpen={false} className="space-y-3">
        <EmployeeFilters
          filters={filters}
          teams={safeTeams}
          onSearchChange={setSearchTerm}
          onStatusChange={setStatusFilter}
          onTeamChange={setTeamFilter}
          onClearFilters={clearFilters}
          graficos={
            <CollapsibleTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Graficos
              </Button>
            </CollapsibleTrigger>
          }
        />

        <CollapsibleContent className="space-y-3">
          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Distribuição por Departamento</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[220px]">
                  <BaseBarChart
                    data={departmentData}
                    series={[{ dataKey: "value", label: "Funcionários", color: colors.primary }]}
                    xAxisKey="name"
                    height={220}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Status dos Funcionários</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[160px]">
                  <BaseDonutChart
                    data={statusData}
                    height={160}
                    innerRadius={40}
                    outerRadius={65}
                    colors={PIE_COLORS}
                    showLabel={false}
                  />
                </div>
                <div className="mt-2 flex justify-center gap-4">
                  {statusData.map((s, i) => (
                    <div key={s.name} className="flex items-center gap-1.5 text-xs">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      <span className="text-muted-foreground">{s.name}</span>
                      <span className="font-medium">{s.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {isError && employees.length === 0 && (
        <ErrorEmptyState
          title="Não foi possível carregar os funcionários"
          errorMessage="A lista não respondeu. Ninguém foi excluído: os cadastros continuam salvos."
          onRetry={() => void refetch()}
          className="py-10"
        />
      )}

      <EmployeeTable
        employees={filteredEmployees}
        teams={safeTeams}
        onEdit={openEditDialog}
        onDelete={openDeleteDialog}
        onAssignDevice={openDeviceDialog}
        onUnassignDevice={handleUnassignDevice}
        isLoading={loading}
        hasFilters={
          Boolean(filters?.searchTerm) ||
          (filters?.statusFilter ?? "all") !== "all" ||
          (filters?.teamFilter ?? "all") !== "all"
        }
        onCreate={openCreateDialog}
        onClearFilters={clearFilters}
      />

      <EmployeeFormDialog
        open={isEditOpen}
        onOpenChange={(open) => {
          if (!open) closeEditDialog();
        }}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleUpdate}
        teams={safeTeams}
        isEditing
        isSubmitting={isUpdating}
      />

      <DeviceAssignDialog
        open={isDeviceOpen}
        onOpenChange={(open) => {
          if (!open) closeDeviceDialog();
        }}
        employee={selectedEmployee}
        deviceData={deviceData}
        setDeviceData={setDeviceData}
        onSubmit={handleAssignDevice}
        isSubmitting={isAssigningDevice}
      />

      <AlertDialog
        open={isDeleteOpen}
        onOpenChange={(open) => {
          if (!open) closeDeleteDialog();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir funcionário</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedEmployee
                ? `Remover ${selectedEmployee.name}? Esta ação não pode ser desfeita.`
                : "Remover este funcionário? Esta ação não pode ser desfeita."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default EmployeesPage;
