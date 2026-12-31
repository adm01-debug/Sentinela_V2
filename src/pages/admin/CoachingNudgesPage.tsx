import { useMemo, useState } from "react";
import { CheckCheck, HeartPulse, MessageSquare, RefreshCw, RotateCcw, Target } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorEmptyState } from "@/components/EmptyStates";
import {
  resumoPorTom,
  TOM_LABEL,
  useCoachingNudges,
  useEmpresaDoUsuario,
  useResolverNudge,
  type CoachingNudge,
  type NudgeTom,
} from "@/hooks/useCoachingNudges";

type Filtro = "abertos" | "resolvidos" | "todos";

const TOM_ICONE: Record<NudgeTom, typeof HeartPulse> = {
  pausa: HeartPulse,
  foco: Target,
  conversa: MessageSquare,
};

function BadgeTom({ tom }: { tom: NudgeTom }) {
  const Icone = TOM_ICONE[tom];
  return (
    <Badge variant="outline" className="gap-1">
      <Icone className="h-3 w-3" aria-hidden />
      {TOM_LABEL[tom]}
    </Badge>
  );
}

function CartaoNudge({
  nudge,
  onAlternar,
  pendente,
}: {
  nudge: CoachingNudge;
  onAlternar: (n: CoachingNudge) => void;
  pendente: boolean;
}) {
  const resolvido = !!nudge.resolvido_at;
  return (
    <Card className={resolvido ? "opacity-70" : undefined}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base leading-tight">{nudge.titulo}</CardTitle>
            <CardDescription>{nudge.mensagem}</CardDescription>
          </div>
          <BadgeTom tom={nudge.tom} />
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          <span className="text-foreground font-medium">Próximo passo: </span>
          {nudge.acao}
        </p>
        <Button
          size="sm"
          variant={resolvido ? "ghost" : "outline"}
          disabled={pendente}
          onClick={() => onAlternar(nudge)}
        >
          {resolvido ? (
            <>
              <RotateCcw className="mr-1 h-3 w-3" aria-hidden /> Reabrir
            </>
          ) : (
            <>
              <CheckCheck className="mr-1 h-3 w-3" aria-hidden /> Marcar como tratado
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function CoachingNudgesPage() {
  const [filtro, setFiltro] = useState<Filtro>("abertos");
  const empresa = useEmpresaDoUsuario();
  const nudges = useCoachingNudges(empresa.data ?? null);
  const resolver = useResolverNudge();

  const todos = useMemo(() => nudges.data ?? [], [nudges.data]);
  const lista = useMemo(() => {
    if (filtro === "abertos") return todos.filter((n) => !n.resolvido_at);
    if (filtro === "resolvidos") return todos.filter((n) => !!n.resolvido_at);
    return todos;
  }, [todos, filtro]);

  const resumo = useMemo(() => resumoPorTom(nudges.data ?? []), [nudges.data]);
  const abertos = resumo.pausa + resumo.foco + resumo.conversa;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coaching e nudges"
        description="Sinais de desgaste, foco e risco de saída viram um empurrão curto com o que fazer nas próximas 24h."
        actions={
          <Button
            variant="outline"
            onClick={() => void nudges.refetch()}
            disabled={nudges.isFetching}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${nudges.isFetching ? "animate-spin" : ""}`} />
            Atualizar
          </Button>
        }
      />

      {empresa.isError && (
        <ErrorEmptyState
          title="Não foi possível ler a empresa"
          errorMessage={(empresa.error as Error)?.message}
          onRetry={() => void empresa.refetch()}
        />
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pausa</CardDescription>
            <CardTitle className="text-2xl">
              {empresa.isLoading ? <Skeleton className="h-8 w-10" /> : resumo.pausa}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            Ritmo de trabalho fora do saudável
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Foco</CardDescription>
            <CardTitle className="text-2xl">
              {empresa.isLoading ? <Skeleton className="h-8 w-10" /> : resumo.foco}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            Blocos de trabalho profundo sumiram
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Conversa</CardDescription>
            <CardTitle className="text-2xl">
              {empresa.isLoading ? <Skeleton className="h-8 w-10" /> : resumo.conversa}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-xs">
            Risco de saída alto ou 1:1 atrasado
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base">Nudges</CardTitle>
            <CardDescription>
              {abertos > 0
                ? `${abertos} em aberto. O mais urgente vem primeiro.`
                : todos.length === 0
                  ? "Ainda não calculado"
                  : "Sem sinais abertos"}
            </CardDescription>
          </div>
          <Select value={filtro} onValueChange={(v) => setFiltro(v as Filtro)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="abertos">Em aberto</SelectItem>
              <SelectItem value="resolvidos">Tratados</SelectItem>
              <SelectItem value="todos">Todos</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="space-y-3">
          {empresa.isError ? (
            <ErrorEmptyState
              title="Não foi possível ler a empresa"
              errorMessage={(empresa.error as Error)?.message}
              onRetry={() => void empresa.refetch()}
            />
          ) : nudges.isError ? (
            <ErrorEmptyState
              errorMessage={(nudges.error as Error).message}
              onRetry={() => void nudges.refetch()}
            />
          ) : empresa.isLoading || nudges.isLoading ? (
            <div className="space-y-3">
              <p className="sr-only">Carregando nudges...</p>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : lista.length === 0 ? (
            <EmptyState
              title={todos.length === 0 ? "Ainda não calculado" : "Sem sinais abertos"}
              description={
                todos.length === 0
                  ? "O cálculo de sinais ainda não rodou para esta empresa. Quando rodar, os avisos aparecem aqui."
                  : "Nenhum sinal aberto no período: desgaste, foco e risco de saída estão tratados."
              }
            />
          ) : (
            lista.map((n) => (
              <CartaoNudge
                key={n.id}
                nudge={n}
                pendente={resolver.isPending}
                onAlternar={(nudge) =>
                  resolver.mutate({ id: nudge.id, resolvido: !nudge.resolvido_at })
                }
              />
            ))
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="como-funciona">
        <TabsList>
          <TabsTrigger value="como-funciona">Como funciona</TabsTrigger>
        </TabsList>
        <TabsContent value="como-funciona">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">De medida para ação</CardTitle>
              <CardDescription>
                Cada nudge vem de um sinal que o sistema já mede — não ha caixa-preta.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-2 text-sm">
              <p>
                <strong className="text-foreground">Pausa</strong> — burnout moderado (prioridade
                60) ou alto (100), a partir de jornada longa, fim de semana e queda de
                produtividade.
              </p>
              <p>
                <strong className="text-foreground">Foco</strong> — tres dias ou mais sem nenhum
                bloco de foco e média abaixo de 1h no período.
              </p>
              <p>
                <strong className="text-foreground">Conversa</strong> — risco de saída em 60/100 ou
                mais, ou 1:1 sem acontecer ha 30 dias.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
