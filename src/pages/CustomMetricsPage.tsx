import { useMemo, useState } from "react";
import { BarChart3, Loader2, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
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
import { useMetrics } from "@/hooks/useMetrics";

// Somente tabelas com policy de SELECT para `authenticated` nas migrations.
const TABLES = [
<<<<<<< HEAD
  { table: "security_violations", label: "Violações de segurança", column: "severity" },
  { table: "employees", label: "Colaboradores", column: "name" },
  { table: "devices", label: "Dispositivos", column: "device_name" },
  { table: "file_transfers", label: "Transferências de arquivo", column: "file_size" },
  { table: "employee_status", label: "Status dos colaboradores", column: "status" },
=======
  { table: "security_violations", label: "Violacoes de seguranca", column: "severity" },
  { table: "employees", label: "Funcionários", column: "name" },
  { table: "devices", label: "Dispositivos", column: "device_name" },
  { table: "file_transfers", label: "Transferencias de arquivo", column: "file_size" },
  { table: "employee_status", label: "Status dos funcionários", column: "status" },
>>>>>>> f3ed77c4e6 (fix(i18n): um so nome para cada coisa em telas, textos e testes (E144))
  { table: "geofences", label: "Geofences", column: "name" },
  { table: "timesheets", label: "Timesheets", column: "status" },
  { table: "tasks", label: "Tarefas", column: "status" },
] as const;

const AGGREGATIONS = [
  { value: "count", label: "Contagem" },
  { value: "sum", label: "Soma" },
  { value: "avg", label: "Média" },
  { value: "min", label: "Mínimo" },
  { value: "max", label: "Máximo" },
] as const;

type Aggregation = (typeof AGGREGATIONS)[number]["value"];

interface MetricDefinition {
  id: string;
  name: string;
  table: string;
  column: string;
  aggregation: Aggregation;
}

const novoMetric = (): MetricDefinition => ({
  id: crypto.randomUUID(),
  name: "",
  table: TABLES[0].table,
  column: TABLES[0].column,
  aggregation: "count",
});

const formatarValor = (valor: number | undefined) => {
  if (valor === undefined || Number.isNaN(valor)) return "-";
  if (Number.isInteger(valor)) return valor.toLocaleString("pt-BR");
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
};

export default function CustomMetricsPage() {
  const [definicoes, setDefinicoes] = useState<MetricDefinition[]>([novoMetric()]);
  const [periodoDias, setPeriodoDias] = useState("30");
  const [aplicado, setAplicado] = useState<MetricDefinition[] | null>(null);

  // O periodo e resolvido no clique em "Calcular" para nao chamar Date.now()
  // durante a renderizacao.
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date } | undefined>(undefined);

  const configs = useMemo(
    () =>
      (aplicado ?? [])
        .filter((d) => d.name.trim().length > 0)
        .map((d) => ({
          name: d.name.trim(),
          table: d.table,
          column: d.column,
          aggregation: d.aggregation,
        })),
    [aplicado]
  );

  const { metrics, isLoading } = useMetrics(configs, dateRange);

  const atualizar = (id: string, patch: Partial<MetricDefinition>) => {
    setDefinicoes((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const aplicarMetrica = (id: string) => {
    const definicao = definicoes.find((d) => d.id === id);
    if (!definicao) return;
    // O nome da metrica identifica o resultado; preenche com a tabela e a
    // agregacao quando o gestor nao deu um titulo.
    const nome = definicao.name.trim() || `${definicao.aggregation} ${definicao.table}`;
    const pronta = { ...definicao, name: nome };
    setDefinicoes((prev) => prev.map((d) => (d.id === id ? pronta : d)));
    const dias = Number(periodoDias);
    setDateRange(
      dias ? { from: new Date(Date.now() - dias * 86_400_000), to: new Date() } : undefined
    );
    setAplicado((prev) => {
      const base =
        prev ??
        definicoes.map((d) => ({ ...d, name: d.name.trim() || `${d.aggregation} ${d.table}` }));
      return base.some((d) => d.id === pronta.id)
        ? base.map((d) => (d.id === pronta.id ? pronta : d))
        : [...base, pronta];
    });
  };

  const remover = (id: string) => {
    setDefinicoes((prev) => (prev.length === 1 ? prev : prev.filter((d) => d.id !== id)));
    setAplicado((prev) => (prev ? prev.filter((d) => d.id !== id) : prev));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Métricas personalizadas"
        description="Monte indicadores próprios a partir das tabelas do sistema: escolha o que contar, somar ou tirar a média no período."
        showBackButton={false}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Indicadores
          </CardTitle>
          <CardDescription>
            Cada indicador vira uma consulta direta ao banco. Nada é salvo: o cálculo roda na hora.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <Label htmlFor="período">Período</Label>
              <Select value={periodoDias} onValueChange={setPeriodoDias}>
                <SelectTrigger id="periodo" className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Últimos 7 dias</SelectItem>
                  <SelectItem value="30">Últimos 30 dias</SelectItem>
                  <SelectItem value="90">Últimos 90 dias</SelectItem>
                  <SelectItem value="0">Todo o histórico</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              onClick={() => setDefinicoes((prev) => [...prev, novoMetric()])}
            >
              <Plus className="mr-2 h-4 w-4" />
              Adicionar indicador
            </Button>
          </div>

          <div className="space-y-3">
            {definicoes.map((definicao) => (
              <div
                key={definicao.id}
                className="grid gap-3 rounded-lg border p-3 md:grid-cols-[1.4fr_1.4fr_1fr_1fr_auto]"
              >
                <div className="space-y-1">
                  <Label htmlFor={`nome-${definicao.id}`}>Nome do indicador</Label>
                  <Input
                    id={`nome-${definicao.id}`}
                    value={definicao.name}
                    placeholder="Ex.: Violações graves"
                    onChange={(event) => atualizar(definicao.id, { name: event.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor={`tabela-${definicao.id}`}>Fonte de dados</Label>
                  <Select
                    value={definicao.table}
                    onValueChange={(value) => {
                      const tabela = TABLES.find((t) => t.table === value);
                      atualizar(definicao.id, {
                        table: value,
                        column: tabela?.column ?? "id",
                      });
                    }}
                  >
                    <SelectTrigger id={`tabela-${definicao.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TABLES.map((t) => (
                        <SelectItem key={t.table} value={t.table}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor={`coluna-${definicao.id}`}>Coluna</Label>
                  <Input
                    id={`coluna-${definicao.id}`}
                    value={definicao.column}
                    onChange={(event) => atualizar(definicao.id, { column: event.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor={`agg-${definicao.id}`}>Cálculo</Label>
                  <Select
                    value={definicao.aggregation}
                    onValueChange={(value) =>
                      atualizar(definicao.id, { aggregation: value as Aggregation })
                    }
                  >
                    <SelectTrigger id={`agg-${definicao.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AGGREGATIONS.map((a) => (
                        <SelectItem key={a.value} value={a.value}>
                          {a.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end gap-2">
                  <Button size="sm" onClick={() => aplicarMetrica(definicao.id)}>
                    Calcular
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => remover(definicao.id)}
                    disabled={definicoes.length === 1}
                    aria-label="Remover indicador"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resultado</CardTitle>
          <CardDescription>
            {configs.length === 0
              ? "Configure um indicador e clique em Calcular."
              : `${configs.length} indicador(es) calculado(s) no periodo selecionado.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
            </div>
          ) : configs.length === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-sm">
              Nenhum indicador calculado ainda.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Indicador</TableHead>
                  <TableHead>Fonte</TableHead>
                  <TableHead>Cálculo</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {configs.map((config) => (
                  <TableRow key={config.name}>
                    <TableCell className="font-medium">{config.name}</TableCell>
                    <TableCell>{config.table}</TableCell>
                    <TableCell>
                      {AGGREGATIONS.find((a) => a.value === config.aggregation)?.label}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {metrics[config.name] === undefined
                        ? "sem dados"
                        : formatarValor(metrics[config.name])}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
