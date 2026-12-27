import { useParams } from "react-router-dom";
import { Users, TrendingUp, Clock } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/Skeleton";
import { useDepartment } from "@/hooks/useDepartments";
import { useDashboardStats } from "@/hooks/useDashboard";

export default function DepartmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: dept, isLoading } = useDepartment(id!);
  // Janela "day" => `productivity_logs.recorded_date` de hoje. Antes esta tela
  // renderizava "N/A" fixo nos cards de produtividade e horas, e
  // `dept.employee_count` nunca existiu como coluna em `departments` (o count
  // saia sempre 0).
  const { data: stats, isLoading: statsLoading } = useDashboardStats("day", dept?.name ?? "");

  if (isLoading)
    return (
      <div className="p-6">
        <Skeleton className="h-96" />
      </div>
    );
  if (!dept) return <div className="p-6">Departamento não encontrado</div>;

  const productiveHours = ((stats?.productiveSecondsInPeriod ?? 0) / 3600).toFixed(1);

  return (
    <div className="space-y-6 p-6">
      <PageHeader title={dept.name} showBackButton={true} />
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6 text-center">
            <Users className="text-muted-foreground mx-auto h-8 w-8" />
            <p className="mt-2 text-3xl font-bold">{stats?.activeEmployees ?? 0}</p>
            <p className="text-muted-foreground">Funcionários ativos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <TrendingUp className="mx-auto h-8 w-8 text-green-500" />
            <p className="mt-2 text-3xl font-bold">
              {stats?.hasProductivityData ? `${stats.averageProductivity}%` : "—"}
            </p>
            <p className="text-muted-foreground">
              {stats?.hasProductivityData ? "Produtividade hoje" : "Sem registro hoje"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Clock className="text-muted-foreground mx-auto h-8 w-8" />
            {statsLoading ? (
              <Skeleton className="mx-auto mt-2 h-9 w-20" />
            ) : (
              <p className="mt-2 text-3xl font-bold">{productiveHours}h</p>
            )}
            <p className="text-muted-foreground">Horas ativas hoje</p>
          </CardContent>
        </Card>
      </div>
      {dept.description && (
        <Card>
          <CardHeader>
            <CardTitle>Descrição</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{dept.description}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
