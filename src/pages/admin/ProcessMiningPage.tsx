import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ChevronRight, Coins, RefreshCw, Route, Save, Timer } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Skeleton } from "@/components/Skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorEmptyState } from "@/components/EmptyStates";
import { supabase } from "@/integrations/supabase/client";
import {
  diaLocal,
  formatarHoras,
  formatarMoeda,
  janelaPadrao,
  useProcessFunnel,
  useProcessPaths,
  useProcessRisks,
  useProcessRoi,
  useProcessSettings,
  useSalvarProcessSettings,
} from "@/hooks/useProcessMining";
import { formatPercent } from "@/lib/utils/number";

const ETAPA_LABEL: Record<string, string> = {
  detectado: "Detectado",
  notificado: "Funcionário notificado",
  reconhecido: "Ciência do funcionário",
  resolvido: "Resolvido",
};

export default function ProcessMiningPage() {
  const janelaInicial = useMemo(() => janelaPadrao(90), []);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [de, setDe] = useState(janelaInicial.de);
  const [ate, setAte] = useState(diaLocal(new Date()));
  const [custoEditado, setCustoEditado] = useState<number | null>(null);
  const [slaEditado, setSlaEditado] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const companiesQuery = useQuery({
    queryKey: ["process-mining-companies"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("companies").select("id, name").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });

  const empresa = useMemo(
    () => companyId ?? companiesQuery.data?.[0]?.id ?? null,
    [companyId, companiesQuery.data]
  );

  const settingsQuery = useProcessSettings(empresa);
  const pathsQuery = useProcessPaths(empresa, de, ate);
  const funilQuery = useProcessFunnel(empresa, de, ate);
  const roiQuery = useProcessRoi(empresa, de, ate);
  const riscosQuery = useProcessRisks(empresa, de, ate);
  const salvarSettings = useSalvarProcessSettings();

  const custo = custoEditado ?? settingsQuery.data?.custo_hora ?? 80;
  const sla = slaEditado ?? settingsQuery.data?.sla_horas ?? 48;

  const salvar = async () => {
    if (!empresa) return;
    setSalvando(true);
    setAviso(null);
    try {
      await salvarSettings(empresa, custo, sla);
      await Promise.all([settingsQuery.refetch(), roiQuery.refetch(), riscosQuery.refetch()]);
      setCustoEditado(null);
      setSlaEditado(null);
      setAviso("Parâmetros salvos.");
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Falha ao salvar.");
    } finally {
      setSalvando(false);
    }
  };

  const roi = roiQuery.data;
  const caminhos = pathsQuery.data ?? [];
  const incompletos = caminhos.filter((c) => !c.completa).length;
  const quebrados = caminhos.filter((c) => c.com_quebra_ordem).length;
  const riscosAbertos = (riscosQuery.data ?? []).filter((r) => r.afetados > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mineração de Processos e ROI"
        showBackButton={false}
        description="Caminho real de cada incidente, do alerta à resolução, e o tempo de gestão que o processo devolve."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              pathsQuery.refetch();
              funilQuery.refetch();
              roiQuery.refetch();
              riscosQuery.refetch();
            }}
            disabled={pathsQuery.isFetching}
          >
            <RefreshCw className={pathsQuery.isFetching ? "animate-spin" : ""} />
            Atualizar
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filtros e parâmetros de ROI</CardTitle>
          <CardDescription>
            O caminho vem dos carimbos de data de cada incidente. Nada novo é coletado.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div className="space-y-1">
            <Label>Empresa</Label>
            <Select value={empresa ?? ""} onValueChange={setCompanyId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {(companiesQuery.data ?? []).map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>De</Label>
            <Input type="date" value={de} onChange={(e) => setDe(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Até</Label>
            <Input type="date" value={ate} onChange={(e) => setAte(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Custo por hora (R$)</Label>
            <Input
              type="number"
              min={0}
              step="0.01"
              value={custo}
              onChange={(e) => setCustoEditado(Number(e.target.value))}
            />
          </div>
          <div className="space-y-1">
            <Label>SLA de resolução (h)</Label>
            <Input
              type="number"
              min={1}
              max={8760}
              value={sla}
              onChange={(e) => setSlaEditado(Number(e.target.value))}
            />
          </div>
          <div className="flex items-end">
            <Button className="w-full" onClick={salvar} disabled={salvando || !empresa}>
              <Save />
              Salvar
            </Button>
          </div>
        </CardContent>
      </Card>

      {aviso && <p className="text-muted-foreground text-sm">{aviso}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Coins className="h-3 w-3" /> Valor devolvido no período
            </CardDescription>
            <CardTitle className="text-2xl">
              {roiQuery.isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : roiQuery.isError ||
                roi?.valor_economizado === null ||
                roi?.valor_economizado === undefined ? (
                "—"
              ) : (
                formatarMoeda(roi.valor_economizado)
              )}
            </CardTitle>
            <p className="text-muted-foreground text-xs">
              {roiQuery.isLoading || roiQuery.isError
                ? "—"
                : `${formatarHoras(roi?.horas_economizadas ?? 0)} a ${formatarMoeda(roi?.custo_hora ?? 0)}/h`}
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Timer className="h-3 w-3" /> Dentro do SLA
            </CardDescription>
            <CardTitle className="text-2xl">
              {roiQuery.isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : roi?.pct_dentro_do_sla === null || roi?.pct_dentro_do_sla === undefined ? (
                "—"
              ) : (
                formatPercent(Number(roi.pct_dentro_do_sla), 1)
              )}
            </CardTitle>
            <p className="text-muted-foreground text-xs">
              {roiQuery.isLoading || roiQuery.isError
                ? "—"
                : `${roi?.dentro_do_sla ?? 0} de ${roi?.incidentes_resolvidos ?? 0} resolvidos`}
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Route className="h-3 w-3" /> Tempo médio de resolução
            </CardDescription>
            <CardTitle className="text-2xl">
              {roiQuery.isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : roiQuery.isError ||
                roi?.horas_por_incidente === null ||
                roi?.horas_por_incidente === undefined ? (
                "—"
              ) : (
                formatarHoras(roi.horas_por_incidente)
              )}
            </CardTitle>
            <p className="text-muted-foreground text-xs">
              {roiQuery.isLoading || roiQuery.isError
                ? "—"
                : `${roi?.incidentes_resolvidos ?? 0} de ${roi?.incidentes ?? 0} concluídos`}
            </p>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" /> Desvios de processo
            </CardDescription>
            <CardTitle className="text-2xl">
              {pathsQuery.isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : pathsQuery.isError ? (
                "—"
              ) : (
                incompletos + quebrados
              )}
            </CardTitle>
            <p className="text-muted-foreground text-xs">
              {incompletos} incompletos · {quebrados} fora de ordem
            </p>
          </CardHeader>
        </Card>
      </div>

      {riscosAbertos.length > 0 && (
        <Card className="border-amber-500/40">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Riscos de processo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {riscosAbertos.map((r) => (
              <div key={r.codigo} className="flex items-center justify-between text-sm">
                <span>{r.descricao}</span>
                <Badge variant="destructive">{r.afetados}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="funil">
        <TabsList>
          <TabsTrigger value="funil">Funil</TabsTrigger>
          <TabsTrigger value="caminhos">Caminhos</TabsTrigger>
        </TabsList>

        <TabsContent value="funil" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Conversão entre etapas</CardTitle>
              <CardDescription>
                Percentual de incidentes que chegaram a cada etapa. A média de horas é o tempo desde
                a etapa anterior.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {funilQuery.isError ? (
                <ErrorEmptyState
                  icon={Route}
                  title="Não foi possível carregar o funil"
                  errorMessage={
                    funilQuery.error instanceof Error ? funilQuery.error.message : undefined
                  }
                  onRetry={() => funilQuery.refetch()}
                />
              ) : funilQuery.isLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : (funilQuery.data ?? []).every((f) => f.incidentes === 0) ? (
                <EmptyState
                  icon={Route}
                  title="Sem incidente no período"
                  description="Nenhum incidente foi criado para esta empresa no intervalo escolhido."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Etapa</TableHead>
                      <TableHead className="text-right">Incidentes</TableHead>
                      <TableHead className="text-right">% da detecção</TableHead>
                      <TableHead className="text-right">Média</TableHead>
                      <TableHead className="text-right">p95</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(funilQuery.data ?? []).map((f) => (
                      <TableRow key={f.etapa}>
                        <TableCell className="font-medium">
                          {ETAPA_LABEL[f.etapa] ?? f.etapa}
                        </TableCell>
                        <TableCell className="text-right">{f.incidentes}</TableCell>
                        <TableCell className="text-right">
                          {formatPercent(Number(f.pct_do_anterior), 1)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatarHoras(f.media_horas_etapa)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatarHoras(f.p95_horas_etapa)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="caminhos" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Caminho por incidente</CardTitle>
              <CardDescription>
                Etapas na ordem em que ocorreram. Marcado em vermelho quando uma etapa foi
                registrada antes da anterior.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {pathsQuery.isError ? (
                <ErrorEmptyState
                  icon={Route}
                  title="Não foi possível carregar os caminhos"
                  errorMessage={
                    pathsQuery.error instanceof Error ? pathsQuery.error.message : undefined
                  }
                  onRetry={() => pathsQuery.refetch()}
                />
              ) : pathsQuery.isLoading ? (
                <p className="text-muted-foreground py-8 text-center text-sm">Carregando…</p>
              ) : caminhos.length === 0 ? (
                <EmptyState
                  icon={Route}
                  title="Sem incidente no período"
                  description="Escolha outro intervalo para ver o caminho registrado."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Caminho</TableHead>
                      <TableHead className="text-right">Etapas</TableHead>
                      <TableHead className="text-right">Até notificar</TableHead>
                      <TableHead className="text-right">Até reconhecer</TableHead>
                      <TableHead className="text-right">Até resolver</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {caminhos.map((c) => (
                      <TableRow key={c.violation_id}>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1">
                            {c.caminho.split(" > ").map((etapa, i) => (
                              <span
                                key={`${c.violation_id}-${etapa}-${i}`}
                                className="flex items-center gap-1"
                              >
                                {i > 0 && (
                                  <ChevronRight className="text-muted-foreground h-3 w-3" />
                                )}
                                <Badge variant={i === 0 ? "secondary" : "outline"}>
                                  {ETAPA_LABEL[etapa] ?? etapa}
                                </Badge>
                              </span>
                            ))}
                            {c.com_quebra_ordem && (
                              <Badge variant="destructive">fora de ordem</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{c.etapas}</TableCell>
                        <TableCell className="text-right">
                          {formatarHoras(c.horas_ate_notificar)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatarHoras(c.horas_ate_reconhecer)}
                        </TableCell>
                        <TableCell
                          className={
                            c.horas_ate_resolver !== null && Number(c.horas_ate_resolver) < 0
                              ? "text-destructive text-right"
                              : "text-right"
                          }
                        >
                          {formatarHoras(c.horas_ate_resolver)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatarHoras(c.horas_total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
