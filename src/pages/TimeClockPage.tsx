import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Clock, Search, UserX, Users } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/PageHeader";
import { PontoNoDp } from "@/components/ponto/PontoNoDp";

interface EmployeeStatusRow {
  id: string;
  employee_id: string;
  status: string;
  current_task: string | null;
  current_project: string | null;
  last_activity_at: string | null;
  clock_in_at: string | null;
  total_today_minutes: number | null;
  idle_minutes: number | null;
  updated_at: string;
  employees?: {
    id: string;
    name: string;
    department: string | null;
    position: string | null;
    avatar_url: string | null;
  };
}

interface TimeEntry {
  id: string;
  employee_id: string;
  clock_in: string;
  clock_out: string | null;
  status: string;
  duration_minutes: number | null;
}

interface Employee {
  id: string;
  name: string;
  department: string | null;
  position: string | null;
  avatar_url: string | null;
  status: string;
}

type StatusKey = "online" | "idle" | "break" | "offline";

const statusConfig: Record<StatusKey, { label: string; colorClass: string; dotClass: string }> = {
  online: { label: "Online", colorClass: "text-success", dotClass: "bg-success" },
  idle: { label: "Ocioso", colorClass: "text-warning", dotClass: "bg-warning" },
  break: { label: "Em Pausa", colorClass: "text-info", dotClass: "bg-info" },
  offline: {
    label: "Offline",
    colorClass: "text-muted-foreground",
    dotClass: "bg-muted-foreground/50",
  },
};

function TimeClockSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-1 h-5 w-72" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="flex items-center gap-3 p-3 md:p-4">
              <Skeleton className="h-3 w-3 rounded-full" />
              <div>
                <Skeleton className="h-4 w-16" />
                <Skeleton className="mt-1 h-8 w-10" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Skeleton className="h-10 w-full max-w-md" />
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-56" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-md border p-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="mt-1 h-3 w-20" />
                </div>
                <Skeleton className="h-7 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TimeClockPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusKey | null>(null);

  const {
    data: statuses = [],
    isLoading,
    isError: statusesError,
    refetch: refetchStatuses,
  } = useQuery({
    queryKey: ["employee-status"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employee_status")
        .select("*, employees(id, name, department, position, avatar_url)")
        .order("status", { ascending: true });
      if (error) throw error;
      return (data || []) as unknown as EmployeeStatusRow[];
    },
    refetchInterval: 15000,
  });

  const {
    data: allEmployees = [],
    isError: employeesError,
    refetch: refetchEmployees,
  } = useQuery({
    queryKey: ["employees-for-clock"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("employees")
        .select("id, name, department, position, avatar_url, status")
        .eq("status", "active")
        .order("name");
      if (error) throw error;
      return (data || []) as Employee[];
    },
  });

  const {
    data: activeEntries = [],
    isError: entriesError,
    refetch: refetchEntries,
  } = useQuery({
    queryKey: ["active-time-entries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("time_entries")
        .select("*")
        .eq("status", "active")
        .is("clock_out", null);
      if (error) throw error;
      return (data || []) as TimeEntry[];
    },
    refetchInterval: 30000,
  });

  useEffect(() => {
    const channel = supabase
      .channel("employee-status-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "employee_status" }, () => {
        queryClient.invalidateQueries({ queryKey: ["employee-status"] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const nomeDoFuncionario = (employeeId: string): string =>
    allEmployees.find((emp) => emp.id === employeeId)?.name ?? "funcionário";

  const employeesWithStatus = allEmployees.map((emp) => {
    const statusRow = statuses.find((s) => s.employee_id === emp.id);
    return {
      ...emp,
      currentStatus: (statusRow?.status || "offline") as StatusKey,
      clockInAt: statusRow?.clock_in_at,
      totalMinutes: statusRow?.total_today_minutes || 0,
      currentTask: statusRow?.current_task,
      currentProject: statusRow?.current_project,
      lastActivity: statusRow?.last_activity_at,
      isClockedIn: activeEntries.some((e) => e.employee_id === emp.id),
    };
  });

  const filtered = employeesWithStatus.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || e.currentStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  const counts: Record<StatusKey, number> = {
    online: employeesWithStatus.filter((e) => e.currentStatus === "online").length,
    idle: employeesWithStatus.filter((e) => e.currentStatus === "idle").length,
    break: employeesWithStatus.filter((e) => e.currentStatus === "break").length,
    offline: employeesWithStatus.filter((e) => e.currentStatus === "offline").length,
  };

  // Falha em qualquer das tres consultas vira aviso: sem isso a tela dizia
  // "nenhum funcionario" e zerava os contadores mesmo com o banco fora.
  const falhou = statusesError || employeesError || entriesError;
  const tentarNovamente = () => {
    void refetchStatuses();
    void refetchEmployees();
    void refetchEntries();
  };

  if (isLoading) return <TimeClockSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ponto Digital"
        description="Histórico, somente leitura. O registro de ponto agora é feito no Departamento Pessoal."
        showBackButton={false}
      />

      <PontoNoDp />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {(Object.entries(statusConfig) as [StatusKey, (typeof statusConfig)[StatusKey]][]).map(
          ([key, cfg]) => (
            <Card
              key={key}
              className={`card-hover cursor-pointer transition-all ${filterStatus === key ? "ring-primary ring-2" : ""}`}
              onClick={() => setFilterStatus(filterStatus === key ? null : key)}
              role="button"
              aria-pressed={filterStatus === key}
              aria-label={`Filtrar por ${cfg.label}`}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setFilterStatus(filterStatus === key ? null : key);
                }
              }}
            >
              <CardContent className="flex items-center gap-3 p-3 md:p-4">
                <div className={`h-3 w-3 rounded-full ${cfg.dotClass}`} aria-hidden="true" />
                <div>
                  <p className="text-muted-foreground text-sm">{cfg.label}</p>
                  <p className="text-2xl font-bold">{falhou ? "—" : counts[key]}</p>
                </div>
              </CardContent>
            </Card>
          )
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search
          className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          placeholder="Buscar funcionário..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
          aria-label="Buscar funcionário por nome"
        />
      </div>

      {/* Status Board */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" aria-hidden="true" />
            Quadro de Status ({falhou ? "—" : filtered.length} funcionários)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {falhou && filtered.length === 0 ? (
            <ErrorEmptyState
              title="Não foi possível carregar o quadro de status"
              errorMessage="Os funcionários e o ponto em tempo real não puderam ser lidos agora."
              onRetry={tentarNovamente}
            />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="bg-muted mb-4 rounded-full p-3">
                <UserX className="text-muted-foreground h-8 w-8" />
              </div>
              <h3 className="text-foreground font-semibold">Nenhum funcionário encontrado</h3>
              <p className="text-muted-foreground mt-1 max-w-xs text-sm">
                {search
                  ? `Nenhum resultado para "${search}". Tente outro termo.`
                  : "Nenhum funcionário ativo cadastrado no sistema."}
              </p>
              {(search || filterStatus) && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSearch("");
                    setFilterStatus(null);
                  }}
                >
                  Limpar filtros
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {filtered.map((emp) => {
                const cfg = statusConfig[emp.currentStatus] || statusConfig.offline;
                return (
                  <div
                    key={emp.id}
                    className="bg-card hover:bg-muted/50 flex items-center gap-3 rounded-md border p-3 transition-colors"
                  >
                    <div className="relative">
                      <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                        {emp.avatar_url ? (
                          <img
                            src={emp.avatar_url}
                            alt={`Foto de ${emp.name}`}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          emp.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()
                        )}
                      </div>
                      <div
                        className={`border-background absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 ${cfg.dotClass}`}
                        aria-label={cfg.label}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium" title={emp.name}>
                        {emp.name}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {emp.department || emp.position || "—"}
                      </p>
                      {emp.isClockedIn && emp.clockInAt && (
                        <p className="text-success mt-0.5 text-xs">
                          <Clock className="mr-1 inline h-3 w-3" aria-hidden="true" />
                          Desde {format(new Date(emp.clockInAt), "HH:mm", { locale: ptBR })}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant="outline" className={`text-xs ${cfg.colorClass}`}>
                        {cfg.label}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default TimeClockPage;
