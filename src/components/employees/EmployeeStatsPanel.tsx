import {
  AlertCircle,
  Activity,
  CalendarCheck,
  Clock,
  Keyboard,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { formatNumber } from "@/lib/utils/number";

export interface EmployeeStatsData {
  productivity: number;
  activeDays: number;
  violations: number;
  totalKeystrokes: number;
  avgHoursPerDay: number;
  presentDays: number;
}

interface EmployeeStatsPanelProps {
  stats?: EmployeeStatsData;
  periodLabel: string;
  isLoading?: boolean;
  isError?: boolean;
}

/**
 * Painel da aba "Estatisticas" de /employees/:id.
 *
 * Por que existe: a aba chamava `useEmployeeStats` e **descartava o resultado**,
 * renderizando o texto "Estatisticas em desenvolvimento." com os seis numeros
 * reais ja carregados no escopo. Aqui eles aparecem.
 */
export function EmployeeStatsPanel({
  stats,
  periodLabel,
  isLoading,
  isError,
}: EmployeeStatsPanelProps) {
  if (isError) {
    return (
      <div
        role="alert"
        className="bg-card text-muted-foreground flex flex-col items-center gap-2 rounded-lg border p-12 text-center"
      >
        <AlertCircle className="text-destructive h-6 w-6" aria-hidden="true" />
        <span>Não foi possível carregar as estatísticas deste funcionário.</span>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <StatCard key={i} title="" value="" isLoading />
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-card text-muted-foreground rounded-lg border p-12 text-center">
        Sem estatísticas no período ({periodLabel}).
      </div>
    );
  }

  const semColeta = stats.activeDays === 0 && stats.totalKeystrokes === 0;

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">Período: {periodLabel}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Produtividade"
          value={`${stats.productivity}%`}
          icon={TrendingUp}
          iconColor="bg-warning/10 text-warning"
          accentColor="warning"
          description="Tempo ativo sobre tempo total registrado"
        />
        <StatCard
          title="Dias com atividade"
          value={stats.activeDays}
          icon={Activity}
          iconColor="bg-primary/10 text-primary"
          accentColor="primary"
          description="Dias distintos com coleta no período"
        />
        <StatCard
          title="Média de horas por dia"
          value={`${formatNumber(stats.avgHoursPerDay, { maximumFractionDigits: 1 })}h`}
          icon={Clock}
          iconColor="bg-info/10 text-info"
          accentColor="info"
          description="Pelos registros de ponto do período"
        />
        <StatCard
          title="Dias presentes"
          value={stats.presentDays}
          icon={CalendarCheck}
          iconColor="bg-success/10 text-success"
          accentColor="success"
          description="Registros de ponto com status presente"
        />
        <StatCard
          title="Teclas registradas"
          // Numero puro: o StatCard formata em pt-BR ("12.345"); mandar o
          // texto pronto duplicaria a formatacao se ela mudasse.
          value={stats.totalKeystrokes}
          icon={Keyboard}
          iconColor="bg-accent/10 text-accent"
          accentColor="accent"
          description="Soma dos eventos de digitação"
        />
        <StatCard
          title="Violações"
          value={stats.violations}
          icon={ShieldAlert}
          iconColor="bg-destructive/10 text-destructive"
          accentColor="destructive"
          description="Violações de segurança no período"
        />
      </div>
      {semColeta && (
        <p className="text-muted-foreground text-sm">
          Nenhuma coleta do agente no período — os valores acima são zero medido, não ausência de
          dado.
        </p>
      )}
    </div>
  );
}
