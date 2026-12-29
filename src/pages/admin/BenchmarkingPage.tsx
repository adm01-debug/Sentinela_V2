import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, RefreshCw, Save, TrendingDown, TrendingUp } from "lucide-react";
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
import { EmptyState, ErrorEmptyState } from "@/components/EmptyStates";
import { supabase } from "@/integrations/supabase/client";
import {
  corDoIndice,
  diaLocal,
  formatarMinutos,
  janelaPadrao,
  useBenchmarkSectors,
  useBenchmarkSeries,
  useBenchmarkSettings,
  useSalvarBenchmarkSettings,
} from "@/hooks/useBenchmarking";
import { formatNumber, formatPercent } from "@/lib/utils/number";

const INDICE_VARIANT = {
  success: "default",
  muted: "secondary",
  warning: "destructive",
} as const;

export default function BenchmarkingPage() {
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [de, setDe] = useState(() => janelaPadrao(30).de);
  const [ate, setAte] = useState(() => diaLocal(new Date()));
  const [janelaEditada, setJanelaEditada] = useState<number | null>(null);
  const [minimoEditado, setMinimoEditado] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState<string | null>(null);

  const companiesQuery = useQuery({
    queryKey: ["benchmarking-companies"],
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

  const settingsQuery = useBenchmarkSettings(empresa);
  const sectorsQuery = useBenchmarkSectors(empresa, de, ate);
  const seriesQuery = useBenchmarkSeries(empresa, de, ate);
  const salvarSettings = useSalvarBenchmarkSettings();

  // Valor editado vence o do banco; sem edicao o campo mostra o que esta salvo.
  const janela = janelaEditada ?? settingsQuery.data?.janela_dias ?? 30;
  const minimo = minimoEditado ?? settingsQuery.data?.minimo_registros ?? 3;

  const setores = sectorsQuery.data ?? [];
  const totalHeadcount = setores.reduce((acc, s) => acc + s.headcount, 0);
  const melhor = setores[0] ?? null;
  const pior = setores.length > 1 ? setores[setores.length - 1] : null;
  const amplitude = melhor && pior ? Number(melhor.produtivo_pct) - Number(pior.produtivo_pct) : 0;

  const linhasSerie = useMemo(() => {
    const mapa = new Map<string, Map<string, number>>();
    for (const p of seriesQuery.data ?? []) {
      if (!mapa.has(p.setor)) mapa.set(p.setor, new Map());
      mapa.get(p.setor)!.set(p.dia, Number(p.produtivo_pct));
    }
    const dias = Array.from(new Set((seriesQuery.data ?? []).map((p) => p.dia))).sort();
    return { mapa, dias };
  }, [seriesQuery.data]);

  const aplicarJanela = async () => {
    setSalvando(true);
    setSalvo(null);
    try {
      if (!empresa) return;
      await salvarSettings(empresa, janela, minimo);
      const nova = janelaPadrao(janela);
      setDe(nova.de);
      setAte(nova.ate);
      await settingsQuery.refetch();
      setJanelaEditada(null);
      setMinimoEditado(null);
      setSalvo("Preferências salvas.");
    } catch (e) {
      setSalvo(e instanceof Error ? e.message : "Falha ao salvar.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Benchmarking entre setores"
        showBackButton={false}
        description="Produtividade normalizada por headcount e jornada. Índice 1,00 = média da empresa."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              sectorsQuery.refetch();
              seriesQuery.refetch();
            }}
            disabled={sectorsQuery.isFetching}
          >
            <RefreshCw className={sectorsQuery.isFetching ? "animate-spin" : ""} />
            Atualizar
          </Button>
        }
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label>Empresa</Label>
          <Select value={empresa ?? ""} onValueChange={setCompanyId}>
            <SelectTrigger className="h-9 w-[200px]">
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
          <Input
            type="date"
            className="h-9 w-[150px]"
            value={de}
            onChange={(e) => setDe(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label>Até</Label>
          <Input
            type="date"
            className="h-9 w-[150px]"
            value={ate}
            onChange={(e) => setAte(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label>Janela padrão (dias)</Label>
          <div className="flex gap-2">
            <Input
              type="number"
              className="h-9 w-[90px]"
              min={7}
              max={365}
              value={janela}
              onChange={(e) => setJanelaEditada(Number(e.target.value))}
              title="Janela padrão (dias)"
            />
            <Input
              type="number"
              className="h-9 w-[80px]"
              min={1}
              max={100}
              value={minimo}
              onChange={(e) => setMinimoEditado(Number(e.target.value))}
              title="Mínimo de registros por setor"
            />
            <Button size="sm" className="" onClick={aplicarJanela} disabled={salvando || !empresa}>
              <Save />
              <span className="sr-only">Salvar janela</span>
            </Button>
          </div>
        </div>
      </div>

      {salvo && <p className="text-muted-foreground text-sm">{salvo}</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4">
        <Card className="flex items-center justify-between gap-3 px-4 py-2.5">
          <CardDescription className="text-xs">Funcionários medidos</CardDescription>
          <CardTitle className="text-lg">
            {sectorsQuery.isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : sectorsQuery.isError ? (
              "—"
            ) : (
              totalHeadcount
            )}
          </CardTitle>
        </Card>
        <Card className="flex items-center justify-between gap-3 px-4 py-2.5">
          <CardDescription className="text-xs">Melhor setor</CardDescription>
          <CardTitle
            className="max-w-[60%] truncate text-lg"
            title={
              melhor
                ? `${melhor.setor} · ${formatPercent(Number(melhor.produtivo_pct), 1)}`
                : undefined
            }
          >
            {melhor ? `${melhor.setor} · ${formatPercent(Number(melhor.produtivo_pct), 1)}` : "—"}
          </CardTitle>
        </Card>
        <Card className="flex items-center justify-between gap-3 px-4 py-2.5">
          <CardDescription className="text-xs">Amplitude entre setores</CardDescription>
          <CardTitle className="text-lg">
            {sectorsQuery.isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : sectorsQuery.isError ? (
              "—"
            ) : (
              `${amplitude.toFixed(1)} p.p.`
            )}
          </CardTitle>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <CardTitle className="text-base">Comparativo por setor</CardTitle>
            <span className="text-muted-foreground text-xs">
              O setor vem das equipes cadastradas; funcionário sem equipe aparece como “Sem setor”.
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {sectorsQuery.isError ? (
            <ErrorEmptyState
              icon={BarChart3}
              title="Não foi possível carregar o comparativo"
              errorMessage={
                sectorsQuery.error instanceof Error ? sectorsQuery.error.message : undefined
              }
              onRetry={() => sectorsQuery.refetch()}
            />
          ) : sectorsQuery.isLoading ? (
            <p className="text-muted-foreground py-8 text-center text-sm">Carregando…</p>
          ) : setores.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="Sem registro no período"
              description="Nenhuma atividade de produtividade foi registrada para esta empresa no intervalo escolhido."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Setor</TableHead>
                  <TableHead className="text-right">Pessoas</TableHead>
                  <TableHead className="text-right">Dias</TableHead>
                  <TableHead className="text-right">Produtivo</TableHead>
                  <TableHead className="text-right">Jornada ativa/dia</TableHead>
                  <TableHead className="text-right">Índice</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {setores.map((s) => {
                  const cor = corDoIndice(Number(s.indice));
                  return (
                    <TableRow key={s.setor}>
                      <TableCell className="font-medium">{s.setor}</TableCell>
                      <TableCell className="text-right">{s.headcount}</TableCell>
                      <TableCell className="text-right">{s.dias_com_registro}</TableCell>
                      <TableCell className="text-right">
                        {formatPercent(Number(s.produtivo_pct), 1)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatarMinutos(Number(s.jornada_ativa_diaria_seg))}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={INDICE_VARIANT[cor]} className="gap-1">
                          {cor === "success" ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : cor === "warning" ? (
                            <TrendingDown className="h-3 w-3" />
                          ) : null}
                          {s.indice === null
                            ? "—"
                            : formatNumber(Number(s.indice), {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tendência diária</CardTitle>
          <CardDescription>Percentual produtivo por setor em cada dia do período.</CardDescription>
        </CardHeader>
        <CardContent>
          {seriesQuery.isError ? (
            <ErrorEmptyState
              icon={BarChart3}
              title="Não foi possível carregar a série diária"
              errorMessage={
                seriesQuery.error instanceof Error ? seriesQuery.error.message : undefined
              }
              onRetry={() => seriesQuery.refetch()}
            />
          ) : linhasSerie.dias.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="Sem série no período"
              description="Escolha um intervalo com registros para ver a evolução diária."
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dia</TableHead>
                    <TableHead>Setor</TableHead>
                    <TableHead className="text-right">Produtivo</TableHead>
                    <TableHead className="text-right">Pessoas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(seriesQuery.data ?? []).map((p) => (
                    <TableRow key={`${p.dia}-${p.setor}`}>
                      <TableCell>{p.dia}</TableCell>
                      <TableCell>{p.setor}</TableCell>
                      <TableCell className="text-right">
                        {formatPercent(Number(p.produtivo_pct), 1)}
                      </TableCell>
                      <TableCell className="text-right">{p.colaboradores}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
