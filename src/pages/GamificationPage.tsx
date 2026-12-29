import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Trophy, Medal, Star, Award, TrendingUp, Plus } from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAwardBadge } from "@/hooks/useGamification";
import { PageHeader } from "@/components/layout/PageHeader";
import { useGamificationPage } from "@/hooks/useGamificationPage";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { EmployeeGamificationPanel } from "@/components/gamification/EmployeeGamificationPanel";
import { useAuth } from "@/hooks/useAuth";
import { useChartColors } from "@/hooks/useChartColors";

const ABAS_GAMIFICACAO = ["leaderboard", "achievements", "employee"];

export default function GamificationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const updateParam = (key: string, value: string) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true }
    );
  const {
    leaderboard,
    achievements,
    stats,
    period,
    isLoading,
    isError,
    refetch,
    handlePeriodChange,
    handleAwardPoints,
  } = useGamificationPage();
  const { user } = useAuth();
  const colors = useChartColors();
  const [awardTarget, setAwardTarget] = useState<{ id: string; name: string } | null>(null);
  const [badgeTarget, setBadgeTarget] = useState<{ id: string; name: string } | null>(null);
  const [selectedBadgeId, setSelectedBadgeId] = useState<string>("");
  const { mutate: awardBadge, isPending: isAwardingBadge } = useAwardBadge();
  const [pointsValue, setPointsValue] = useState("10");

  // Top 10 scores bar chart
  const scoreData = useMemo(
    () =>
      leaderboard
        .slice(0, 10)
        .map((e) => ({ name: (e.employee_name || "?").split(" ")[0], pontos: e.points })),
    [leaderboard]
  );

  // Level distribution pie
  const levelData = useMemo(() => {
    const levelMap: Record<number, number> = {};
    leaderboard.forEach((e) => {
      levelMap[e.level] = (levelMap[e.level] || 0) + 1;
    });
    const levelColors = [
      colors.primary,
      colors.accent,
      colors.success,
      colors.warning,
      colors.info,
    ];
    return Object.entries(levelMap)
      .map(([level, count], i) => ({
        name: `Nível ${level}`,
        value: count,
        color: levelColors[i % levelColors.length],
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [leaderboard, colors]);

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gamificação"
        description="Rankings, medalhas e recompensas"
        showBackButton={false}
        actions={
          <div className="flex gap-2">
            {(["week", "month", "all"] as const).map((p) => (
              <Button
                key={p}
                variant={period === p ? "default" : "outline"}
                size="sm"
                onClick={() => handlePeriodChange(p)}
                className="h-9"
              >
                {p === "week" ? "Semana" : p === "month" ? "Mês" : "Geral"}
              </Button>
            ))}
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-4 text-center">
            <Trophy className="text-warning mx-auto h-5 w-5" />
            <p
              className="mt-1 truncate text-2xl font-bold tabular-nums"
              title={String(stats.totalParticipants)}
            >
              {stats.totalParticipants}
            </p>
            <p className="text-muted-foreground text-xs">Participantes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <Star className="text-primary mx-auto h-5 w-5" />
            <p
              className="mt-1 truncate text-2xl font-bold tabular-nums"
              title={String(stats.totalPoints)}
            >
              {stats.totalPoints}
            </p>
            <p className="text-muted-foreground text-xs">Pontos Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <Medal className="text-info mx-auto h-5 w-5" />
            <p
              className="mt-1 truncate text-2xl font-bold tabular-nums"
              title={String(stats.topScore)}
            >
              {stats.topScore}
            </p>
            <p className="text-muted-foreground text-xs">Maior pontuação</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 text-center">
            <TrendingUp className="text-success mx-auto h-5 w-5" />
            <p
              className="mt-1 truncate text-2xl font-bold tabular-nums"
              title={String(stats.avgScore)}
            >
              {stats.avgScore}
            </p>
            <p className="text-muted-foreground text-xs">Média</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Top 10 - Pontuação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: colors.muted, fontSize: 12 }}
                    stroke={colors.border}
                  />
                  <YAxis tick={{ fill: colors.muted, fontSize: 12 }} stroke={colors.border} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="pontos" name="Pontos" fill={colors.warning} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Distribuição por Nível</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={levelData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {levelData.map((d, i) => (
                      <Cell key={i} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-1">
              {levelData.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                  <span className="font-medium">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs
        value={
          ABAS_GAMIFICACAO.includes(searchParams.get("aba") ?? "")
            ? searchParams.get("aba")!
            : "leaderboard"
        }
        onValueChange={(v) => updateParam("aba", v === "leaderboard" ? "" : v)}
      >
        <TabsList>
          <TabsTrigger value="leaderboard">🏆 Ranking</TabsTrigger>
          <TabsTrigger value="achievements">🎖️ Conquistas</TabsTrigger>
          <TabsTrigger value="employee">Por funcionário</TabsTrigger>
        </TabsList>

        <TabsContent value="leaderboard" className="mt-4 space-y-3">
          {isError && leaderboard.length === 0 ? (
            <Card>
              <CardContent>
                <ErrorEmptyState
                  title="Não foi possível carregar o ranking"
                  errorMessage="A pontuação não respondeu no momento."
                  onRetry={() => void refetch()}
                  className="py-10"
                />
              </CardContent>
            </Card>
          ) : leaderboard.length === 0 ? (
            <Card>
              <CardContent className="text-muted-foreground py-12 text-center">
                <Trophy className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p>Nenhum dado de ranking disponível.</p>
              </CardContent>
            </Card>
          ) : (
            leaderboard.map((entry, i) => (
              <Card
                key={entry.id}
                className={i < 3 ? "border-yellow-200 bg-yellow-50/30 dark:bg-yellow-500/5" : ""}
              >
                <CardContent className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:flex-nowrap">
                  <div className="text-muted-foreground w-8 text-center text-2xl font-bold">
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${entry.rank}`}
                  </div>
                  <Avatar>
                    <AvatarFallback>{entry.employee_name?.charAt(0) || "?"}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium" title={entry.employee_name}>
                      {entry.employee_name}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {entry.badges?.slice(0, 3).map((b, j) => (
                        <Badge key={j} variant="outline" className="text-xs">
                          {b}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 text-right whitespace-nowrap tabular-nums">
                    <p className="text-lg font-bold">{entry.points}</p>
                    <p className="text-muted-foreground text-xs">Nível {entry.level}</p>
                  </div>
                  {user?.isAdmin && (
                    <div className="flex w-full justify-end gap-2 sm:w-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9 gap-1"
                        onClick={() => {
                          setAwardTarget({ id: entry.employee_id, name: entry.employee_name });
                          setPointsValue("10");
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" /> Pontos
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9 gap-1"
                        onClick={() =>
                          setBadgeTarget({ id: entry.employee_id, name: entry.employee_name })
                        }
                      >
                        <Medal className="h-3.5 w-3.5" /> Medalha
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="achievements" className="mt-4">
          {!achievements?.length ? (
            <Card>
              <CardContent className="text-muted-foreground py-12 text-center">
                <Award className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p>Nenhuma conquista configurada.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {achievements.map((a) => (
                <Card key={a.id}>
                  <CardContent className="p-4 text-center">
                    <div className="mb-2 text-4xl">{a.icon || "🏅"}</div>
                    <p className="font-medium">{a.name}</p>
                    <p className="text-muted-foreground mt-1 text-sm">{a.description}</p>
                    <div className="mt-2 flex justify-center gap-2">
                      <Badge variant="outline">{a.points} pts</Badge>
                      <Badge variant="secondary">{a.unlocked_count} desbloquearam</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="employee" className="mt-4">
          <EmployeeGamificationPanel />
        </TabsContent>
      </Tabs>

      <Dialog
        open={!!awardTarget}
        onOpenChange={(open) => {
          if (!open) setAwardTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Conceder pontos</DialogTitle>
            <DialogDescription>
              Adicionar pontos para {awardTarget?.name}. A ação é registrada no histórico de pontos.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="points">Pontos</Label>
            <Input
              id="points"
              type="number"
              min={1}
              max={1000}
              value={pointsValue}
              onChange={(e) => setPointsValue(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAwardTarget(null)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                if (!awardTarget) return;
                const points = Number(pointsValue);
                if (!Number.isFinite(points) || points <= 0) return;
                handleAwardPoints(awardTarget.id, points);
                setAwardTarget(null);
              }}
            >
              Conceder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!badgeTarget}
        onOpenChange={(open) => {
          if (!open) {
            setBadgeTarget(null);
            setSelectedBadgeId("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Conceder medalha</DialogTitle>
            <DialogDescription>
              Escolha a medalha para {badgeTarget?.name}. Cada funcionário recebe a mesma medalha
              uma única vez.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="badge-select">Medalha</Label>
            {!achievements?.length ? (
              <p className="text-muted-foreground text-sm">Nenhuma medalha ativa configurada.</p>
            ) : (
              <select
                id="badge-select"
                className="border-input bg-background h-10 w-full rounded-md border px-3 text-base md:text-sm"
                value={selectedBadgeId}
                onChange={(e) => setSelectedBadgeId(e.target.value)}
              >
                <option value="">Escolha uma medalha</option>
                {achievements.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.points} pts)
                  </option>
                ))}
              </select>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setBadgeTarget(null);
                setSelectedBadgeId("");
              }}
            >
              Cancelar
            </Button>
            <Button
              disabled={!selectedBadgeId || isAwardingBadge}
              onClick={() => {
                if (!badgeTarget || !selectedBadgeId) return;
                awardBadge({ employeeId: badgeTarget.id, badgeId: selectedBadgeId });
                setBadgeTarget(null);
                setSelectedBadgeId("");
              }}
            >
              {isAwardingBadge ? "Concedendo..." : "Conceder"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { GamificationPage };
