import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { notificationService } from "@/services/notificationService";
import { violationTypeLabel } from "@/lib/violation-labels";

/* ------------------------------------------------------------------ *
 * Os tres hooks abaixo existem para ligar widgets de dashboard que
 * estavam no repo desde jan/2026 sem nenhum consumidor (QuickTasks,
 * Notifications e SystemStatus). Cada um aponta para a fonte real:
 * a tabela `tasks`, `security_violations` e a edge `health-check`.
 * ------------------------------------------------------------------ */

export interface DashboardTask {
  id: string;
  name: string;
  status: string;
  priority: string;
  due_date: string | null;
  project_id: string;
}

const TASK_DONE = "completed";

/**
 * Tarefas da empresa para o Quick Tasks do dashboard.
 *
 * A chave de cache e `["tasks"]` de proposito: e a mesma que `ProjectsPage`
 * invalida, entao criar uma tarefa aqui aparece na pagina de projetos e
 * vice-versa sem refetch manual.
 */
export function useDashboardTasks(limit = 8) {
  const queryClient = useQueryClient();
  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
    [queryClient]
  );

  const query = useQuery({
    queryKey: ["tasks", "dashboard", limit],
    queryFn: async (): Promise<DashboardTask[]> => {
      const { data, error } = await supabase
        .from("tasks")
        .select("id, name, status, priority, due_date, project_id")
        .order("due_date", { ascending: true, nullsFirst: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as DashboardTask[];
    },
  });

  /**
   * `tasks.project_id` e NOT NULL: no modelo do produto toda tarefa pertence a um
   * projeto. O Quick Tasks nao pergunta projeto, entao grava no mais recente que
   * o usuario enxerga (a RLS ja recorta por empresa).
   */
  const defaultProjectId = useCallback(async (): Promise<string> => {
    const { data, error } = await supabase
      .from("projects")
      .select("id")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Nenhum projeto disponivel para receber a tarefa");
    return (data as { id: string }).id;
  }, []);

  const create = useMutation({
    mutationFn: async (name: string) => {
      const projectId = await defaultProjectId();
      const { error } = await supabase.from("tasks").insert({ project_id: projectId, name });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const setCompleted = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      const { error } = await supabase
        .from("tasks")
        .update({
          status: completed ? TASK_DONE : "todo",
          completed_at: completed ? new Date().toISOString() : null,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return {
    tasks: query.data ?? [],
    isLoading: query.isLoading,
    create: create.mutateAsync,
    setCompleted: setCompleted.mutateAsync,
    remove: remove.mutateAsync,
  };
}

export interface DashboardNotification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  timestamp: Date;
  read: boolean;
}

function severityToType(severity: string | null): DashboardNotification["type"] {
  switch ((severity ?? "").toLowerCase()) {
    case "critical":
    case "high":
      return "error";
    case "medium":
      return "warning";
    case "low":
      return "info";
    default:
      return "info";
  }
}

/**
 * Violacoes recentes como notificacoes do dashboard.
 *
 * `useHeaderNotifications` serve o sino do cabecalho e entrega o tempo ja
 * formatado ("5 min atras"); o widget precisa do `Date` para ordenar e
 * formatar do jeito dele, por isso a consulta usa o service direto.
 */
export function useDashboardNotifications(limit = 6) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["dashboard-notifications", limit],
    queryFn: async (): Promise<DashboardNotification[]> => {
      const rows = await notificationService.getHeaderNotifications(limit);
      return rows.map((v) => {
        const row = v as {
          id: string;
          violation_type: string | null;
          severity: string | null;
          created_at: string;
          employee_name: string | null;
          description: string | null;
          read: boolean | null;
        };
        const quem = row.employee_name ? `${row.employee_name} — ` : "";
        return {
          id: row.id,
          title: violationTypeLabel(row.violation_type),
          message: `${quem}${row.description || "Detalhes indisponiveis"}`,
          type: severityToType(row.severity),
          timestamp: new Date(row.created_at),
          read: Boolean(row.read),
        };
      });
    },
    refetchInterval: 60_000,
  });

  const markRead = useMutation({
    mutationFn: (id: string) => notificationService.markViolationsRead([id]),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["header-notifications"] });
    },
  });

  return {
    notifications: query.data ?? [],
    isLoading: query.isLoading,
    markRead: markRead.mutateAsync,
  };
}

export interface SystemService {
  id: string;
  name: string;
  status: "operational" | "degraded" | "down";
  latency?: number;
}

interface HealthCheckResponse {
  status?: string;
  checks?: {
    database?: { status?: string; latency_ms?: number };
    storage?: { status?: string; latency_ms?: number };
  };
}

function toServiceStatus(raw: string | undefined): SystemService["status"] {
  if (raw === "healthy") return "operational";
  if (raw === "unhealthy") return "down";
  return "degraded";
}

/**
 * Saude real da plataforma para o System Status do dashboard.
 *
 * Fonte: a edge `health-check` (publica, `verify_jwt = false`), que mede o banco
 * e o storage com service role. A pagina `IntegrationsHealthPage` ja cobre o
 * detalhe por canal (Slack/FCM/push); aqui o objetivo e o cartao de 3 linhas do
 * dashboard — ele nao substitui aquela pagina.
 */
export function useSystemStatus() {
  return useQuery({
    queryKey: ["system-status"],
    refetchInterval: 60_000,
    queryFn: async (): Promise<SystemService[]> => {
      const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, "");
      const apiKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
      if (!base) return [];

      const started = performance.now();
      let response: Response | null = null;
      try {
        response = await fetch(
          `${base}/functions/v1/health-check?include_db=true&include_storage=true`,
          { headers: apiKey ? { apikey: apiKey } : undefined, cache: "no-store" }
        );
      } catch {
        response = null;
      }
      const elapsed = Math.round(performance.now() - started);

      // 503 e resposta legitima da edge (status unhealthy), nao falha de rede.
      const payload =
        response && (response.ok || response.status === 503)
          ? ((await response.json().catch(() => null)) as HealthCheckResponse | null)
          : null;

      const functions: SystemService = {
        id: "functions",
        name: "Edge Functions",
        status: payload ? "operational" : "down",
        latency: elapsed,
      };
      if (!payload?.checks) return [functions];

      const services: SystemService[] = [functions];
      if (payload.checks.database) {
        services.push({
          id: "database",
          name: "Banco de dados",
          status: toServiceStatus(payload.checks.database.status),
          latency: payload.checks.database.latency_ms,
        });
      }
      if (payload.checks.storage) {
        services.push({
          id: "storage",
          name: "Armazenamento",
          status: toServiceStatus(payload.checks.storage.status),
          latency: payload.checks.storage.latency_ms,
        });
      }
      return services;
    },
  });
}
