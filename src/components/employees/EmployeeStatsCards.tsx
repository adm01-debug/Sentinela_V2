import { memo } from "react";
import { Users, UserCheck, Building2, Monitor } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { EmployeeStats } from "@/hooks/useEmployeesPage";

interface EmployeeStatsCardsProps {
  stats: EmployeeStats;
  isLoading?: boolean;
}

function EmployeeStatsCardsComponent({ stats, isLoading }: EmployeeStatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center gap-3 px-3 py-2">
              <Skeleton className="h-4 w-4" />
              <div className="space-y-1">
                <Skeleton className="h-6 w-10" />
                <Skeleton className="h-3 w-24" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Total de Funcionários",
      value: stats.total,
      icon: Users,
      description: "Cadastrados no sistema",
    },
    {
      title: "Funcionários Ativos",
      value: stats.active,
      icon: UserCheck,
      description: `${stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}% do total`,
    },
    {
      title: "Com Equipe",
      value: stats.withTeam,
      icon: Building2,
      description: "Associados a equipes",
    },
    {
      title: "Com Dispositivos",
      value: stats.withDevices,
      icon: Monitor,
      description: "Dispositivos vinculados",
    },
  ];

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <StatCard
          key={card.title}
          compact
          title={card.title}
          value={card.value}
          icon={card.icon}
          description={card.description}
        />
      ))}
    </div>
  );
}

export const EmployeeStatsCards = memo(EmployeeStatsCardsComponent);
