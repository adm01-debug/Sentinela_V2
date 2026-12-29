import { useMemo, useState } from "react";
import { AlertTriangle, Info, ShieldCheck, TrendingDown } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState, ErrorEmptyState } from "@/components/EmptyStates";
import { cn } from "@/lib/utils";
import { janelaPadrao, useEmpresaDoUsuario } from "@/hooks/useIntegrationMining";
import {
  resumoDeSentimento,
  TOM_CLASSE,
  TOM_LABEL,
  useCollaborationSentiment,
  useCollaborationSentimentDaily,
  type SentimentoPessoa,
} from "@/hooks/useCollaborationSentiment";

const DIAS = [7, 30, 90];

function formatarNota(nota: number | null): string {
  if (nota === null) return "—";
  const sinal = nota > 0 ? "+" : "";
  return `${sinal}${nota.toFixed(1)}`;
}

function formatarDia(dia: string): string {
  const [ano, mes, d] = dia.split("-");
  return `${d}/${mes}/${ano.slice(2)}`;
}

function CartaoTom({
  titulo,
  valor,
  tom,
}: {
  titulo: string;
  valor: number;
  tom: "positivo" | "tensionado" | "crítico" | "neutro";
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{titulo}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className={cn("text-3xl font-bold tabular-nums", TOM_CLASSE[tom])}>{valor}</p>
      </CardContent>
    </Card>
  );
}

