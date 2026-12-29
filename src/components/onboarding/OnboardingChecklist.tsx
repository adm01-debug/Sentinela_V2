import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronRight, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface Step {
  id: string;
  title: string;
  description: string;
  to: string;
}

const STEPS: Step[] = [
  {
    id: "invite",
    title: "Convidar funcionários",
    description: "Adicione sua equipe ao sistema.",
    to: "/employees",
  },
  {
    id: "agent",
    title: "Instalar o agente desktop",
    description: "Baixe e distribua o agente para as estações.",
    to: "/devices",
  },
  {
    id: "schedule",
    title: "Definir jornadas de trabalho",
    description: "Configure horários e regras de hora extra.",
    to: "/work-schedules",
  },
  {
    id: "alerts",
    title: "Configurar alertas",
    description: "Ative notificações de violações e eventos críticos.",
    to: "/admin/violation-rules",
  },
];

interface State {
  completed: string[];
  dismissed: boolean;
}

const DEFAULT: State = { completed: [], dismissed: false };

export function OnboardingChecklist() {
  const [state, setState] = useLocalStorage<State>("sentinela.onboarding", DEFAULT);

  const progress = useMemo(
    () => Math.round((state.completed.length / STEPS.length) * 100),
    [state.completed.length]
  );

  if (state.dismissed || progress === 100) return null;

  const toggle = (id: string) => {
    const set = new Set(state.completed);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setState({ ...state, completed: Array.from(set) });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <CardTitle className="shrink-0 text-base">Comece em 4 passos</CardTitle>
          <Progress
            value={progress}
            className="h-2 w-full max-w-xs"
            aria-label={`Progresso ${progress}%`}
          />
          <span className="text-muted-foreground shrink-0 text-xs">
            {state.completed.length} de {STEPS.length}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Dispensar checklist"
          onClick={() => setState({ ...state, dismissed: true })}
        >
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="pt-3">
        <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {STEPS.map((step, i) => {
            const done = state.completed.includes(step.id);
            return (
              <li
                key={step.id}
<<<<<<< HEAD
                className="hover:bg-muted/50 flex items-center gap-2 rounded-lg border p-2 transition-colors"
=======
                className="hover:bg-muted/50 flex items-center gap-3 rounded-md border p-3 transition-colors"
>>>>>>> origin/main
              >
                <button
                  type="button"
                  aria-label={
                    done ? `Desmarcar ${step.title}` : `Marcar ${step.title} como concluído`
                  }
                  onClick={() => toggle(step.id)}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    done
                      ? "border-success bg-success text-success-foreground"
                      : "border-muted-foreground"
                  }`}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <span className="text-xs">{i + 1}</span>
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium ${done ? "text-muted-foreground line-through" : ""}`}
                  >
                    {step.title}
                  </p>
                  <p
                    className="text-muted-foreground hidden truncate text-xs sm:block xl:hidden"
                    title={step.description}
                  >
                    {step.description}
                  </p>
                </div>
                <Button asChild variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <Link to={step.to} aria-label={`Ir para ${step.title}`} title={step.title}>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
