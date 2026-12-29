import { useParams } from 'react-router-dom';
import { Users, TrendingUp, Clock } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/Skeleton';
import { useDepartment } from '@/hooks/useDepartments';
import { useDashboardStats } from '@/hooks/useDashboard';
import { formatHours } from '@/lib/utils/number';

export default function DepartmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: dept, isLoading } = useDepartment(id!);
  // Janela "day" => `productivity_logs.recorded_date` de hoje. Antes esta tela
  // renderizava "N/A" fixo nos cards de produtividade e horas, e
  // `dept.employee_count` nunca existiu como coluna em `departments` (o count
  // saia sempre 0).
  const { data: stats, isLoading: statsLoading } = useDashboardStats('day', dept?.name ?? '');

  if (isLoading) return <div className="p-6"><Skeleton className="h-96" /></div>;
  if (!dept) return <div className="p-6">Departamento não encontrado</div>;

  const productiveHours = formatHours((stats?.productiveSecondsInPeriod ?? 0) / 3600);

  return (
    <div className="p-6 space-y-6">
      <PageHeader title={dept.name} showBackButton={true} />
      <div className="grid gap-6 md:grid-cols-3">
        <Card><CardContent className="pt-6 text-center"><Users className="h-8 w-8 mx-auto text-muted-foreground" /><p className="text-3xl font-bold mt-2">{stats?.activeEmployees ?? 0}</p><p className="text-muted-foreground">Funcionários ativos</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><TrendingUp className="h-8 w-8 mx-auto text-green-500" /><p className="text-3xl font-bold mt-2">{stats?.hasProductivityData ? `${stats.averageProductivity}%` : '—'}</p><p className="text-muted-foreground">{stats?.hasProductivityData ? 'Produtividade hoje' : 'Sem registro hoje'}</p></CardContent></Card>
        <Card><CardContent className="pt-6 text-center"><Clock className="h-8 w-8 mx-auto text-muted-foreground" />{statsLoading ? <Skeleton className="h-9 w-20 mx-auto mt-2" /> : <p className="text-3xl font-bold mt-2">{productiveHours}h</p>}<p className="text-muted-foreground">Horas ativas hoje</p></CardContent></Card>
      </div>
      {dept.description && (
        <Card><CardHeader><CardTitle>Descrição</CardTitle></CardHeader><CardContent><p>{dept.description}</p></CardContent></Card>
      )}
    </div>
  );
}
