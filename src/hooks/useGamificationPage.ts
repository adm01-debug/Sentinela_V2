import { useState, useMemo, useCallback } from "react";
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
  const [period, setPeriod] = useState<"week" | "month" | "all">("month");

  const leaderboardQuery = useQuery({
    queryKey: queryKeys.gamification.leaderboard(period),
    queryFn: async () => {
      // employee_points only has total_points; current_week/month columns don't exist.
      // Period-specific aggregation requires querying points_history — future work.
      const { data, error } = await supabase
        .from("employee_points")
        .select(
          "employee_id, total_points, level, employee:employees(name, avatar_url)"
        )
        .order("total_points", { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data || []).map((e, i) => {
        const emp = e.employee as { name?: string; avatar_url?: string } | null;
        return {
          id: e.employee_id,
          employee_id: e.employee_id,
          employee_name: emp?.name || "Unknown",
          avatar_url: emp?.avatar_url ?? null,
          points: e.total_points ?? 0,
          level: e.level ?? 1,
          badges: [],
          rank: i + 1,
        } satisfies LeaderboardEntry;
      });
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
    handlePeriodChange: useCallback((p: "week" | "month" | "all") => setPeriod(p), []),
    handleAwardPoints: useCallback(
      (employeeId: string, points: number) => awardPointsMutation.mutate({ employeeId, points }),
      [awardPointsMutation]
    ),
  };
}
