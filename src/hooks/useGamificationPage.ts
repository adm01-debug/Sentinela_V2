import { useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { queryKeys } from "@/lib/queryClient";

interface LeaderboardEntry {
  id: string;
  employee_id: string;
  employee_name: string;
  avatar_url: string | null;
  points: number;
  level: number;
  badges: string[];
  rank: number;
}
interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  unlocked_count: number;
}

export function useGamificationPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const periodoParam = searchParams.get("periodo");
  const period: "week" | "month" | "all" =
    periodoParam === "week" || periodoParam === "all" ? periodoParam : "month";
  const setPeriod = useCallback(
    (p: "week" | "month" | "all") =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (p === "month") next.delete("periodo");
          else next.set("periodo", p);
          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  const leaderboardQuery = useQuery({
    queryKey: queryKeys.gamification.leaderboard(period),
    queryFn: async () => {
      // `employee_points` só guarda `total_points` (acumulado). O recorte por
      // período vem de `points_history`; sem isso os botões Semana/Mês não
      // mudavam nada na tela.
      const { data, error } = await supabase
        .from("employee_points")
        .select("employee_id, total_points, level, employee:employees(name, avatar_url)")
        .order("total_points", { ascending: false })
        .limit(20);
      if (error) throw error;

      let inicioJanela: Date | null = null;
      if (period === "week" || period === "month") {
        inicioJanela = new Date();
        if (period === "week") inicioJanela.setDate(inicioJanela.getDate() - 7);
        else inicioJanela.setMonth(inicioJanela.getMonth() - 1);
      }

      const pontosNoPeriodo = new Map<string, number>();
      if (inicioJanela) {
        const { data: historico, error: erroHistorico } = await supabase
          .from("points_history")
          .select("employee_id, points")
          .gte("created_at", inicioJanela.toISOString());
        if (erroHistorico) throw erroHistorico;
        for (const item of historico ?? []) {
          const atual = pontosNoPeriodo.get(item.employee_id) ?? 0;
          pontosNoPeriodo.set(item.employee_id, atual + (item.points ?? 0));
        }
      }

      const linhas = (data || []).map((e) => {
        const emp = e.employee as { name?: string; avatar_url?: string } | null;
        return {
          id: e.employee_id,
          employee_id: e.employee_id,
          employee_name: emp?.name || "Unknown",
          avatar_url: emp?.avatar_url ?? null,
          points: inicioJanela ? (pontosNoPeriodo.get(e.employee_id) ?? 0) : (e.total_points ?? 0),
          level: e.level ?? 1,
          badges: [],
          rank: 0,
        } satisfies LeaderboardEntry;
      });

      if (inicioJanela) linhas.sort((a, b) => b.points - a.points);

      return linhas.map((linha, idx) => ({ ...linha, rank: idx + 1 }));
    },
  });

  const achievementsQuery = useQuery({
    queryKey: queryKeys.gamification.achievements(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("badges")
        .select("id, name, description, icon, points_required")
        .eq("is_active", true)
        .order("points_required", { ascending: false });
      if (error) throw error;
      const { data: awarded, error: awardedError } = await supabase
        .from("employee_badges")
        .select("badge_id");
      if (awardedError) throw awardedError;
      const counts = new Map<string, number>();
      for (const row of awarded || []) {
        const id = row.badge_id as string;
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
      return (data || []).map((b) => ({
        ...b,
        unlocked_count: counts.get(b.id) ?? 0,
      })) as Achievement[];
    },
  });

  const stats = useMemo(() => {
    const entries = leaderboardQuery.data || [];
    return {
      totalParticipants: entries.length,
      totalPoints: entries.reduce((sum, e) => sum + e.points, 0),
      topScore: entries[0]?.points || 0,
      avgScore:
        entries.length > 0
          ? Math.round(entries.reduce((sum, e) => sum + e.points, 0) / entries.length)
          : 0,
    };
  }, [leaderboardQuery.data]);

  const awardPointsMutation = useMutation({
    mutationFn: async ({ employeeId, points }: { employeeId: string; points: number }) => {
      const { error } = await supabase.functions.invoke("award-gamification-points", {
        body: { employee_id: employeeId, points },
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.gamification.all });
      toast({ title: "Pontos concedidos!" });
    },
  });

  return {
    leaderboard: leaderboardQuery.data || [],
    achievements: achievementsQuery.data || [],
    stats,
    period,
    isLoading: leaderboardQuery.isLoading,
    isError: leaderboardQuery.isError,
    refetch: leaderboardQuery.refetch,
    handlePeriodChange: useCallback((p: "week" | "month" | "all") => setPeriod(p), [setPeriod]),
    handleAwardPoints: useCallback(
      (employeeId: string, points: number) => awardPointsMutation.mutate({ employeeId, points }),
      [awardPointsMutation]
    ),
  };
}
