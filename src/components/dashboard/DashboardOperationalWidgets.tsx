import { useCallback, useMemo } from "react";
import { QuickTasksWidget } from "@/components/dashboard/QuickTasksWidget";
import { NotificationsWidget } from "@/components/dashboard/NotificationsWidget";
import { UpcomingEventsWidget } from "@/components/dashboard/UpcomingEventsWidget";
import { SystemStatusWidget } from "@/components/dashboard/SystemStatusWidget";
import {
  useDashboardNotifications,
  useDashboardTasks,
  useSystemStatus,
} from "@/hooks/useDashboardWidgets";
import {
  useAdminDsarRequests,
  diasRestantes,
  dsarTypeLabel,
  prazoLabel,
} from "@/hooks/useDsarRequests";
import { logger } from "@/lib/logger";

/* ------------------------------------------------------------------ *
 * Quatro widgets de dashboard existiam no repo desde jan/2026 sem
 * nenhum consumidor. Os wrappers abaixo ligam cada um a sua fonte real
 * e mantem os widgets originais intactos (eles so recebem props).
 * ------------------------------------------------------------------ */

interface WidgetTask {
  id: string;
  text: string;
  completed: boolean;
}

/**
 * QuickTasks ligado a tabela `tasks`.
 *
 * O widget guardava as tarefas em estado local: some ao recarregar a pagina.
 * Aqui o `onTasksChange` do widget vira diff contra o que esta no banco, entao
 * criar/riscar/apagar persiste de verdade.
 */
export function DashboardQuickTasks() {
  const { tasks, isLoading, create, setCompleted, remove } = useDashboardTasks();

  const inicial = useMemo<WidgetTask[]>(
    () => tasks.map((t) => ({ id: t.id, text: t.name, completed: t.status === "completed" })),
    [tasks]
  );

  const handleChange = useCallback(
    (next: WidgetTask[]) => {
      const remotos = new Map(tasks.map((t) => [t.id, t]));
      const visiveis = new Set(next.map((t) => t.id));

      for (const item of next) {
        const atual = remotos.get(item.id);
        if (!atual) {
          create(item.text).catch((e: Error) =>
            logger.error("Falha ao criar tarefa do dashboard", e)
          );
          continue;
        }
        const estavaFeita = atual.status === "completed";
        if (estavaFeita !== item.completed) {
          setCompleted({ id: item.id, completed: item.completed }).catch((e: Error) =>
            logger.error("Falha ao concluir tarefa do dashboard", e)
          );
        }
      }

      for (const [id] of remotos) {
        if (!visiveis.has(id)) {
          remove(id).catch((e: Error) => logger.error("Falha ao remover tarefa do dashboard", e));
        }
      }
    },
    [tasks, create, setCompleted, remove]
  );

  if (isLoading) return null;
  return <QuickTasksWidget initialTasks={inicial} onTasksChange={handleChange} />;
}

/** Notifications ligado a `security_violations` (a mesma fonte do sino). */
export function DashboardNotifications() {
  const { notifications, isLoading, markRead } = useDashboardNotifications();

  const handleMarkRead = useCallback(
    (id: string) => {
      markRead(id).catch((e: Error) => logger.error("Falha ao marcar notificacao como lida", e));
    },
    [markRead]
  );

  if (isLoading) return null;
  return <NotificationsWidget notifications={notifications} onMarkRead={handleMarkRead} />;
}

/**
 * UpcomingEvents ligado aos prazos que o produto ja controla: pedidos do
 * titular (LGPD art. 18) com prazo legal correndo. Antes o widget so existia
 * com dados inventados; a fila real fica em `useAdminDsarRequests`.
 */
export function DashboardDeadlines() {
  const { requests, isLoading } = useAdminDsarRequests();

  const events = useMemo(
    () =>
      requests
        .filter((r) => r.due_at)
        .map((r) => ({
          id: r.id,
          title: `DSAR: ${dsarTypeLabel(r.request_type)}`,
          startTime: new Date(r.due_at),
          location: prazoLabel(r),
          color: diasRestantes(r.due_at) < 0 ? "bg-destructive" : "bg-warning",
        })),
    [requests]
  );

  if (isLoading) return null;
  return <UpcomingEventsWidget events={events} includeOverdue />;
}

/** SystemStatus ligado a edge `health-check` (banco, storage e latencia reais). */
export function DashboardSystemStatus() {
  const { data: services, isLoading } = useSystemStatus();

  if (isLoading || !services) return null;
  return <SystemStatusWidget services={services} className="h-full" />;
}