function LinhaPessoa({ pessoa }: { pessoa: SentimentoPessoa }) {
  const tom = pessoa.tom ?? "neutro";
  return (
    <TableRow>
      <TableCell className="font-medium">{pessoa.pessoa}</TableCell>
      <TableCell className="tabular-nums">{formatarNota(pessoa.media)}</TableCell>
      <TableCell>
        {pessoa.tom ? (
          <Badge
            variant={tom === "critico" ? "destructive" : "secondary"}
            className={TOM_CLASSE[tom]}
          >
            {TOM_LABEL[tom]}
          </Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell className="text-muted-foreground tabular-nums">
        {pessoa.eventos}/{pessoa.eventos_periodo}
      </TableCell>
      <TableCell className="text-muted-foreground tabular-nums">
        {pessoa.cobertura === null ? "—" : `${Math.round(pessoa.cobertura * 100)}%`}
      </TableCell>
      <TableCell>
        {pessoa.confiavel ? (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
            <ShieldCheck className="h-3.5 w-3.5" /> Leitura confiável
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-amber-600">
            <AlertTriangle className="h-3.5 w-3.5" /> Sinais de menos
          </span>
        )}
      </TableCell>
      <TableCell className="text-muted-foreground tabular-nums">
        {formatarNota(pessoa.pior_evento)}
      </TableCell>
    </TableRow>
  );
}

/**
 * Sentimento das comunicações.
 *
 * Não há análise de texto: a edge de ingestão recusa o conteúdo da conversa.
 * O tom vem do metadado estruturado (reação, tom declarado, prazo, bloqueio).
 * Quando menos da metade dos eventos traz sinal, a tela marca a leitura como
 * NÃO confiável em vez de mostrar média de minoria como se fosse da equipe.
 */
export default function SentimentPage() {
  const empresaQuery = useEmpresaDoUsuario();
  const companyId = empresaQuery.data ?? null;

  const [dias, setDias] = useState(30);
  const janela = useMemo(() => janelaPadrao(dias), [dias]);

  const sentimentosQuery = useCollaborationSentiment(companyId, janela.de, janela.ate);
  const diarioQuery = useCollaborationSentimentDaily(companyId, janela.de, janela.ate);

  const pessoas = sentimentosQuery.data ?? [];
  const diasSerie = diarioQuery.data ?? [];
  const resumo = resumoDeSentimento(pessoas);

  const ordenadas = [...pessoas].sort((a, b) => (a.media ?? 0) - (b.media ?? 0));
  const confiaveis = ordenadas.filter((p) => p.confiavel);

  const semConexao = !empresaQuery.isLoading && !empresaQuery.isError && !companyId;
  const carregando = sentimentosQuery.isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
<<<<<<< HEAD
        title="Sentimento das comunicações"
        description="Tom das conversas por colaborador, lido de sinais estruturados do conector (reação, prazo, bloqueio). O conteúdo das mensagens não e coletado."
=======
        title="Sentimento das comunicacoes"
        description="Tom das conversas por funcionário, lido de sinais estruturados do conector (reacao, prazo, bloqueio). O conteudo das mensagens nao e coletado."
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
      />

      <div className="flex flex-wrap items-center gap-3">
        <Select value={String(dias)} onValueChange={(v) => setDias(Number(v))}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DIAS.map((d) => (
              <SelectItem key={d} value={String(d)}>
                Últimos {d} dias
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-muted-foreground text-xs">
          {formatarDia(janela.de)} a {formatarDia(janela.ate)}
        </span>
      </div>

      {empresaQuery.isError ? (
        <ErrorEmptyState
          title="Não foi possível ler a empresa"
          errorMessage={(empresaQuery.error as Error)?.message}
          onRetry={() => void empresaQuery.refetch()}
        />
      ) : semConexao ? (
        <EmptyState
          title="Sem empresa vinculada"
          description="Seu usuário não esta ligado a uma empresa. Fale com o administrador do Sentinela."
        />
      ) : sentimentosQuery.isError ? (
        <ErrorEmptyState
          errorMessage={(sentimentosQuery.error as Error)?.message ?? "Falha ao ler o sentimento."}
          onRetry={() => void sentimentosQuery.refetch()}
        />
      ) : carregando ? (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center">
            Carregando sentimento…
          </CardContent>
        </Card>
      ) : pessoas.length === 0 ? (
        <EmptyState
          title="Nenhum sinal de sentimento no período"
          description="Os conectores ligados não publicaram reação, tom declarado, prazo ou bloqueio nos eventos deste período. Sem sinal não ha leitura — o Sentinela não inventa tom."
        />
      ) : (
        <>
<<<<<<< HEAD
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
            <CartaoTom titulo="Colaboradores com sinal" valor={resumo.total} tom="neutro" />
            <CartaoTom titulo="Leitura confiável" valor={resumo.confiaveis} tom="positivo" />
=======
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CartaoTom titulo="Funcionários com sinal" valor={resumo.total} tom="neutro" />
            <CartaoTom titulo="Leitura confiavel" valor={resumo.confiaveis} tom="positivo" />
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
            <CartaoTom titulo="Tensionados" valor={resumo.tensionadas} tom="tensionado" />
            <CartaoTom titulo="Críticos" valor={resumo.criticas} tom="crítico" />
          </div>

          {resumo.criticas > 0 && (
            <Card className="border-destructive/50 bg-destructive/5">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertTriangle className="text-destructive h-4 w-4" />
<<<<<<< HEAD
                  Atencao: {resumo.criticas} colaborador(es) com tom crítico
=======
                  Atencao: {resumo.criticas} funcionários com tom critico
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
                </CardTitle>
                <CardDescription>
                  Média abaixo de -5 em eventos com bloqueio ou prazo estourado. Vale uma conversa
                  antes do próximo 1:1 — o dado mostra o padrão, não a causa.
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          <Tabs defaultValue="pessoas">
            <TabsList>
<<<<<<< HEAD
              <TabsTrigger value="pessoas">Por colaborador</TabsTrigger>
              <TabsTrigger value="série">Evolução diária</TabsTrigger>
=======
              <TabsTrigger value="pessoas">Por funcionário</TabsTrigger>
              <TabsTrigger value="serie">Evolucao diaria</TabsTrigger>
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
              <TabsTrigger value="como">Como funciona</TabsTrigger>
            </TabsList>

            <TabsContent value="pessoas" className="space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Leitura por funcionário</CardTitle>
                  <CardDescription>
                    Ordenado do mais tensionado para o mais positivo. “Sinais” e quantos eventos do
                    período carregavam tom; abaixo de 50% a leitura aparece como não confiável.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
<<<<<<< HEAD
                        <TableHead>Colaborador</TableHead>
                        <TableHead>Média</TableHead>
=======
                        <TableHead>Funcionário</TableHead>
                        <TableHead>Media</TableHead>
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
                        <TableHead>Tom</TableHead>
                        <TableHead>Sinais</TableHead>
                        <TableHead>Cobertura</TableHead>
                        <TableHead>Situação</TableHead>
                        <TableHead>Pior evento</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ordenadas.map((p) => (
                        <LinhaPessoa key={p.pessoa} pessoa={p} />
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {confiaveis.length === 0 && (
                <Card className="border-amber-500/50 bg-amber-500/5">
                  <CardContent className="flex items-start gap-3 py-4 text-sm">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <p>
<<<<<<< HEAD
                      Nenhum colaborador tem sinal em metade dos eventos do período. Os conectores
                      provavelmente publicam reação só em parte das interações. Nesse caso o número
                      descreve uma minoria, então a tela não trata nenhum tom como conclusão.
=======
                      Nenhum funcionário tem sinal em metade dos eventos do periodo. Os conectores
                      provavelmente publicam reacao so em parte das interacoes. Nesse caso o numero
                      descreve uma minoria, entao a tela nao trata nenhum tom como conclusao.
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="série" className="space-y-4">
              {diarioQuery.isError ? (
                <ErrorEmptyState
                  errorMessage={
                    (diarioQuery.error as Error)?.message ?? "Falha ao ler a evolução diaria."
                  }
                  onRetry={() => void diarioQuery.refetch()}
                />
              ) : diarioQuery.isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : diasSerie.length === 0 ? (
                <EmptyState
                  title="Sem série no período"
                  description="Não houve evento com sinal de tom nos dias selecionados."
                />
              ) : (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Evolução do tom da equipe</CardTitle>
                    <CardDescription>
                      Média diária e quantos eventos caíram em tensão ou crítico.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {diasSerie.map((d) => {
                        const pior = d.media !== null && d.media <= -5;
                        const tenso = d.media !== null && d.media <= -2 && !pior;
                        return (
                          <div
                            key={d.dia}
                            className="flex items-center gap-3 rounded-md border px-3 py-2 text-sm"
                          >
                            <span className="text-muted-foreground w-20 shrink-0 tabular-nums">
                              {formatarDia(d.dia)}
                            </span>
                            <span
                              className={cn(
                                "w-16 shrink-0 font-semibold tabular-nums",
                                pior
                                  ? TOM_CLASSE.critico
                                  : tenso
                                    ? TOM_CLASSE.tensionado
                                    : undefined
                              )}
                            >
                              {formatarNota(d.media)}
                            </span>
                            <span className="text-muted-foreground">
                              {d.eventos} evento(s) com sinal
                            </span>
                            {d.tensos > 0 && (
                              <Badge variant="secondary" className="ml-auto">
                                {d.tensos} tenso(s)
                              </Badge>
                            )}
                            {d.criticos > 0 && (
                              <Badge variant="destructive">{d.criticos} crítico(s)</Badge>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="como" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">O que entra na conta</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>Nenhum texto de conversa e lido.</strong> A entrada de eventos recusa
                      qualquer payload que traga o conteúdo da mensagem. O tom sai do que a
                      ferramenta publica como metadado: reação, tom declarado, prazo estourado,
                      bloqueio e conversa longa.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      <strong>Ausência não é neutralidade.</strong> Evento sem sinal não entra na
                      média. Se poucos eventos trazem sinal, a leitura aparece como não confiável em
                      vez de virar um “neutro” que ninguem pode defender.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Info className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <strong>Peso dos sinais:</strong> bloqueio -3, prazo estourado -2, tom
                      declarado +-3, cada reação +-2, conversa com mais de 8 idas e voltas -1. A
                      nota de um evento e limitada a -10..+10 para um caso isolado não dominar o
                      período.
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Info className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <strong>Retenção:</strong> evento vencido pela política de retenção da empresa
                      não entra em nenhuma média.
                    </span>
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Este número orienta uma conversa; não mede desempenho nem serve de base para
                    avaliação formal.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
