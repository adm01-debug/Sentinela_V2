import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { queryKeys, queryPresets } from "@/lib/queryClient";

export interface DashboardWidget {
  id: string;
  type: "stats" | "chart" | "alerts" | "employees" | "ranking" | "security" | "custom";
  title: string;
  position: { x: number; y: number; w: number; h: number };
  config?: unknown;
  visible?: boolean;
  size?: "small" | "medium" | "large" | "full";
}

export interface DashboardLayout {
  id: string;
  user_id: string;
  widgets: DashboardWidget[];
  created_at: string;
  updated_at: string;
}

const DEFAULT_WIDGETS: DashboardWidget[] = [
  {
    id: "stats",
    type: "stats",
    title: "Indicadores",
    position: { x: 0, y: 0, w: 1, h: 1 },
    visible: true,
    size: "full",
  },
  {
    id: "insights",
    type: "custom",
    title: "Sinais da análise automática",
    position: { x: 0, y: 1, w: 2, h: 1 },
    visible: true,
    size: "full",
  },
  {
    id: "charts",
    type: "chart",
    title: "Tendências",
    position: { x: 0, y: 2, w: 2, h: 1 },
    visible: true,
    size: "full",
  },
  {
    id: "alerts",
    type: "alerts",
    title: "Alertas",
    position: { x: 0, y: 3, w: 1, h: 1 },
    visible: true,
    size: "medium",
  },
  {
    id: "activity",
    type: "security",
    title: "Atividade",
    position: { x: 1, y: 3, w: 1, h: 1 },
    visible: true,
    size: "medium",
  },
  {
    id: "department",
    type: "ranking",
    title: "Departamentos",
    position: { x: 0, y: 4, w: 1, h: 1 },
    visible: true,
    size: "medium",
  },
  {
    id: "apps",
    type: "employees",
    title: "Aplicações",
    position: { x: 1, y: 4, w: 1, h: 1 },
    visible: true,
    size: "medium",
  },
  {
    id: "security",
    type: "security",
    title: "Postura de segurança",
    position: { x: 0, y: 5, w: 2, h: 1 },
    visible: true,
    size: "full",
  },
  {
    id: "quick-tasks",
    type: "custom",
    title: "Tarefas rápidas",
    position: { x: 0, y: 6, w: 1, h: 1 },
    visible: true,
    size: "medium",
  },
  {
    id: "notifications",
    type: "alerts",
    title: "Notificações",
    position: { x: 1, y: 6, w: 1, h: 1 },
    visible: true,
    size: "medium",
  },
  {
    id: "deadlines",
    type: "chart",
    title: "Próximos prazos",
    position: { x: 0, y: 7, w: 1, h: 1 },
    visible: true,
    size: "medium",
  },
  {
    id: "system-status",
    type: "security",
    title: "Status do sistema",
    position: { x: 1, y: 7, w: 1, h: 1 },
    visible: true,
    size: "medium",
  },
];

/**
 * Junta o layout salvo com os widgets padrao.
 *
 * Por que: o layout salvo em `dashboard_layouts` SUBSTITUIA os padroes. Quem
 * tinha personalizado o dashboard antes de um widget novo existir nunca o via
 * no personalizador — e `isVisible` (DashboardPage) devolve `true` para id
 * ausente, entao o widget aparecia na tela sem poder ser desligado.
 *
 * Preserva visibilidade, titulo e posicao do que o usuario salvou, acrescenta
 * no fim os padroes que faltam e descarta id que nao existe mais no codigo.
 */
export function mergeWithDefaults(saved: DashboardWidget[] | null | undefined): DashboardWidget[] {
  if (!saved || saved.length === 0) return DEFAULT_WIDGETS;
  const conhecidos = new Set(DEFAULT_WIDGETS.map((w) => w.id));
  const porId = new Map(saved.filter((w) => w && conhecidos.has(w.id)).map((w) => [w.id, w]));
  return DEFAULT_WIDGETS.map((padrao) => porId.get(padrao.id) ?? padrao);
}

export function useDashboardLayout() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditMode, setIsEditMode] = useState(false);
  const [localWidgets, setLocalWidgets] = useState<DashboardWidget[] | null>(null);

  const query = useQuery({
    queryKey: queryKeys.dashboard.layout(),
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from("dashboard_layouts")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as DashboardLayout | null;
    },
    enabled: !!user?.id,
    ...queryPresets.config,
  });

  const widgets = useMemo(() => {
    if (localWidgets) return localWidgets;
    const data = query.data;
    if (data && Array.isArray(data.widgets)) return mergeWithDefaults(data.widgets);
    return DEFAULT_WIDGETS;
  }, [localWidgets, query.data]);

  const saveMutation = useMutation({
    mutationFn: async (newWidgets: DashboardWidget[]) => {
      if (!user?.id) throw new Error("User not authenticated");

      const { data: existing } = await supabase
        .from("dashboard_layouts")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from("dashboard_layouts")
          .update({ widgets: newWidgets } as Record<string, unknown>)
          .eq("id", (existing as { id: string }).id)
          .select()
          .maybeSingle();
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from("dashboard_layouts")
          .insert({ user_id: user.id, widgets: newWidgets })
          .select()
          .maybeSingle();
        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.layout() });
      setLocalWidgets(null);
    },
  });

  const toggleWidget = useCallback(
    (widgetId: string) => {
      const currentWidgets = localWidgets || widgets;
      const newWidgets = currentWidgets.map((w) =>
        w.id === widgetId ? { ...w, visible: !w.visible } : w
      );
      setLocalWidgets(newWidgets);
      saveMutation.mutate(newWidgets);
    },
    [widgets, localWidgets, saveMutation]
  );

  const resizeWidget = useCallback(
    (widgetId: string, size: DashboardWidget["size"]) => {
      const currentWidgets = localWidgets || widgets;
      const newWidgets = currentWidgets.map((w) => (w.id === widgetId ? { ...w, size } : w));
      setLocalWidgets(newWidgets);
      saveMutation.mutate(newWidgets);
    },
    [widgets, localWidgets, saveMutation]
  );

  const resetLayout = useCallback(() => {
    setLocalWidgets(DEFAULT_WIDGETS);
    saveMutation.mutate(DEFAULT_WIDGETS);
  }, [saveMutation]);

  return {
    ...query,
    widgets,
    isEditMode,
    setIsEditMode,
    toggleWidget,
    resizeWidget,
    resetLayout,
    saveLayout: saveMutation.mutate,
  };
}

export function useSaveDashboardLayout() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (widgets: DashboardWidget[]) => {
      if (!user?.id) throw new Error("User not authenticated");

      const { data: existing } = await supabase
        .from("dashboard_layouts")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from("dashboard_layouts")
          .update({ widgets })
          .eq("id", (existing as { id: string }).id)
          .select()
          .maybeSingle();
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from("dashboard_layouts")
          .insert({ user_id: user.id, widgets })
          .select()
          .maybeSingle();
        if (error) throw error;
        return data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.layout() });
    },
  });
}
