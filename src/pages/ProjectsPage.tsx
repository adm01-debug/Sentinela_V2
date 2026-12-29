import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Clock,
  ListTodo,
  Search,
  CheckCircle2,
  Circle,
  Timer,
  Pencil,
  Trash2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorEmptyState } from "@/components/EmptyStates";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ListSkeleton } from "@/components/skeletons";
import { label, PROJECT_STATUS, TASK_PRIORITY } from "@/constants/labels";

const statusColors: Record<string, string> = {
  active: "bg-success/10 text-success",
  completed: "bg-info/10 text-info",
  paused: "bg-warning/10 text-warning",
  archived: "bg-muted text-muted-foreground",
};

const taskStatusConfig: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  todo: { label: "A Fazer", icon: Circle },
  in_progress: { label: "Em Andamento", icon: Timer },
  done: { label: "Concluído", icon: CheckCircle2 },
};

const priorityColors: Record<string, string> = {
  low: "bg-primary/10 text-primary",
  medium: "bg-warning/10 text-warning",
  high: "bg-warning/15 text-warning",
  critical: "bg-destructive/10 text-destructive",
};

function ProjectsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    client_name: "",
    budget_hours: "",
    color: "#3B82F6",
  });
  const [newTask, setNewTask] = useState({
    name: "",
    description: "",
    priority: "medium",
    estimated_hours: "",
  });
  const [editingProject, setEditingProject] = useState<Record<string, unknown> | null>(null);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  const {
    data: projects = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  // Projeto escolhido ou, na falta dele, o primeiro da lista filtrada: a tela nunca abre vazia.
  const projetoAtivo = selectedProject ?? filteredProjects[0]?.id ?? null;

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks", projetoAtivo],
    queryFn: async () => {
      let q = supabase
        .from("tasks")
        .select("*, employees(name)")
        .order("created_at", { ascending: false });
      if (projetoAtivo) q = q.eq("project_id", projetoAtivo);
      const { data, error } = await q;
      if (error) throw error;
      return data || [];
    },
    enabled: !!projetoAtivo,
  });

  const { data: timeEntries = [] } = useQuery({
    queryKey: ["project-time-entries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("time_entries")
        .select("project_id, duration_minutes")
        .not("duration_minutes", "is", null);
      if (error) throw error;
      return data || [];
    },
  });

  const createProject = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("projects").insert({
        name: newProject.name,
        description: newProject.description || null,
        client_name: newProject.client_name || null,
        budget_hours: newProject.budget_hours ? Number(newProject.budget_hours) : null,
        color: newProject.color,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setShowNewProject(false);
      setNewProject({
        name: "",
        description: "",
        client_name: "",
        budget_hours: "",
        color: "#3B82F6",
      });
      toast({ title: "Projeto criado com sucesso!" });
    },
    onError: (err: Error) =>
      toast({ title: "Erro", description: err.message, variant: "destructive" }),
  });

  const createTask = useMutation({
    mutationFn: async () => {
      if (!projetoAtivo) throw new Error("Crie ou escolha um projeto para ver as tarefas");
      const { error } = await supabase.from("tasks").insert({
        project_id: projetoAtivo,
        name: newTask.name,
        description: newTask.description || null,
        priority: newTask.priority,
        estimated_hours: newTask.estimated_hours ? Number(newTask.estimated_hours) : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setShowNewTask(false);
      setNewTask({ name: "", description: "", priority: "medium", estimated_hours: "" });
      toast({ title: "Tarefa criada com sucesso!" });
    },
    onError: (err: Error) =>
      toast({ title: "Erro", description: err.message, variant: "destructive" }),
  });

  const updateTaskStatus = useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: string }) => {
      const { error } = await supabase
        .from("tasks")
        .update({
          status,
          completed_at: status === "done" ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", taskId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast({ title: "Status atualizado!" });
    },
    onError: (error: Error) =>
      toast({
        title: "Não foi possível atualizar a tarefa",
        description: error.message,
        variant: "destructive",
      }),
  });

  const updateProject = useMutation({
    mutationFn: async (data: {
      id: string;
      name: string;
      description: string;
      client_name: string;
      budget_hours: string;
      color: string;
      status: string;
    }) => {
      const { error } = await supabase
        .from("projects")
        .update({
          name: data.name,
          description: data.description || null,
          client_name: data.client_name || null,
          budget_hours: data.budget_hours ? Number(data.budget_hours) : null,
          color: data.color,
          status: data.status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setEditingProject(null);
      toast({ title: "Projeto atualizado!" });
    },
    onError: (err: Error) =>
      toast({ title: "Erro", description: err.message, variant: "destructive" }),
  });

  const deleteProject = useMutation({
    mutationFn: async (projectId: string) => {
      const { error } = await supabase.from("projects").delete().eq("id", projectId);
      if (error) throw error;
    },
    onSuccess: (_, projectId) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      if (selectedProject === projectId) setSelectedProject(null);
      setDeletingProjectId(null);
      toast({ title: "Projeto excluído!" });
    },
    onError: (err: Error) =>
      toast({ title: "Erro", description: err.message, variant: "destructive" }),
  });

  const deleteTask = useMutation({
    mutationFn: async (taskId: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", taskId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setDeletingTaskId(null);
      toast({ title: "Tarefa excluída!" });
    },
    onError: (err: Error) =>
      toast({ title: "Erro", description: err.message, variant: "destructive" }),
  });

  const getProjectHours = (projectId: string) => {
    const entries = timeEntries.filter((e) => e.project_id === projectId);
    const total = entries.reduce(
      (sum: number, e: Record<string, unknown>) => sum + (Number(e.duration_minutes) || 0),
      0
    );
    return Math.round((total / 60) * 10) / 10;
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Projetos & Tarefas</h1>
            <p className="text-muted-foreground">Gerencie projetos e rastreie tempo por tarefa</p>
          </div>
          <Dialog open={showNewProject} onOpenChange={setShowNewProject}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Novo Projeto
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Novo Projeto</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Nome *</Label>
                  <Input
                    value={newProject.name}
                    onChange={(e) => setNewProject((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Descrição</Label>
                  <Textarea
                    value={newProject.description}
                    onChange={(e) => setNewProject((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Cliente</Label>
                    <Input
                      value={newProject.client_name}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, client_name: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Horas Orçadas</Label>
                    <Input
                      type="number"
                      value={newProject.budget_hours}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, budget_hours: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div>
                  <Label>Cor</Label>
                  <Input
                    type="color"
                    value={newProject.color}
                    onChange={(e) => setNewProject((p) => ({ ...p, color: e.target.value }))}
                    className="h-10 w-20"
                  />
                </div>
                <Button
                  onClick={() => createProject.mutate()}
                  disabled={!newProject.name || createProject.isPending}
                  className="w-full"
                >
                  {createProject.isPending ? "Criando..." : "Criar Projeto"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative max-w-md">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="Buscar projeto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Projects list */}
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">
              Projetos ({isError ? "—" : filteredProjects.length})
            </h2>
            {isLoading ? (
              <ListSkeleton rows={4} />
            ) : isError && projects.length === 0 ? (
              <ErrorEmptyState
                title="Não foi possível carregar os projetos"
                errorMessage="A lista de projetos não pôde ser lida agora."
                onRetry={() => void refetch()}
              />
            ) : (
              filteredProjects.map((project) => {
                const hours = getProjectHours(project.id);
                const isSelected = projetoAtivo === project.id;
                return (
                  <Card
                    key={project.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${isSelected ? "ring-primary ring-2" : ""}`}
                    onClick={() => setSelectedProject(project.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div
                          className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium" title={project.name}>
                            {project.name}
                          </p>
                          {project.client_name && (
                            <p className="text-muted-foreground text-xs">{project.client_name}</p>
                          )}
                          <div className="mt-2 flex items-center gap-2">
                            <Badge className={`text-[10px] ${statusColors[project.status] || ""}`}>
                              {label(PROJECT_STATUS, project.status)}
                            </Badge>
                            <span className="text-muted-foreground flex items-center gap-1 text-xs">
                              <Clock className="h-3 w-3" /> {hours}h{" "}
                              {project.budget_hours ? `/ ${project.budget_hours}h` : ""}
                            </span>
                          </div>
                        </div>
                        <div
                          className="flex gap-1"
                          role="presentation"
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              setEditingProject({
                                ...project,
                                budget_hours: project.budget_hours?.toString() ?? "",
                              })
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive h-7 w-7"
                            onClick={() => setDeletingProjectId(project.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
            {filteredProjects.length === 0 && !isLoading && !isError && (
              <p className="text-muted-foreground py-8 text-center">Nenhum projeto encontrado</p>
            )}
          </div>

          {/* Tasks */}
          <div className="space-y-4 lg:sticky lg:top-4 lg:col-span-2 lg:self-start">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <ListTodo className="h-5 w-5" />
                Tarefas{projetoAtivo ? ` (${tasks.length})` : ""}
              </h2>
              {projetoAtivo && (
                <Dialog open={showNewTask} onOpenChange={setShowNewTask}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="mr-1 h-4 w-4" /> Nova Tarefa
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Nova Tarefa</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Nome *</Label>
                        <Input
                          value={newTask.name}
                          onChange={(e) => setNewTask((t) => ({ ...t, name: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label>Descrição</Label>
                        <Textarea
                          value={newTask.description}
                          onChange={(e) =>
                            setNewTask((t) => ({ ...t, description: e.target.value }))
                          }
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Prioridade</Label>
                          <Select
                            value={newTask.priority}
                            onValueChange={(v) => setNewTask((t) => ({ ...t, priority: v }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Baixa</SelectItem>
                              <SelectItem value="medium">Média</SelectItem>
                              <SelectItem value="high">Alta</SelectItem>
                              <SelectItem value="critical">Crítica</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Horas Estimadas</Label>
                          <Input
                            type="number"
                            value={newTask.estimated_hours}
                            onChange={(e) =>
                              setNewTask((t) => ({ ...t, estimated_hours: e.target.value }))
                            }
                          />
                        </div>
                      </div>
                      <Button
                        onClick={() => createTask.mutate()}
                        disabled={!newTask.name || createTask.isPending}
                        className="w-full"
                      >
                        {createTask.isPending ? "Criando..." : "Criar Tarefa"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            {!selectedProject ? (
              <Card>
                <CardContent className="text-muted-foreground p-8 text-center">
                  Crie ou escolha um projeto para ver as tarefas
                </CardContent>
              </Card>
            ) : tasks.length === 0 ? (
              <Card>
                <CardContent className="text-muted-foreground p-8 text-center">
                  Nenhuma tarefa neste projeto
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {Object.entries(taskStatusConfig).map(([statusKey, cfg]) => {
                  const statusTasks = tasks.filter((t) => t.status === statusKey);
                  if (statusTasks.length === 0) return null;
                  return (
                    <div key={statusKey}>
                      <h3 className="text-muted-foreground mb-2 flex items-center gap-1 text-sm font-medium">
                        <cfg.icon className="h-4 w-4" /> {cfg.label} ({statusTasks.length})
                      </h3>
                      <div className="space-y-2">
                        {statusTasks.map((task) => (
                          <Card key={task.id} className="transition-shadow hover:shadow-sm">
                            <CardContent className="flex items-center gap-3 p-3">
                              <button
                                onClick={() => {
                                  const next =
                                    statusKey === "todo"
                                      ? "in_progress"
                                      : statusKey === "in_progress"
                                        ? "done"
                                        : "todo";
                                  updateTaskStatus.mutate({ taskId: task.id, status: next });
                                }}
                                className="shrink-0"
                              >
                                <cfg.icon
                                  className={`h-5 w-5 ${statusKey === "done" ? "text-success" : statusKey === "in_progress" ? "text-info" : "text-muted-foreground"}`}
                                />
                              </button>
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-sm font-medium ${statusKey === "done" ? "text-muted-foreground line-through" : ""}`}
                                >
                                  {task.name}
                                </p>
                                {task.employees?.name && (
                                  <p className="text-muted-foreground text-xs">
                                    {task.employees.name}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge
                                  className={`text-[10px] ${priorityColors[task.priority] || ""}`}
                                >
                                  {label(TASK_PRIORITY, task.priority)}
                                </Badge>
                                {task.estimated_hours && (
                                  <span className="text-muted-foreground text-xs">
                                    {task.estimated_hours}h
                                  </span>
                                )}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-destructive hover:text-destructive h-6 w-6"
                                  onClick={() => setDeletingTaskId(task.id)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {/* Edit Project Dialog */}
      <Dialog
        open={!!editingProject}
        onOpenChange={(open) => {
          if (!open) setEditingProject(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Projeto</DialogTitle>
          </DialogHeader>
          {editingProject && (
            <div className="space-y-4">
              <div>
                <Label>Nome *</Label>
                <Input
                  value={editingProject.name as string}
                  onChange={(e) => setEditingProject((p) => ({ ...p!, name: e.target.value }))}
                />
              </div>
              <div>
                <Label>Descrição</Label>
                <Textarea
                  value={(editingProject.description as string) || ""}
                  onChange={(e) =>
                    setEditingProject((p) => ({ ...p!, description: e.target.value }))
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Cliente</Label>
                  <Input
                    value={(editingProject.client_name as string) || ""}
                    onChange={(e) =>
                      setEditingProject((p) => ({ ...p!, client_name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <Label>Horas Orçadas</Label>
                  <Input
                    type="number"
                    value={(editingProject.budget_hours as string) || ""}
                    onChange={(e) =>
                      setEditingProject((p) => ({ ...p!, budget_hours: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Status</Label>
                  <Select
                    value={editingProject.status as string}
                    onValueChange={(v) => setEditingProject((p) => ({ ...p!, status: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Ativo</SelectItem>
                      <SelectItem value="paused">Pausado</SelectItem>
                      <SelectItem value="completed">Concluído</SelectItem>
                      <SelectItem value="archived">Arquivado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Cor</Label>
                  <Input
                    type="color"
                    value={editingProject.color as string}
                    onChange={(e) => setEditingProject((p) => ({ ...p!, color: e.target.value }))}
                    className="h-10 w-20"
                  />
                </div>
              </div>
              <Button
                onClick={() =>
                  updateProject.mutate(editingProject as Parameters<typeof updateProject.mutate>[0])
                }
                disabled={!(editingProject.name as string) || updateProject.isPending}
                className="w-full"
              >
                {updateProject.isPending ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Project */}
      <AlertDialog
        open={!!deletingProjectId}
        onOpenChange={(open) => {
          if (!open) setDeletingProjectId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {(() => {
                const projeto = projects.find((p) => p.id === deletingProjectId);
                return projeto ? `Excluir ${projeto.name}?` : "Excluir projeto?";
              })()}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação é irreversível. O projeto e todas as suas tarefas serão excluídos
              permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deletingProjectId && deleteProject.mutate(deletingProjectId)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirm Delete Task */}
      <AlertDialog
        open={!!deletingTaskId}
        onOpenChange={(open) => {
          if (!open) setDeletingTaskId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir tarefa?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação é irreversível. A tarefa será excluída permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deletingTaskId && deleteTask.mutate(deletingTaskId)}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default ProjectsPage;
