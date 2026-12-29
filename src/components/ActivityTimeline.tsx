import { format } from "date-fns";
import { Activity } from "lucide-react";
import { Skeleton } from "./Skeleton";
import { useActivityTimeline } from "@/hooks";

type TimelineActivity = {
  id: string;
  timestamp: string;
  application: string;
  title: string;
  duration: number;
};

const ACOES: Record<string, string> = {
  create: "Criado",
  insert: "Criado",
  update: "Alterado",
  delete: "Excluído",
  restore: "Restaurado",
};

interface Props {
  /** Lista pronta; quando ausente, o componente busca pelo `employeeId`. */
  activities?: TimelineActivity[];
  isLoading?: boolean;
  employeeId?: string;
  date?: string;
}

export const ActivityTimeline = ({
  activities: activitiesProp,
  isLoading: isLoadingProp,
  employeeId,
  date,
}: Props) => {
  const enabled = !activitiesProp && !!employeeId;
  const {
    data: entries,
    isLoading: isLoadingQuery,
    error,
  } = useActivityTimeline(employeeId ?? "", date);

  const isLoading = isLoadingProp ?? (enabled ? isLoadingQuery : false);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} height={60} />
        ))}
      </div>
    );
  }

  if (activitiesProp) {
    return (
      <div className="space-y-4">
        {activitiesProp.map((activity) => (
          <div key={activity.id} className="bg-card flex gap-4 rounded-lg p-4">
            <div className="text-muted-foreground w-16 text-sm">
              {format(new Date(activity.timestamp), "HH:mm")}
            </div>
            <div>
              <p className="font-medium">{activity.application}</p>
              <p className="text-muted-foreground text-sm">{activity.title}</p>
            </div>
            <div className="ml-auto text-sm">{Math.round(activity.duration / 60)}min</div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p role="alert" className="text-destructive text-sm">
<<<<<<< HEAD
        Não foi possível carregar o histórico do colaborador.
=======
        Nao foi possivel carregar o historico do funcionário.
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
      </p>
    );
  }

  const lista = entries ?? [];

  if (lista.length === 0) {
    return (
      <div className="bg-card flex flex-col items-center gap-2 rounded-lg border p-8 text-center">
        <Activity className="text-muted-foreground h-8 w-8" aria-hidden="true" />
        <p className="text-sm font-medium">Nenhuma atividade registrada</p>
        <p className="text-muted-foreground text-xs">
<<<<<<< HEAD
          Criações e alterações deste colaborador aparecem aqui.
=======
          Criacoes e alteracoes deste funcionário aparecem aqui.
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {lista.map((e) => (
        <div key={e.id} className="bg-card flex items-center gap-4 rounded-lg border p-4">
          <time dateTime={e.created_at} className="text-muted-foreground w-32 shrink-0 text-sm">
            {format(new Date(e.created_at), "dd/MM/yyyy HH:mm")}
          </time>
          <div>
            <p className="font-medium">{ACOES[e.action] ?? e.action}</p>
            <p className="text-muted-foreground text-sm">{e.user_email || "sistema"}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
