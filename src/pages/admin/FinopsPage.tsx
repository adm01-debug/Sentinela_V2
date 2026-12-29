import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CheckCircle2, Coins, Globe2, History, Trash2, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ChartTooltipContent } from "@/components/charts/ChartTooltip";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { DataError } from "@/components/ui/DataState";
import { EmptyState } from "@/components/EmptyState";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChartContainer } from "@/components/ui/chart";
import { useCompanyFinops, useCompanyRegions } from "@/hooks/useFinops";
import { RecordingStorageCostCard } from "@/components/recordings/RecordingStorageCostCard";
import { useChartColors } from "@/hooks/useChartColors";
import { formatBytes } from "@/lib/utils/number";

const DEFAULT_BUCKETS = [
  { id: "session-recordings", label: "Gravações de sessão" },
  { id: "violation-screenshots", label: "Capturas de violação" },
  { id: "acknowledgment-photos", label: "Fotos de ciência" },
  { id: "backups", label: "Backups" },
];

function firstDayOfMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
}

function today(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function usd(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 4,
  });
}

function bytes(value: number): string {
  return formatBytes(value, 2);
}

export default function FinopsPage() {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("");
  const [from, setFrom] = useState(firstDayOfMonth);
  const [to, setTo] = useState(today);
  const [newRegion, setNewRegion] = useState<string>("");
  const [newBucket, setNewBucket] = useState<string>("__all__");
  const [newIsDefault, setNewIsDefault] = useState(true);
  const [confirmar, setConfirmar] = useState<
    | { tipo: "regiao"; id: string; nome: string }
    | { tipo: "mes"; empresa: string; periodo: string }
    | null
  >(null);
  const colors = useChartColors();

  const companiesQuery = useQuery({
    queryKey: ["finops", "companies"],
    queryFn: async () => {
      const { data, error } = await supabase.from("companies").select("id, name").order("name");
      if (error) throw error;
      return (data ?? []) as Array<{ id: string; name: string }>;
    },
  });

  const companies = companiesQuery.data ?? [];
  const companyId = selectedCompanyId || companies[0]?.id || null;

  const {
    regions,
    companyRegions,
    history,
    isLoading: loadingRegions,
    isError: regionsError,
    error: regionsErrorObj,
    refetch: refetchRegions,
    saveRegion,
    removeRegion,
  } = useCompanyRegions(companyId);

  const { data, snapshots, isLoading, isError, error, refetch, closePeriod } = useCompanyFinops(
    companyId,
    from,
    to
  );

  const regionName = (code: string) => regions.find((r) => r.code === code)?.name ?? code;

  const chartData = useMemo(() => {
    if (!data) return [];
    return [
      { nome: "Storage", valor: data.storage_usd },
      { nome: "IA", valor: data.ai_usd },
      { nome: "Edge", valor: data.edge_usd },
    ];
  }, [data]);

  const handleSaveRegion = () => {
    if (!newRegion) return;
    saveRegion.mutate({
      regionCode: newRegion,
      bucketId: newBucket === "__all__" ? null : newBucket,
      isDefault: newIsDefault,
    });
  };

  return (
    <div className="container mx-auto space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">FinOps e residência de dados</h1>
        <p className="text-muted-foreground">
          Onde os dados da empresa ficam e quanto custa manter storage, IA e edge — por mês e por
          funcionário.
        </p>
      </div>

      {companies.length > 1 && (
        <div className="max-w-sm space-y-1">
          <Label htmlFor="company">Empresa</Label>
          <Select value={companyId ?? ""} onValueChange={setSelectedCompanyId}>
            <SelectTrigger id="company">
              <SelectValue placeholder="Selecione a empresa" />
            </SelectTrigger>
            <SelectContent>
              {companies.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe2 className="text-primary h-5 w-5" aria-hidden="true" />
            Residência de dados
          </CardTitle>
          <CardDescription>
            Bucket específico vence regra geral; sem configuração a empresa usa a região padrão do
            projeto.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="region">Região</Label>
              <Select value={newRegion} onValueChange={setNewRegion}>
                <SelectTrigger id="region">
                  <SelectValue placeholder="Escolher região" />
                </SelectTrigger>
                <SelectContent>
                  {regions.map((r) => (
                    <SelectItem key={r.code} value={r.code}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="bucket">Bucket</Label>
              <Select value={newBucket} onValueChange={setNewBucket}>
                <SelectTrigger id="bucket">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Todos os buckets</SelectItem>
                  {DEFAULT_BUCKETS.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="isDefault">Região padrão da empresa</Label>
              <Select
                value={newIsDefault ? "sim" : "nao"}
                onValueChange={(v) => setNewIsDefault(v === "sim")}
              >
                <SelectTrigger id="isDefault">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sim">Sim</SelectItem>
                  <SelectItem value="nao">Não (só este bucket)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleSaveRegion} disabled={!newRegion || saveRegion.isPending}>
                Salvar região
              </Button>
            </div>
          </div>

          {loadingRegions ? (
            <Skeleton className="h-24 w-full" />
          ) : regionsError ? (
            <DataError
              title="Não foi possível ler as regiões"
              error={regionsErrorObj}
              onRetry={() => void refetchRegions()}
            />
          ) : companyRegions.length === 0 ? (
            <EmptyState
              icon={Globe2}
              title="Nenhuma região configurada"
              description="Enquanto não houver configuração, os uploads caem na região padrão do projeto."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Região</TableHead>
                  <TableHead>Bucket</TableHead>
                  <TableHead>Padrão</TableHead>
                  <TableHead className="text-right">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companyRegions.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{regionName(r.region_code)}</TableCell>
                    <TableCell>{r.bucket_id ?? "Todos os buckets"}</TableCell>
                    <TableCell>
                      {r.is_default ? (
                        <Badge className="gap-1">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> padrão
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setConfirmar({
                            tipo: "regiao",
                            id: r.id,
                            nome: regionName(r.region_code),
                          })
                        }
                        aria-label={`Remover região ${regionName(r.region_code)}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {history.length > 0 && (
            <div className="space-y-1">
              <p className="flex items-center gap-2 text-sm font-medium">
                <History className="h-4 w-4" aria-hidden="true" /> Histórico de mudanças
              </p>
              <ul className="text-muted-foreground space-y-1 text-sm">
                {history.slice(0, 5).map((h) => (
                  <li key={h.id}>
                    {new Date(h.changed_at).toLocaleString("pt-BR")} — {regionName(h.region_code)}
                    {h.bucket_id ? ` (${h.bucket_id})` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="text-primary h-5 w-5" aria-hidden="true" />
            Custo do período
          </CardTitle>
          <CardDescription>
            Storage por GB-mês, IA por análise e edge por mil invocações. Valores em dólar, como na
            fatura.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="from">De</Label>
              <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="to">Até</Label>
              <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() =>
                  setConfirmar({
                    tipo: "mes",
                    empresa: companies.find((c) => c.id === companyId)?.name ?? "empresa",
                    periodo: `${from} a ${to}`,
                  })
                }
                disabled={closePeriod.isPending}
              >
                Fechar o mês
              </Button>
            </div>
          </div>

          {!companyId ? (
            <EmptyState
              icon={Coins}
              title="Selecione uma empresa"
              description="O custo é calculado por empresa."
            />
          ) : isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : isError ? (
            <DataError
              title="Não foi possível calcular o custo"
              error={error}
              onRetry={() => void refetch()}
            />
          ) : !data ? (
            <EmptyState icon={Coins} title="Sem dados no período" description="Ajuste as datas." />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total no período</CardDescription>
                    <CardTitle className="text-2xl">{usd(data.total_usd)}</CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-1">
                      <UserRound className="h-3 w-3" aria-hidden="true" /> Por funcionário
                    </CardDescription>
                    <CardTitle className="text-2xl">{usd(data.cost_per_employee_usd)}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-muted-foreground text-xs">
                    {data.headcount} funcionário(s) ativo(s)
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Storage</CardDescription>
                    <CardTitle className="text-2xl">{usd(data.storage_usd)}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-muted-foreground text-xs">
                    {bytes(data.storage_bytes)}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>IA + edge</CardDescription>
                    <CardTitle className="text-2xl">{usd(data.ai_usd + data.edge_usd)}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-muted-foreground text-xs">
                    {data.ai_analyses} análise(s) · {data.edge_invocations} invocação(ões)
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <ChartContainer
                  config={{ valor: { label: "USD", color: colors.primary } }}
                  className="h-64"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.border} />
                      <XAxis dataKey="nome" tick={colors.axisTick} stroke={colors.border} />
                      <YAxis tick={colors.axisTick} stroke={colors.border} />
                      <Tooltip
                        content={<ChartTooltipContent valueFormatter={(v) => usd(Number(v))} />}
                      />
                      <Bar dataKey="valor" fill={colors.primary} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>

                <div>
                  <p className="mb-2 text-sm font-medium">Maior consumo de storage</p>
                  {data.top_storage_by_employee.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Nenhuma gravação no período.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Funcionário</TableHead>
                          <TableHead className="text-right">Storage</TableHead>
                          <TableHead className="text-right">Custo</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.top_storage_by_employee.map((row) => (
                          <TableRow key={row.employee_name}>
                            <TableCell>{row.employee_name}</TableCell>
                            <TableCell className="text-right">{bytes(row.storage_bytes)}</TableCell>
                            <TableCell className="text-right">{usd(row.cost_usd)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </div>

              {snapshots.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-medium">Fechamentos anteriores</p>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mês</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Por funcionário</TableHead>
                        <TableHead className="text-right">Equipe</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {snapshots.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell>{s.period_start}</TableCell>
                          <TableCell className="text-right">{usd(s.total_usd)}</TableCell>
                          <TableCell className="text-right">
                            {usd(s.cost_per_employee_usd)}
                          </TableCell>
                          <TableCell className="text-right">{s.headcount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <RecordingStorageCostCard />

      <AlertDialog
        open={confirmar !== null}
        onOpenChange={(aberto) => {
          if (!aberto) setConfirmar(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmar?.tipo === "regiao"
                ? `Excluir região ${confirmar.nome}?`
                : `Fechar o mês de ${confirmar?.tipo === "mes" ? confirmar.empresa : ""}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmar?.tipo === "regiao"
                ? "A empresa volta a usar a região padrão para onde estão os dados dela. Registros que apontavam para esta região deixam de ser contabilizados nela."
                : `O período de ${confirmar?.tipo === "mes" ? confirmar.periodo : ""} é fechado e vira histórico de custo. Depois de fechado o período não é recalculado.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (confirmar?.tipo === "regiao") removeRegion.mutate(confirmar.id);
                else if (confirmar?.tipo === "mes") closePeriod.mutate();
                setConfirmar(null);
              }}
            >
              {confirmar?.tipo === "regiao" ? "Excluir" : "Fechar o mês"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
